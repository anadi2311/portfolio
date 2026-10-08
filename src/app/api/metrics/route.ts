import { timingSafeEqual } from "node:crypto";
import {
  metricsContentType,
  renderMetrics,
} from "@/lib/observability/metrics";

export const dynamic = "force-dynamic";

function authorized(req: Request): boolean {
  const expected = process.env.METRICS_BEARER_TOKEN?.trim();
  if (!expected) {
    // Local/dev classroom: open scrape. Set METRICS_BEARER_TOKEN in shared hosts.
    return process.env.NODE_ENV !== "production";
  }
  const header = req.headers.get("authorization") ?? "";
  const match = /^Bearer\s+(.+)$/i.exec(header);
  if (!match) return false;
  const got = match[1] ?? "";
  try {
    const a = Buffer.from(got);
    const b = Buffer.from(expected);
    return a.length === b.length && timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

/** Prometheus text exposition for Grafana Cloud / Alloy scrape. */
export async function GET(req: Request) {
  if (!authorized(req)) {
    return new Response("Unauthorized", {
      status: 401,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const body = await renderMetrics();
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": metricsContentType(),
      "Cache-Control": "no-store",
    },
  });
}
