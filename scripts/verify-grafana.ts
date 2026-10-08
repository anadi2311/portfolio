/**
 * Smoke-test Grafana Cloud WRITE (push) and READ (query) tokens.
 * Usage: npx tsx scripts/verify-grafana.ts
 * Loads .env.local; never prints token values.
 */

import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { pushTimeseries } from "prometheus-remote-write";
import {
  grafanaLokiPushConfig,
  grafanaLokiQueryConfig,
  grafanaPromPushConfig,
  grafanaPromQueryConfig,
} from "../src/lib/observability/grafana-env";

function loadEnvLocal(): void {
  const path = resolve(process.cwd(), ".env.local");
  if (!existsSync(path)) {
    console.error("missing .env.local");
    process.exit(1);
  }
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const s = line.trim();
    if (!s || s.startsWith("#") || !s.includes("=")) continue;
    const i = s.indexOf("=");
    const key = s.slice(0, i).trim();
    let val = s.slice(i + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    const hash = val.search(/\s+#/);
    if (hash !== -1) val = val.slice(0, hash).trim();
    if (!(key in process.env)) process.env[key] = val;
  }
}

function basic(user: string, token: string): string {
  return `Basic ${Buffer.from(`${user}:${token}`).toString("base64")}`;
}

async function main(): Promise<void> {
  loadEnvLocal();

  const lokiPush = grafanaLokiPushConfig();
  const lokiQuery = grafanaLokiQueryConfig();
  const promPush = grafanaPromPushConfig();
  const promQuery = grafanaPromQueryConfig();

  console.log("config", {
    lokiPush: Boolean(lokiPush),
    lokiQuery: Boolean(lokiQuery),
    promPush: Boolean(promPush),
    promQuery: Boolean(promQuery),
  });

  if (lokiPush) {
    const ns = `${Date.now()}000000`;
    const body = {
      streams: [
        {
          stream: {
            job: "portfolio",
            app: "portfolio",
            source: "verify-grafana-script",
          },
          values: [
            [
              ns,
              JSON.stringify({
                type: "verify_grafana",
                ts: new Date().toISOString(),
              }),
            ],
          ],
        },
      ],
    };
    const res = await fetch(lokiPush.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: basic(lokiPush.user, lokiPush.token),
      },
      body: JSON.stringify(body),
    });
    const text = await res.text().catch(() => "");
    console.log("loki_push", res.status, text.slice(0, 120) || "ok");
  }

  if (promPush) {
    const now = Date.now();
    const result = await pushTimeseries(
      [
        {
          labels: {
            __name__: "portfolio_verify_gauge",
            job: "portfolio",
            instance: "verify-script",
          },
          samples: [{ value: 1, timestamp: now }],
        },
      ],
      {
        url: promPush.url,
        auth: { username: promPush.user, password: promPush.token },
        fetch: globalThis.fetch.bind(globalThis) as never,
        verbose: false,
      },
    );
    console.log(
      "prom_push",
      result.status,
      result.statusText,
      result.errorMessage ?? "ok",
    );
  }

  await new Promise((r) => setTimeout(r, 1500));

  if (lokiQuery) {
    const end = Math.floor(Date.now() / 1000) + 60;
    const start = end - 3600;
    const params = new URLSearchParams({
      query: '{job="portfolio"} |= "verify_grafana"',
      start: `${start}000000000`,
      end: `${end}000000000`,
      limit: "3",
    });
    const res = await fetch(
      `${lokiQuery.baseUrl}/loki/api/v1/query_range?${params}`,
      { headers: { Authorization: basic(lokiQuery.user, lokiQuery.token) } },
    );
    const text = await res.text();
    let streams = 0;
    try {
      streams = JSON.parse(text)?.data?.result?.length ?? 0;
    } catch {
      /* ignore */
    }
    console.log("loki_query", res.status, "streams", streams, text.slice(0, 160));
  }

  if (promQuery) {
    const params = new URLSearchParams({ query: "portfolio_verify_gauge" });
    const res = await fetch(`${promQuery.queryUrl}?${params}`, {
      headers: { Authorization: basic(promQuery.user, promQuery.token) },
    });
    const text = await res.text();
    let series = 0;
    try {
      series = JSON.parse(text)?.data?.result?.length ?? 0;
    } catch {
      /* ignore */
    }
    console.log("prom_query", res.status, "series", series, text.slice(0, 160));
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
