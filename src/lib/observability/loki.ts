/**
 * Optional push to Grafana Cloud Loki (or any Loki push API).
 * Missing env = no-op; clap path must not depend on Loki.
 */

import { grafanaLokiPushConfig } from "@/lib/observability/grafana-env";

function lokiConfig():
  | { url: string; user: string; token: string }
  | null {
  return grafanaLokiPushConfig();
}

/** Fire-and-forget push of one log line. Never throws to callers. */
export function pushLogToLoki(
  line: string,
  labels: Record<string, string> = {},
): void {
  const cfg = lokiConfig();
  if (!cfg) return;

  const auth = Buffer.from(`${cfg.user}:${cfg.token}`).toString("base64");
  const ns = `${Date.now()}000000`;
  const body = {
    streams: [
      {
        stream: {
          job: "portfolio",
          app: "portfolio",
          ...labels,
        },
        values: [[ns, line]],
      },
    ],
  };

  void fetch(cfg.url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${auth}`,
    },
    body: JSON.stringify(body),
  })
    .then(async (res) => {
      if (res.ok) return;
      const text = await res.text().catch(() => "");
      console.error(
        JSON.stringify({
          ts: new Date().toISOString(),
          type: "loki_push_failed",
          status: res.status,
          statusText: res.statusText,
          error: text.slice(0, 500) || null,
        }),
      );
    })
    .catch((err) => {
      console.error(
        JSON.stringify({
          ts: new Date().toISOString(),
          type: "loki_push_failed",
          error: err instanceof Error ? err.message : "unknown",
        }),
      );
    });
}
