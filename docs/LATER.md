# Later

Work we intend to do, not this week’s MVP. Do not pull an item into a lesson or a PR unless we say so.

Spec for what is in v1: [PRODUCT.md](PRODUCT.md).

## Content and agent

- **Cite sources in every lesson.** Books, Substack posts, and articles that a claim came from go in a References / Further reading list, named so a reader can find them. Do not quote chapters.
- **Import minimal UI skill.** [MengTo/skills](https://github.com/MengTo/skills) `web-design/landing-page` (or tailwindcss) for landing polish when we do a design pass. Keep pages minimal: one headline, one proof line, no filler sections.
- **Experiments lesson diagrams.** Shipped: `hypothesis-before-build`, `product-kata`, `opportunity-solution-tree`. Delete Temporary frames after commit if desired.
- **AI evals for PMs.** Add a PM-facing section or lesson explaining why probabilistic AI features need repeatable evaluations before launch and after model, prompt, tool, or data changes. Define evaluation sets, expected answers, scoring rubrics, human review, model-as-judge, offline evals, online experiments, regression tests, hallucination checks, safety checks, latency, and cost. Show how a PM turns the customer promise into test cases and release thresholds, then connects eval scores to product outcomes rather than treating model accuracy as the final metric. Use a worked feature example and cite the relevant Lenny's Newsletter sources instead of attributing the idea to Lenny in general.

## Blogs (first posts)

`/blogs` lists planned stubs. First real posts when we pull this:

- **First blog: Blender → WebGL → Three.js interactive site.** Build diary: author a simple scene in **Blender**, export **glTF**, load with **Three.js** (or React Three Fiber) on **WebGL**, one real interaction (orbit, hover, or scroll-linked camera), still/video fallback for phones and `prefers-reduced-motion`. Measure real asset weights and Lighthouse vs the order-of-magnitude **cost bands** already in `engineering/frontend` (What landings cost to run). This post is the build diary, not a second FE lesson.
- **Web3 stack** (`content/blogs/web3-stack.md`, stub). Wallets, chains, contracts, indexers; when Web2 is enough. Not an eng-rail lesson.
- **MLOps: train, ship, and run models** (`content/blogs/mlops-deploying-models.md`, stub). Notebook → registry → serve → monitor drift. Blog depth, not a full ML degree.
- **Home server for your data and AI** (`content/blogs/home-server-data-ai.md`, stub). On-prem box for personal data and local models; backups and network. Catalog in `src/data/blogs.ts`.

## Design (branding / Figma lessons)

Curriculum cards 8–9. Teach type the way a PM briefs a designer, using this site as the specimen.

- How to pick a font: job (reading vs display), script coverage, pair with a mono for code, load cost (weights, subsets).
- A short list of fonts that work for this kind of product, and why people reach for them.
- **Why we picked Poppins:** Indian Type Foundry; Latin and Devanagari in one family, so Hindi (and other Devanagari) copy can ship without a second display face. The site already loads `latin` + `devanagari` via `next/font`.
- Hindi translation of lessons / a Hindi track is a later product bet, not a v1 page. The font is the unblocker, not the translation itself.

## Design system (separate repo)

Pattern from work: a packages repo like **obol-packages**, not components living only inside this Next app.

- New repo: atoms, molecules, organisms (and whatever we actually ship). This site consumes it.
- **Storybook** in that repo: each piece in isolation, with states a PM can click (empty, loading, error, Hindi string that wraps). Literacy for why a kit exists and how to ticket against Storybook states ships in `engineering/frontend`; this item is the separate packages repo + live Storybook, not another lesson.
- Do not start this until branding/Figma has something worth extracting. v1 stays in-repo. Fits the multi-repo split below when we leave the Next monolith.

## Repo layout

**v1 (now / soon)**

| Repo | Owns |
|---|---|
| **Portfolio** (this repo) | Frontend + backend together: Next App Router, API routes, Auth.js, Postgres/Redis, Learn MDX, clap/highlight UI |
| **infra** (new repo, create soon) | Terraform, GKE/Helm charts, Argo apps, Secret Manager / External Secrets, DNS/edge pointers |

Do not extract FE and backend into separate repos in v1. The app stays a monorepo; only infra leaves.

**Later (after v1)**

| Repo | Owns | Notes |
|---|---|---|
| **backend** | HTTP APIs, session/DB access, OpenAPI | Split from Portfolio when contracts are boring and CI is green |
| **frontend** | Learn UI, marketing, clients | Calls backend (and later SDK) over the network |
| **sdks** | Client libraries (e.g. TypeScript) wrapping the public API | Versioned packages; FE/partners prefer SDK over raw `fetch` |

**Teach SDKs** on the eng rail (new short lesson or a section under `engineering/apis` once useful): what an SDK is for PMs, versioning/breaking changes, SDK vs open HTTP, OpenAPI ↔ client. Specimen: thin TS SDK over lesson reactions.

Splitting FE/backend early multiplies deploy and secret surface without a teaching win. Infra-only split is the v1 move.

## Tech rail

After the PM spine. Teach each box on the lesson that owns it. Do not dump the whole path into lesson 4.

- **The stack for the app (lesson 4).** Shipped at `engineering/why-this-stack`: what a stack is; Rails, JS/MERN/Next, Django/FastAPI, Spring Boot, Go, Rust; counterfactual table; specimen is this Next+Fumadocs site for teach+MVP+one author. Keep slug.
- **Frontend (lesson 5).** Shipped at `engineering/frontend`: browser layers, flow→UX→UI, React literacy, repo walk + solo start, atomic design + Storybook, Figma/AI, craft/motion pipeline, **landing cost bands** (CSS vs Lottie vs Rive vs WebGL), experiential patterns, cinematic home specimen. Keep slug. Storybook kit in a separate packages repo stays deferred below. Blender→Three.js **build diary with measured weights** stays in **Blogs** above.
- **APIs (lesson 6).** Expanded at `engineering/apis` with live reactions specimen (POST/GET/me, rate limit, OpenAPI + `/api-docs`, clap UI). Self-host Redis via Terraform/Helm/Argo stays platform. Edge Ingress stays Kubernetes. Auth stays `auth-identity`.
- **MCP (Model Context Protocol) — later eng / AI tooling lesson, not APIs as the home.** Teach what MCP is for PMs and builders: a standard way an AI client (Cursor, Claude Desktop, etc.) discovers and calls **tools** and **resources** on a server, vs a classic REST/OpenAPI partner API. Cover: host vs client vs server; tools vs resources vs prompts; why auth, rate limits, and idempotency still matter when the caller is an agent; when to expose an MCP server vs only HTTP; how this site's OpenAPI reactions contract relates (same product jobs, different wire for agents). Optional specimen later: thin MCP wrapper over lesson reactions or a read-only Learn catalog — do not bolt MCP into `engineering/apis` install steps. Natural neighbors: `engineering-with-ai`, platform tooling, or a short dedicated slug once the AI rail exists.
- **Monitoring and observability (lesson 16).** Shipped target: `engineering/observability` — logs vs metrics vs errors; Grafana, Prometheus, Loki, Sentry; alerts; Grafana Cloud + Sentry free-tier specimen. `engineering/apis` keeps what to measure (RED, SLI/SLO, request ids) and points here for dashboards/install. Product events stay on `data-and-databases` / ClickHouse. Do not paste Alertmanager Helm values into the APIs lesson.
- **Self-host scrape and Alertmanager (infra / platform, after observability classroom).** When the infra repo and GKE exist: Prometheus scrape/ServiceMonitor (or Grafana Alloy), Loki agents, Alertmanager → Slack/PagerDuty, optional frontend RUM. Grafana Cloud remains the v1 specimen; cluster install is the later ops track.
- **End-to-end monitor after deploy (later sequence).** After Docker / platform / Terraform / Helm and the infra repo land: (1) ClickHouse specimen + Postgres→Kafka→CH CDC (`portfolio-data` + `clickhouse-analytics` / `kafka`; product promises already in `data-and-databases`), (2) deploy app + optional self-hosted observability stack, (3) Grafana charts and alerts across FE, API, product analytics, and infra health. Not owned by a single lesson draft this week.
- **Self-host Redis (platform / data path).** Rate limits + clap/view count cache use managed Upstash; clap/view ledgers are Postgres. Later: provision Redis via Terraform + Helm/Argo on GKE, swap app env; teach that the HTTP contract stays and ops change. Not owned by `engineering/apis` install steps.
- Then: data, hosting, identity when paid exists.
- **Docker and containers (lesson 10).** Shipped at `engineering/docker`: coach-voice classroom; Portfolio `Dockerfile` + `.dockerignore` + `output: "standalone"`; build/run with runtime env; Compose contrast for local multi-service; handoff to Kubernetes. Keep slug. Eng lessons use pair-programming coach voice (not Horowitz); see `.cursor/rules/eng-coach-voice.mdc`.
- **Ticket to live site (streamline).** Map taught in `helm-git-cicd`; images in Docker; GKE rollouts in Kubernetes; Terraform in Terraform; land/secrets in `platform-gcp`; public domain/edge in `cdn-edge`. Still to harden in the repo: richer CI tests + real CD to the chosen host so the lesson is not only a map.
- **Environments + promote (dev URL → prod URL).** Outline parked on the coming lessons + `helm-git-cicd` “Still to teach”: `dev.portfolio.app` (or similar) vs `portfolio.app`; same image SHA; separate DBs/secrets; CI build → GHCR → deploy dev → acceptance → promote prod. DNS/TLS/edge hostnames in `cdn-edge`; land/secrets in `platform-gcp`; namespaces or clusters in `kubernetes-networking`; env modules in `terraform`; CD Actions specimen in `helm-git-cicd`. Prefer two envs (dev+prod) for the classroom, not a full stage middle tier on day one.
- **Kubernetes and VPC (`engineering/kubernetes-networking`).** Shipped classroom: kind/k3s vs GKE/on-prem bridge; path once (prose + ASCII); one-VM failure + restart-policy limit; Deployment desired replicas; IP (public/private, Pod vs Service); full Ingress vs ingress controller vs load balancer beat; VPC private neighborhood; manifests/namespaces/Secret mounts; **Practice on kind** lab (`deploy/kind/`: cluster-config, Deployment/Service/Ingress, delete-Pod + image roll, port-forward + Ingress). **Deeper lab** in same lesson: etcd-as-store (pointer), ConfigMap vs Secret (`configmap-classroom.yaml` + real kubectl describe/get), Base64 ≠ encryption, `kubectl auth can-i` RBAC habit, HPA/PVC pointers only. GSM/ESO/RBAC hardening → combined **platform-cloud** (today outline still `platform-gcp` + `terraform`). GKE public URL + CD still depend on infra repo. Keep slug. DNS/CDN stays `cdn-edge`.
- **platform-cloud (combine Terraform + Platform GCP; not created yet).** Agreed slug `platform-cloud`: IaC plan/apply/state + GCP land (billing, envs, GSM→ESO→Secret, VPC/IP deepen). Retire or redirect `engineering/terraform` and `engineering/platform-gcp` when drafted. Until then outlines stay on those stubs.
- **Terraform (`engineering/terraform`).** Stub outline; merges into `platform-cloud` when that classroom ships. IaC plan/apply/state; infra repo; modules or workspaces for two envs; IAM/GSM slots without values in git.
- **Platform GCP (`engineering/platform-gcp`).** Stub outline; merges into `platform-cloud` when that classroom ships. Projects/billing; Secret Manager → ESO → pod env; canonical URL ownership + who promotes. DNS/CDN/Cloudflare front door owned by `cdn-edge`. Also own deeper **managed vs in-cluster data stores**: this specimen uses Neon/Upstash for low ops cost; when a team would run Cloud SQL or Postgres/Redis on GKE (same `DATABASE_URL` / Redis URL contract). Own deeper **VPC/subnet/firewall**, **CIDR literacy**, and **IPv6 / dual-stack** product choice on GCP. `kubernetes-networking` already teaches VPC-as-neighborhood, IPv4 public vs private, Pod IP vs Service IP, and points here for GCP depth.
- **CDN, DNS, and the edge (`engineering/cdn-edge`).** Stub outline on the lesson page. DNS A/CNAME/apex; Cloudflare (or similar) as DNS+TLS+CDN+WAF in front of GKE origin; cache public bytes not cookie/API; what Pages/Workers cannot drop-in for Next `standalone`; Vercel preview vs prod edge; park Workers adapters / advanced WAF for later.
- **Tests to define when expanding CI (`helm-git-cicd` shipped the ladder + lint/tsc specimen).** Still to add in the repo: unit, integration, E2E jobs on Actions. Acceptance stays the PM’s ticket check on preview/dev. Not owned by `engineering/frontend`.
- **Edge routing (Kubernetes / platform, not APIs as the home).** Taught in `engineering/kubernetes-networking` (Ingress vs Traefik vs Istio table). Hands-on GKE Ingress install still waits on infra repo.
- **Ports.** Taught with routing in `engineering/kubernetes-networking`. Hands-on port mapping on a live Ingress waits on infra repo.
- **Deploy on Cloudflare (and own a domain).** Owned by `engineering/cdn-edge` (outline stub on the lesson page; platform-gcp points here). Classroom once a real domain + origin exist: why Cloudflare (or similar) matters (CDN, HTTPS, DNS in one place); **front door in front of Node origin**, not Pages as drop-in for `standalone`; DNS A vs **CNAME**; custom domain; failure modes (SSL pending, wrong CNAME, apex vs `www`); what we will not ship on shared edge cache. Vercel preview can still be the cheap QA URL even if production is GKE.
- **Secrets into the pod (Launchpad-shaped).** Owned by `platform-gcp` + `helm-git-cicd` / Kubernetes: Google Secret Manager holds `DATABASE_URL` and peers; External Secrets Operator (`ExternalSecret` → ClusterSecretStore `gcp-secrets`) syncs into a Kubernetes Secret; Deployment `envFrom.secretRef` mounts them as process env (same names the app already reads). Terraform for IAM/GSM; Helm chart for ExternalSecret + deploy; Argo for sync. Data lesson already names the pattern and forbids teaching `.env.local` as the production path. Do not paste Launchpad YAML into the data lesson.
- **Analytics / Airflow secrets on deploy (same pattern, different env names).** Teach in the deploy classroom (`platform-gcp` + `helm-git-cicd` / kind→GKE), not as a new `data-and-databases` draft this week. Lab vs prod map already taught in chat for `portfolio-data` Airflow+dbt:
  - Lab: `.env` → Compose `environment:` (`CLICKHOUSE_*`, `AIRFLOW_FERNET_KEY`, UI user/password). Hostnames are Compose DNS (`clickhouse`, `connect`).
  - Prod: Google Secret Manager → External Secrets → K8s Secret → Airflow/dbt pod `env` / `envFrom` (**same env var names**; values from the secret store). Hostnames become real service DNS on the VPC (or managed ClickHouse URL). Image in GHCR = code (dags + dbt from one git SHA); secrets never baked into the image. Contrast Mac bind-mount vs baked image + runtime injection. Do not implement GSM/ESO YAML in the Compose lab.
- **portfolio-data on GHCR + roll Airflow image.** After public/private git remote exists: CI builds Airflow image (dags+dbt together) → push GHCR → Helm/Argo bumps tag so pods only run the published image (no laptop mount). Owned with deploy + `portfolio-data`; classroom promise lives under runners in `data-orchestration-and-bi`.

## Product (undecided, still open)

See also the Open list in [PRODUCT.md](PRODUCT.md).

- Course name
- Engineering track price at cost (business case when Stripe exists)
- Hindi (or other language) editions
- **Lesson reactions (clap).** Shipped: POST/GET reactions + GET me, clap UI, visit counts, starts/finishes, OpenAPI + `/api-docs`. Postgres `lesson_reaction` / `lesson_visit` / `lesson_start` / `lesson_finish` ledgers; Redis count cache + rate limits. Ops: JSON logs + Prometheus `/api/metrics` + optional Loki/Sentry (see `engineering/observability`). Still anonymous `ap_vid`. Binding claps to user id remains a follow-up after auth.
- **Quiz / Check attempts (instrumentation).** Today: `lesson_finish` only on first **correct** Check; wrong answers are UI-only. Later: optional `lesson_quiz_attempt` (or equivalent) for every submit — correct/incorrect, option id, visitor, lesson — so analytics can answer attempts, fail rate, and popular wrong options; add to Neon publication + CDC → ClickHouse. Owned with `data-and-databases` / product activation scoreboard; do not confuse with ops metrics. Classroom already prompts the design in Eng 8 exercise.
- **Auth, SSL/TLS, and identity (lesson 7).** Shipped at `engineering/auth-identity` with **APIs-depth** classroom + live multi-method specimen: TLS layered walkthrough (HSTS, certs, termination), AuthN/AuthZ, sessions/JWT/API keys, Network tab, OAuth code + IdPs, three login methods (password, magic link, Google), threats, operating/revoke, testing, Auth.js (Credentials + Resend + Google), JWT + `sessionVersion`, highlights + comments. Embedded PGlite when `DATABASE_URL` unset; Postgres when set. Schema/ORM/pipeline depth owned by `engineering/data-and-databases`. Keep one slug (not three separate lessons).
- **Data, databases, and pipelines (lesson 8).** Shipped at `engineering/data-and-databases`: store kinds; Postgres ledger + Redis; ETL/ELT/CDC/batch/stream; **pipeline classroom through dbt marts** (Postgres, Debezium/CDC, Kafka topics/lag, ClickHouse column store, dbt layers); Neon `portfolio_cdc` + `DATABASE_CDC_URL`; specimen path in separate `portfolio-data` repo. Airflow / Superset / BI craft continue in `data-orchestration-and-bi`. Former slugs `engineering/kafka` and `engineering/clickhouse-analytics` redirect here. Self-host Redis stays platform. Keep slug.
- **Orchestration and BI (lesson 9).** Shipped at `engineering/data-orchestration-and-bi`: runners (Airflow vs Actions vs cron), Superset on `marts.fct_lesson_engagement`, facts/dims, BI menu (Looker/Hex/…), viz + query craft. Continues Eng 8 after the mart exists. Keep slug.
- **portfolio-data repo (analytics, not this Next app).** Docker Compose: Redpanda/Kafka + Debezium + ClickHouse + Airflow (`portfolio_dbt_hourly`, paused by default; stop when idle) + dbt-clickhouse marts + **Superset** (`:8089`) on `marts.fct_lesson_engagement`; reads `DATABASE_CDC_URL` / Neon publication only. CDC→dbt classroom in `data-and-databases`; runners + BI in `data-orchestration-and-bi`. Not a second Portfolio frontend. Prod secrets / GHCR image roll: see **Analytics / Airflow secrets on deploy** and **portfolio-data on GHCR** under Tech rail.
- **dbt on a Kubernetes CronJob (after kind/GKE).** When ClickHouse and the analytics path live in-cluster: a CronJob pod runs `dbt run` / `dbt test` on a schedule on the same VPC (no Airflow required for a single timer). Owned with deploy / `helm-git-cicd` + `portfolio-data`; classroom already names the pattern under runners in `data-orchestration-and-bi`. Do not install CronJob YAML in the Compose lab; Compose sidecar or manual `run-dbt.sh` stays the laptop path. Airflow remains a separate choice when you want sensors, multi-step order, and an ops UI.
- **Helm, Git, and CI/CD (lesson 15).** Shipped at `engineering/helm-git-cicd`: enough Git for branch/PR/merge (deep Git deferred), CI vs CD vs data cron, test ladder (unit/integration/E2E/acceptance), live specimen `.github/workflows/ci.yml` (lint + tsc), ticket-to-live map, Helm as K8s packaging pointer. Keep slug.
- **Monitoring and observability (lesson 16).** Shipped at `engineering/observability`: three desks (product event vs log vs metric), Prometheus/Loki/Grafana/Sentry, alerts, Grafana Cloud specimen (`/api/metrics`, Loki push, Prom remote write), code walkthrough for `logApiRequest` / counters. Cluster scrape YAML stays infra/platform.
- **Deep Git craft (later).** Interactive rebase, bisect, reflog, submodule pain. Not required to review a PR; spin a short slug when eng reviews keep dying on history fights. Not owned by `helm-git-cicd` beyond the "enough Git" section.
- **Login and lesson highlights.** Shipped: magic link / Google OAuth / password, highlight select-to-save + modal, `/account/highlights`, comments with owner/admin delete. Reading stays free. Finish rate has Postgres `lesson_start` / `lesson_finish` (correct Check only); quiz attempt / fail-rate events still deferred (see Quiz / Check attempts above). Author analytics CDC → ClickHouse path taught in `data-and-databases` (`portfolio-data` Compose). Ops charts: `engineering/observability`.
