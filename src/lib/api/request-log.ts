import { pushLogToLoki } from "@/lib/observability/loki";
import { recordHttpMetric } from "@/lib/observability/metrics";
import { scheduleMetricsRemoteWrite } from "@/lib/observability/remote-write";
import { captureException } from "@/lib/observability/sentry";

export type ApiRequestLogInput = {
  requestId: string;
  route: string;
  method: string;
  status: number;
  latencyMs: number;
  lessonSlug?: string;
};

/**
 * Structured API observability: JSON stdout (+ optional Loki) and Prometheus metrics.
 * Product events (start/finish) stay in Postgres — not here.
 */
export async function logApiRequest(input: ApiRequestLogInput): Promise<void> {
  const payload = {
    ts: new Date().toISOString(),
    type: "api_request",
    request_id: input.requestId,
    route: input.route,
    method: input.method,
    status: input.status,
    latency_ms: input.latencyMs,
    lesson_slug: input.lessonSlug ?? null,
  };
  const line = JSON.stringify(payload);
  console.info(line);

  recordHttpMetric({
    method: input.method,
    route: input.route,
    status: input.status,
    latencyMs: input.latencyMs,
  });
  scheduleMetricsRemoteWrite();

  pushLogToLoki(line, {
    level: input.status >= 500 ? "error" : "info",
    route: input.route,
    method: input.method,
  });
}

/** Time a handler, log + metrics, capture unexpected throws in Sentry. */
export async function withApiRequestLog<T extends { status: number }>(
  input: Omit<ApiRequestLogInput, "status" | "latencyMs"> & {
    resolveLessonSlug?: (result: T) => string | undefined;
  },
  run: () => Promise<T>,
): Promise<T> {
  const started = Date.now();
  const { resolveLessonSlug, ...base } = input;
  try {
    const result = await run();
    await logApiRequest({
      ...base,
      lessonSlug: resolveLessonSlug?.(result) ?? base.lessonSlug,
      status: result.status,
      latencyMs: Date.now() - started,
    });
    return result;
  } catch (err) {
    captureException(err);
    await logApiRequest({
      ...base,
      status: 500,
      latencyMs: Date.now() - started,
    });
    throw err;
  }
}
