# Portfolio (`anadi.space`)

Live PM portfolio and free 27-lesson classroom at [https://anadi.space](https://anadi.space) ([Learn catalog](https://anadi.space/learn)).

This repository is the primary web application in a three-repository teaching specimen:

| Repository | Role | Live / classroom chapters |
|---|---|---|
| **`Portfolio`** (this repo) | Next.js 16 + Fumadocs MDX app, Auth.js login, Drizzle/Neon Postgres, Upstash Redis rate limits & count cache, OpenAPI (`/api-docs`), Docker + local `kind` manifests, Vitest + Playwright CI/CD, Grafana Cloud remote-write + Loki + Sentry telemetry | [Product management (12 lessons)](https://anadi.space/learn/product/how-pm-begins) and [Product engineering (15 lessons)](https://anadi.space/learn/engineering/engineering-with-ai) |
| **`portfolio-infra`** | GCP Terraform (`envs/platform` + modules), `portfolio-web` Helm chart (`learn-dev` / `learn-prod` with External Secrets + Cloudflare Origin TLS), and Grafana Cloud dashboard JSON | Chapters 12–15 ([Cloud & Terraform](https://anadi.space/learn/engineering/platform-cloud), [Helm, Git, and CI/CD](https://anadi.space/learn/engineering/helm-git-cicd), [CDN, DNS, and the edge](https://anadi.space/learn/engineering/cdn-edge), [Observability](https://anadi.space/learn/engineering/observability)) |
| **`portfolio-data`** | Change data capture (Debezium + Redpanda/Kafka + ClickHouse + dbt + Apache Airflow + Apache Superset) reading the Postgres ledger | Chapters 8–9 ([Data, databases, and pipelines](https://anadi.space/learn/engineering/data-and-databases), [Orchestration and BI](https://anadi.space/learn/engineering/data-orchestration-and-bi)) |

The product specification lives in [docs/PRODUCT.md](docs/PRODUCT.md).

## Try it without cloning

Every interactive product surface is live at [https://anadi.space](https://anadi.space):

- Read all 12 PM lessons and 15 Product Engineering lessons at [https://anadi.space/learn](https://anadi.space/learn)
- Tap **Clap** on any lesson or inspect the contract at [https://anadi.space/api-docs](https://anadi.space/api-docs)
- Create an account at [https://anadi.space/login](https://anadi.space/login) to save highlights and comments

## Run locally (optional)

If you clone this repo to explore the code or run the local Docker / `kind` exercises, copy `.env.template` to `.env.local` (when `DATABASE_URL` is omitted, the app falls back to embedded PGlite for local testing):

```bash
npm install
npm run dev
```

Your local dev server listens on `http://localhost:3000`.

## Verify checks

```bash
npm run lint
npx next typegen && npx tsc --noEmit
npm test
```
