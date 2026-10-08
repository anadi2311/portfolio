import { pushTimeseries, type Timeseries } from "prometheus-remote-write";
import { grafanaPromPushConfig } from "@/lib/observability/grafana-env";
import { getMetricsRegister } from "@/lib/observability/metrics";

declare global {
  // eslint-disable-next-line no-var
  var __portfolio_prom_flush_timer: ReturnType<typeof setTimeout> | undefined;
  // eslint-disable-next-line no-var
  var __portfolio_prom_flushing: boolean | undefined;
}

function promConfig():
  | { url: string; user: string; token: string }
  | null {
  return grafanaPromPushConfig();
}

type MetricJson = {
  name: string;
  values?: Array<{ value: number; labels?: Record<string, string> }>;
};

/** Build Prometheus remote_write timeseries from the in-process registry. */
async function registryToTimeseries(): Promise<Timeseries[]> {
  const register = getMetricsRegister();
  const metrics = (await register.getMetricsAsJSON()) as MetricJson[];
  const now = Date.now();
  const series: Timeseries[] = [];

  for (const metric of metrics) {
    for (const sample of metric.values ?? []) {
      const labels: Record<string, string> = {
        __name__: metric.name,
        job: "portfolio",
        instance: "portfolio-app",
      };
      for (const [k, v] of Object.entries(sample.labels ?? {})) {
        if (k === "__name__") continue;
        labels[k] = String(v);
      }
      series.push({
        labels: labels as Timeseries["labels"],
        samples: [{ value: sample.value, timestamp: now }],
      });
    }
  }
  return series;
}

/** Push current registry snapshot to Grafana Cloud (best-effort). */
export async function flushMetricsRemoteWrite(): Promise<void> {
  const cfg = promConfig();
  if (!cfg) return;
  if (globalThis.__portfolio_prom_flushing) return;
  globalThis.__portfolio_prom_flushing = true;

  try {
    const timeseries = await registryToTimeseries();
    if (timeseries.length === 0) return;

    const result = await pushTimeseries(timeseries, {
      url: cfg.url,
      auth: { username: cfg.user, password: cfg.token },
      fetch: globalThis.fetch.bind(globalThis) as never,
      verbose: false,
    });

    if (result.status < 200 || result.status >= 300) {
      console.error(
        JSON.stringify({
          ts: new Date().toISOString(),
          type: "prom_remote_write_failed",
          status: result.status,
          statusText: result.statusText,
          error: result.errorMessage ?? null,
        }),
      );
    }
  } catch (err) {
    console.error(
      JSON.stringify({
        ts: new Date().toISOString(),
        type: "prom_remote_write_failed",
        error: err instanceof Error ? err.message : "unknown",
      }),
    );
  } finally {
    globalThis.__portfolio_prom_flushing = false;
  }
}

/** Debounce pushes so a burst of claps becomes one remote_write. */
export function scheduleMetricsRemoteWrite(delayMs = 5_000): void {
  if (!promConfig()) return;
  if (globalThis.__portfolio_prom_flush_timer) {
    clearTimeout(globalThis.__portfolio_prom_flush_timer);
  }
  globalThis.__portfolio_prom_flush_timer = setTimeout(() => {
    globalThis.__portfolio_prom_flush_timer = undefined;
    void flushMetricsRemoteWrite();
  }, delayMs);
}
