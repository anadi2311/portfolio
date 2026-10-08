/**
 * Shared Grafana Cloud auth for this specimen.
 * WRITE token: metrics:write + logs:write (push).
 * READ token: metrics:read + logs:read (API queries / tooling).
 * Legacy GRAFANA_*_TOKEN names still work as fallbacks.
 */

/** Strip dotenv inline comments and wrapping quotes. */
export function envValue(name: string): string | undefined {
  const raw = process.env[name];
  if (raw == null) return undefined;
  let v = raw.trim();
  if (
    (v.startsWith('"') && v.endsWith('"')) ||
    (v.startsWith("'") && v.endsWith("'"))
  ) {
    v = v.slice(1, -1).trim();
  }
  const hash = v.search(/\s+#/);
  if (hash !== -1) v = v.slice(0, hash).trim();
  return v || undefined;
}

export function grafanaWriteToken(): string | undefined {
  return (
    envValue("GRAFANA_WRITE_TOKEN") ||
    envValue("GRAFANA_PROM_TOKEN") ||
    envValue("GRAFANA_LOKI_TOKEN") ||
    undefined
  );
}

export function grafanaReadToken(): string | undefined {
  return envValue("GRAFANA_READ_TOKEN") || undefined;
}

/** Push path — needs write scopes only. */
export function grafanaLokiPushConfig():
  | { url: string; user: string; token: string }
  | null {
  const url = envValue("GRAFANA_LOKI_URL");
  const user = envValue("GRAFANA_LOKI_USER");
  const token = grafanaWriteToken();
  if (!url || !user || !token) return null;
  return { url, user, token };
}

/** Push path — needs write scopes only. */
export function grafanaPromPushConfig():
  | { url: string; user: string; token: string }
  | null {
  const url = envValue("GRAFANA_PROM_URL");
  const user = envValue("GRAFANA_PROM_USER");
  const token = grafanaWriteToken();
  if (!url || !user || !token) return null;
  return { url, user, token };
}

/** Query path — needs read scopes (Explore / scripts). */
export function grafanaLokiQueryConfig():
  | { baseUrl: string; user: string; token: string }
  | null {
  const url = envValue("GRAFANA_LOKI_URL");
  const user = envValue("GRAFANA_LOKI_USER");
  const token = grafanaReadToken();
  if (!url || !user || !token) return null;
  const baseUrl = url.replace(/\/loki\/api\/v1\/push\/?$/, "");
  return { baseUrl, user, token };
}

/** Query path — needs read scopes. */
export function grafanaPromQueryConfig():
  | { queryUrl: string; user: string; token: string }
  | null {
  const url = envValue("GRAFANA_PROM_URL");
  const user = envValue("GRAFANA_PROM_USER");
  const token = grafanaReadToken();
  if (!url || !user || !token) return null;
  const queryUrl = url.endsWith("/api/prom/push")
    ? url.replace(/\/push\/?$/, "/api/v1/query")
    : url.replace(/\/push\/?$/, "/query");
  return { queryUrl, user, token };
}
