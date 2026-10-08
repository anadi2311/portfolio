/**
 * Diagnose READ token auth variants. Never prints secrets.
 * npx tsx scripts/diagnose-grafana-read.ts
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

for (const line of readFileSync(resolve(".env.local"), "utf8").split("\n")) {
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
  process.env[key] = val;
}

const read = process.env.GRAFANA_READ_TOKEN!;
const write = process.env.GRAFANA_WRITE_TOKEN!;
const promUser = process.env.GRAFANA_PROM_USER!;
const lokiUser = process.env.GRAFANA_LOKI_USER!;
const promQ =
  "https://prometheus-prod-32-prod-ca-east-0.grafana.net/api/prom/api/v1/query?query=up";
const lokiQ = "https://logs-prod-018.grafana.net/loki/api/v1/labels";

function b64(s: string) {
  return Buffer.from(s).toString("base64");
}

async function hit(
  label: string,
  url: string,
  headers: Record<string, string>,
) {
  const res = await fetch(url, { headers });
  const text = await res.text();
  console.log(label, res.status, text.slice(0, 140).replace(/\n/g, " "));
}

async function main() {
  console.log("token lens", { read: read?.length, write: write?.length });
  console.log("users", { promUser, lokiUser });

  const promVariants: [string, string][] = [
    ["basic user:tok", `Basic ${b64(`${promUser}:${read}`)}`],
    ["bearer tok", `Bearer ${read}`],
    ["bearer user:tok", `Bearer ${promUser}:${read}`],
    ["basic empty:tok", `Basic ${b64(`:${read}`)}`],
  ];
  for (const [label, auth] of promVariants) {
    await hit(`prom ${label}`, promQ, { Authorization: auth });
  }

  await hit(`loki basic user:tok`, lokiQ, {
    Authorization: `Basic ${b64(`${lokiUser}:${read}`)}`,
  });
  await hit(`loki bearer tok`, lokiQ, { Authorization: `Bearer ${read}` });
  await hit(`loki bearer user:tok`, lokiQ, {
    Authorization: `Bearer ${lokiUser}:${read}`,
  });

  await hit(`prom write basic (expect scope)`, promQ, {
    Authorization: `Basic ${b64(`${promUser}:${write}`)}`,
  });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
