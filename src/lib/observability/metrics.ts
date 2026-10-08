import client from "prom-client";

declare global {
  // eslint-disable-next-line no-var
  var __portfolio_prom_register: client.Registry | undefined;
  // eslint-disable-next-line no-var
  var __portfolio_http_requests: client.Counter<string> | undefined;
  // eslint-disable-next-line no-var
  var __portfolio_http_duration: client.Histogram<string> | undefined;
}

export function getMetricsRegister(): client.Registry {
  if (!globalThis.__portfolio_prom_register) {
    const register = new client.Registry();
    client.collectDefaultMetrics({ register });
    globalThis.__portfolio_prom_register = register;
  }
  return globalThis.__portfolio_prom_register;
}

function httpRequests(): client.Counter<string> {
  if (!globalThis.__portfolio_http_requests) {
    globalThis.__portfolio_http_requests = new client.Counter({
      name: "portfolio_http_requests_total",
      help: "HTTP requests handled by instrumented Learn API routes",
      labelNames: ["method", "route", "status"],
      registers: [getMetricsRegister()],
    });
  }
  return globalThis.__portfolio_http_requests;
}

function httpDuration(): client.Histogram<string> {
  if (!globalThis.__portfolio_http_duration) {
    globalThis.__portfolio_http_duration = new client.Histogram({
      name: "portfolio_http_request_duration_seconds",
      help: "Duration of instrumented Learn API requests in seconds",
      labelNames: ["method", "route", "status"],
      buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
      registers: [getMetricsRegister()],
    });
  }
  return globalThis.__portfolio_http_duration;
}

/** Record one finished HTTP call for Prometheus scrape / remote_write. */
export function recordHttpMetric(input: {
  method: string;
  route: string;
  status: number;
  latencyMs: number;
}): void {
  const labels = {
    method: input.method,
    route: input.route,
    status: String(input.status),
  };
  httpRequests().inc(labels);
  httpDuration().observe(labels, input.latencyMs / 1000);
}

/** Prometheus text exposition for GET /api/metrics. */
export async function renderMetrics(): Promise<string> {
  return getMetricsRegister().metrics();
}

export function metricsContentType(): string {
  return getMetricsRegister().contentType;
}
