/**
 * What actually runs anadi.space, checked against the repos and live responses (Dec 2026).
 * `live: false` marks code that exists but does not serve production today: labs you can run
 * locally, a coded-but-unconfigured cache, and the retired GKE path. Each node links to the
 * lesson that teaches it. Keep this honest when the stack changes.
 */
export type StackLayer = "client" | "edge" | "app" | "data" | "ops" | "delivery" | "lab";

export type StackNode = {
  id: string;
  label: string;
  role: string;
  layer: StackLayer;
  lesson: string;
  live: boolean;
  /** Why it is not live, when it is not. */
  note?: string;
};

export const STACK_NODES: readonly StackNode[] = [
  { id: "browser", label: "Browser", role: "Reads lessons, claps, saves highlights", layer: "client", lesson: "engineering/frontend", live: true },
  { id: "cloudflare-dns", label: "Cloudflare DNS", role: "Points anadi.space at Vercel (DNS only)", layer: "edge", lesson: "engineering/cdn-edge", live: true },
  { id: "vercel-edge", label: "Vercel Edge", role: "HTTPS, CDN cache, auth rate limit, www redirect", layer: "edge", lesson: "engineering/move-to-vercel", live: true },
  { id: "vercel-functions", label: "Vercel Functions", role: "Runs each page render and API call on demand", layer: "app", lesson: "engineering/move-to-vercel", live: true },
  { id: "nextjs-pages", label: "Next.js pages", role: "Server-renders pages and the MDX lessons", layer: "app", lesson: "engineering/why-this-stack", live: true },
  { id: "api-routes", label: "API routes", role: "Claps, views, starts, finishes, highlights, comments", layer: "app", lesson: "engineering/apis", live: true },
  { id: "authjs", label: "Auth.js", role: "Email and password sign-in, signed sessions", layer: "app", lesson: "engineering/auth-identity", live: true },
  { id: "neon-postgres", label: "Neon Postgres", role: "System of record: users, highlights, events", layer: "data", lesson: "engineering/data-and-databases", live: true },
  { id: "grafana-cloud", label: "Grafana Cloud", role: "Metrics, logs and an uptime probe", layer: "ops", lesson: "engineering/observability", live: true },
  { id: "sentry", label: "Sentry", role: "Server errors with stack traces", layer: "ops", lesson: "engineering/observability", live: true },
  { id: "github-ci", label: "GitHub Actions", role: "Lint, types, unit and browser tests on every PR", layer: "delivery", lesson: "engineering/helm-git-cicd", live: true },
  { id: "upstash-redis", label: "Upstash Redis", role: "Shared rate limits and a count cache", layer: "lab", lesson: "engineering/apis", live: false, note: "Coded, not configured in production" },
  { id: "cdc-clickhouse", label: "Debezium → ClickHouse", role: "Copies Postgres changes into an analytics store", layer: "lab", lesson: "engineering/data-and-databases", live: false, note: "Local Docker Compose lab" },
  { id: "dbt-superset", label: "dbt + Superset", role: "Hourly models and engagement charts", layer: "lab", lesson: "engineering/data-orchestration-and-bi", live: false, note: "Local Docker Compose lab" },
  { id: "docker-kind", label: "Docker + kind", role: "One image, a practice cluster on your laptop", layer: "lab", lesson: "engineering/docker", live: false, note: "Local practice" },
  { id: "gke-terraform", label: "GKE + Terraform", role: "The old cluster path: VPC, Helm, secrets", layer: "lab", lesson: "engineering/platform-cloud", live: false, note: "Retired Dec 2026" },
];

export const STACK_EDGES: readonly { from: string; to: string; label: string }[] = [
  { from: "browser", to: "cloudflare-dns", label: "DNS lookup" },
  { from: "browser", to: "vercel-edge", label: "HTTPS" },
  { from: "vercel-edge", to: "vercel-functions", label: "cache miss" },
  { from: "vercel-functions", to: "nextjs-pages", label: "HTML" },
  { from: "vercel-functions", to: "api-routes", label: "JSON" },
  { from: "nextjs-pages", to: "authjs", label: "session" },
  { from: "api-routes", to: "authjs", label: "auth on writes" },
  { from: "authjs", to: "neon-postgres", label: "users" },
  { from: "api-routes", to: "neon-postgres", label: "ledger insert" },
  { from: "api-routes", to: "grafana-cloud", label: "metrics + logs" },
  { from: "api-routes", to: "sentry", label: "exceptions" },
  { from: "github-ci", to: "vercel-functions", label: "push → deploy" },
  { from: "api-routes", to: "upstash-redis", label: "rate limit" },
  { from: "neon-postgres", to: "cdc-clickhouse", label: "WAL" },
  { from: "cdc-clickhouse", to: "dbt-superset", label: "raw → marts" },
];
