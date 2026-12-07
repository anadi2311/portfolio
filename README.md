# anadi.space

[![CI](https://github.com/anadi2311/portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/anadi2311/portfolio/actions/workflows/ci.yml)

The source for [anadi.space](https://anadi.space): a product portfolio and a free classroom of 28 lessons on product management and product engineering.

The site is also the case study. Every lesson is taught against the production system that serves it: the login you use is the auth lesson, the clap button is the API lesson, and the dashboards that watch the site are the observability lesson.

- **Learn:** [anadi.space/learn](https://anadi.space/learn)
- **API reference:** [anadi.space/api-docs](https://anadi.space/api-docs)
- **Product spec:** [docs/PRODUCT.md](docs/PRODUCT.md)

## Curriculum

| Track | Lessons | Start here |
|---|---|---|
| Product management | 12 lessons: business case, strategy, experiments, MVP scope, leadership, PLG, analytics, pricing, product sense, design briefs, and a filled-in workbook | [How product management begins](https://anadi.space/learn/product/how-pm-begins) |
| Product engineering | 16 lessons: building with AI, data structures, system design, stack choice, frontend, APIs, auth, databases and CDC, orchestration and BI, Docker, Kubernetes, cloud and Terraform, CI/CD, CDN and edge, observability, and a bonus on moving to Vercel | [Engineering with AI](https://anadi.space/learn/engineering/engineering-with-ai) |

Lessons are MDX files in [`content/lessons/`](content/lessons).

## Architecture

```text
Browser ─► Cloudflare DNS ─► Vercel edge (TLS, CDN, firewall)
                                  │
                                  ▼
                       Next.js on Vercel Functions
                       ├─ App Router pages + Fumadocs lessons
                       ├─ API routes (claps, views, highlights, comments)
                       └─ Auth.js (email and password, signed JWT sessions)
                                  │
                ┌─────────────────┼──────────────────┐
                ▼                 ▼                  ▼
          Neon Postgres     Upstash Redis     Grafana Cloud + Sentry
         (system of record) (rate limits,     (metrics, logs, errors)
                             count cache)
```

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Content | Fumadocs MDX |
| Styling | Tailwind CSS 4 |
| Auth | Auth.js v5: email and password; magic link (Resend) and Google are optional |
| Data | Drizzle ORM on Neon Postgres; embedded PGlite when `DATABASE_URL` is unset |
| Cache and limits | Upstash Redis (optional; falls back to in-memory) |
| Hosting | Vercel, with Cloudflare DNS |
| Observability | Prometheus remote write and Loki on Grafana Cloud, Sentry |
| Testing | Vitest (unit and integration), Playwright (end to end) |
| CI | GitHub Actions |

Author analytics run outside the app, in [portfolio-data](https://github.com/anadi2311/portfolio-data), by reading the Postgres write-ahead log. The app writes each event once.

## Getting started

Requirements: Node.js 20 or later (CI uses 22) and npm.

```bash
git clone https://github.com/anadi2311/portfolio.git
cd portfolio
npm install
cp .env.template .env.local   # optional: every service has a local fallback
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

With no environment variables set, the app runs fully on your machine: Postgres is replaced by embedded PGlite, rate limits use an in-memory window, and telemetry is off. Set `AUTH_SECRET` before trying sign-in.

## Configuration

All variables are documented in [`.env.template`](.env.template). The main ones:

| Variable | Purpose | Required |
|---|---|---|
| `AUTH_SECRET` | Signs and encrypts session cookies | For sign-in |
| `DATABASE_URL` | Neon or any Postgres connection string | No (PGlite fallback) |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Shared rate limits and count cache | No (in-memory fallback) |
| `RESEND_API_KEY`, `AUTH_EMAIL_FROM` | Magic-link email | No |
| `AUTH_GOOGLE_ENABLED`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | Google sign-in | No |
| `GRAFANA_*`, `SENTRY_DSN` | Metrics, logs and error reporting | No |
| `ADMIN_EMAILS` | Comma-separated emails that get the admin role | No |

Never commit `.env.local`. It is ignored by git.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm test` | Vitest unit and integration tests |
| `npm run test:e2e` | Playwright end-to-end tests |

Typecheck with `npx next typegen && npx tsc --noEmit`.

## Project structure

```text
content/lessons/     MDX lessons (product/, engineering/)
docs/                Product spec and backlog
public/              Static assets and openapi.json
src/app/             Routes, pages and API handlers
src/components/      UI, lesson diagrams, quizzes
src/db/              Drizzle schema and database clients
src/lib/             Auth, API helpers, rate limits, observability
tests/               unit/, integration/, e2e/
deploy/kind/         Local Kubernetes manifests for the Kubernetes lesson
```

## Security

- Sign-in, sign-up, magic-link sends, password changes, comments and highlights are rate-limited per IP and per account. The limits are in [`src/lib/api/abuse-limits.ts`](src/lib/api/abuse-limits.ts).
- Passwords are hashed with bcrypt, sessions are signed JWTs in `HttpOnly` cookies, and "sign out everywhere" revokes every session.
- Deletes check ownership on the server, and API request bodies are validated with Zod.

To report a vulnerability, email [anadi.pandharkar5@gmail.com](mailto:anadi.pandharkar5@gmail.com) rather than opening a public issue.

## Related repositories

| Repository | Contents |
|---|---|
| [portfolio-infra](https://github.com/anadi2311/portfolio-infra) | Terraform, Helm and Grafana dashboards from the GKE era, kept as teaching material |
| [portfolio-data](https://github.com/anadi2311/portfolio-data) | Change data capture and analytics lab: Debezium, Redpanda, ClickHouse, dbt, Airflow, Superset |

## License

- **Code:** [MIT](LICENSE)
- **Lessons and diagrams** (`content/lessons/`, `public/learn/`): [CC BY 4.0](LICENSE-CONTENT). Share and adapt them freely with credit to Anadi Pandharkar and a link to [anadi.space](https://anadi.space).

The author's name, portrait and the anadi.space name are not covered by either license.

## Author

Built by [Anadi Pandharkar](https://anadi.space/about).
