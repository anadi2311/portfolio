# Later

Work we intend to do, not this week’s MVP. Do not pull an item into a lesson or a PR unless we say so.

Spec for what is in v1: [PRODUCT.md](PRODUCT.md).

## Content and agent

- **Cite sources in every lesson.** Books, Substack posts, and articles that a claim came from go in a References / Further reading list, named so a reader can find them. Do not quote chapters.
- **Import minimal UI skill.** [MengTo/skills](https://github.com/MengTo/skills) `web-design/landing-page` (or tailwindcss) for landing polish when we do a design pass. Keep pages minimal: one headline, one proof line, no filler sections.
- **Experiments lesson diagrams.** Owned by `product/experiments` (shipped: `hypothesis-before-build`, `product-kata`, `opportunity-solution-tree`). Optional cleanup: delete Temporary Figma frames after commit.
- **AI evals for PMs (deeper pass).** Owned by `product/product-sense-and-ai`. Core beat shipped under "Evaluations before and after launch" (support-copilot scene, evaluation set, release threshold, offline/online, scoreboard vs model accuracy; cites Marily Nika / Lenny's Newsletter). Optional later: longer worked rubric examples, tool-change regressions, and cost/latency specimen tables.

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
- **Ticket to live site (streamline).** Shipped end to end across `Portfolio` and `portfolio-infra` in `helm-git-cicd` (Vitest + Playwright CI on PR #1, private GHCR SHA publish on PR #2, auto-deploy `learn-dev` via Helm + WIF on PR #3, manual `learn-prod` release + live `helm rollback` on PR #4). Branded custom DNS + TLS stays parked on `cdn-edge`.
- **Environments + promote (dev URL → prod URL).** Soft wall vs hard wall taught in `platform-cloud`; live soft-wall promote shipped in `helm-git-cicd` (same immutable SHA `7f7cb7c` across `learn-dev` and `learn-prod`, isolated `portfolio_dev` vs `neondb` DBs, GSM + ESO `SecretSynced`, separate GKE HTTP Load Balancers). Still parked on `cdn-edge`: branded DNS (`dev.anadi.space` vs `anadi.space`) and TLS; optional Argo CD GitOps sync stays deferred.
- **Kubernetes and VPC (`engineering/kubernetes-networking`).** Shipped classroom: kind/k3s vs GKE/on-prem bridge; path once (prose + ASCII); one-VM failure + restart-policy limit; Deployment desired replicas; IP (public/private, Pod vs Service); full Ingress vs ingress controller vs load balancer beat; VPC private neighborhood; manifests/namespaces/Secret mounts; **Practice on kind** lab (`deploy/kind/`: cluster-config, Deployment/Service/Ingress, delete-Pod + image roll, port-forward + Ingress). **Deeper lab** in same lesson: etcd-as-store (pointer), ConfigMap vs Secret (`configmap-classroom.yaml` + real kubectl describe/get), Base64 ≠ encryption, `kubectl auth can-i` RBAC habit, HPA/PVC pointers only. GSM/ESO path taught in **platform-cloud** (gcloud + narrative; full ESO YAML + portfolio-infra still to harden). GKE public URL + CD still depend on infra repo. Keep slug. DNS/CDN stays `cdn-edge`.
- **platform-cloud (`engineering/platform-cloud`).** Shipped classroom spine: account/bill → CIDR + VPC/subnet/firewall create options → VM → GKE create-to-Ready → secrets → hostnames/LB → scale → beginner Terraform teach (HCL, file flow, state/plan/apply, ADC vs SA, principal/role/binding + runner SA) + IaC lab (import, empty plan, runner SA, TF subnet, laptop impersonation, **Stage 8**: GCS remote state, `modules/` + `envs/platform`, GitHub Actions plan/apply via WIF as `portfolio-tf-runner`; **Stage 9**: `portfolio_gke` via [PR #1](https://github.com/anadi2311/portfolio-infra/pull/1) (`enable_gke=false` + runner IAM) then [PR #2](https://github.com/anadi2311/portfolio-infra/pull/2) (`enable_gke=true`); manual apply each time; gcloud/kubectl proof on live `portfolio-lab`). Specimen: **[portfolio-infra](https://github.com/anadi2311/portfolio-infra)** (own git repo; `charts/portfolio-web` values-dev/prod stubs; argocd placeholder). Classroom = **soft wall**: one GCP project, one VPC owned by `envs/platform`; app-install promote story in `helm-git-cicd`; hard wall (second project) taught only. Still to harden: ESO YAML specimen; optional second GCP project when credits allow. **GKE-as-code path live:** PR #1 (module + IAM) + apply; PR #2 (`enable_gke=true`) + apply created `portfolio-lab`; [PR #3](https://github.com/anadi2311/portfolio-infra/pull/3) slept it (`enable_gke=false` + apply destroy). Classroom Stage 9 documents create; helm-git-cicd points at sleep/wake.
- **CDN, DNS, and the edge (`engineering/cdn-edge`).** Shipped classroom + live-verified Stages 1–6 at `content/lessons/engineering/cdn-edge.mdx` (with React SVG diagrams and quiz): DNS A/AAAA/CNAME/NS/MX/TXT/CAA/apex (`anadi.space`, `www`, `dev.anadi.space`), Hostinger-to-Cloudflare NS delegation, `www` 301 redirect rule, two-connection Full (Strict) TLS + Cloudflare Origin CA cert on GKE Ingress (`80, 443`), live `cf-cache-status` (`HIT` / `REVALIDATED` / `DYNAMIC`) audit, Free-tier WAF rate-limiting rule on `/api/auth/` (`429` proof), origin portability (GKE↔PaaS + Vercel QA previews), and Pages/Workers limits for Next `standalone`. Final step: Stage 7 (sleep GKE or swap DNS to PaaS).
- **Tests to define when expanding CI (`helm-git-cicd`).** Shipped in PR #1: Vitest unit (`reading-time`), API integration (`highlights`, `reactions` against in-memory PGlite), and Playwright Chromium E2E (`lesson-clap`) running on every PR in `.github/workflows/ci.yml`. Acceptance stays the PM’s ticket check on `learn-dev`. Not owned by `engineering/frontend`.
- **Edge routing (Kubernetes / platform, not APIs as the home).** Taught in `engineering/kubernetes-networking` (Ingress vs Traefik vs Istio table) and shipped live on GKE in `helm-git-cicd` + `portfolio-infra`.
- **Ports.** Taught with routing in `engineering/kubernetes-networking` and wired on live GKE Ingress in `helm-git-cicd` (`80 -> 3000`) + `cdn-edge` (`443` TLS).
- **Deploy on Cloudflare (and own a domain).** Shipped end to end in `engineering/cdn-edge` (Hostinger → Cloudflare DNS, `anadi.space` + `dev.anadi.space` + `www` 301, Full Strict TLS with Origin CA cert on GKE, live cache boundary audit, WAF rate rule `429` proof, and GKE↔PaaS portability; Vercel preview stays optional cheap PR QA URL).
- **Secrets into the pod (Launchpad-shaped).** Shipped end to end in `helm-git-cicd` + `portfolio-infra`: GSM slots (`portfolio-dev-*`, `portfolio-prod-*`, `portfolio-ghcr-pull-secret`) → External Secrets Operator v2.15 (`external-secrets.io/v1`, GKE Workload Identity via `portfolio-eso-reader`) → `ClusterSecretStore` + per-namespace `ExternalSecret` → K8s `Secret` (`portfolio-web-env` + `ghcr-pull-secret`) → Pod `envFrom` / `imagePullSecrets`. Optional Argo CD sync stays deferred. Data lesson forbids teaching `.env.local` as the production path.
- **Analytics / Airflow secrets on deploy (same pattern, different env names).** Teach in the deploy classroom (`platform-cloud` + `helm-git-cicd` / kind→GKE), not as a new `data-and-databases` draft this week. Lab vs prod map already taught in chat for `portfolio-data` Airflow+dbt:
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
- **Helm, Git, and CI/CD (lesson 13).** Shipped end to end at `engineering/helm-git-cicd`: Vitest + Playwright tests + green PR #1 CI, private GHCR immutable SHA publish (PR #2) with ESO `ghcr-pull-secret`, full Helm chart (`portfolio-infra/charts/portfolio-web/`) with GKE Ingress/NEG fixes, live ESO v2.15 + Workload Identity, auto-deploy `learn-dev` via WIF `portfolio-gke-deployer` + read-only SSH deploy key (PR #3) with live human PM acceptance, manual `workflow_dispatch` `learn-prod` promotion (PR #4) + live 3-revision `helm rollback`, and clean two-step GKE sleep (uninstall Helm Load Balancers + `enable_gke = false` PR #5). Optional Argo CD GitOps and branded domain/TLS (`cdn-edge`) stay deferred. Keep slug.
- **Monitoring and observability (lesson 15).** Shipped end to end at `engineering/observability` with 3 notebook SVG diagrams, 6-panel Grafana Cloud dashboard JSON (`portfolio-infra/grafana/anadi-space-production-health.json`), Four Golden Signals + 4-layer outside-in triage playbook (6 common failure patterns), live GKE `learn-prod` + GSM/ESO Grafana Cloud Loki & Prometheus proof (`remote-write.ts` histogram `_bucket` fix), Synthetics uptime check (`100%`) + Alert rule, live Sentry free Developer plan proof (`SENTRY_DSN` via ESO), and embedded Grafana + Sentry screenshots. Self-hosted Alloy/Alertmanager stays deferred for multi-service scale.
- **Deep Git craft (later).** Interactive rebase, bisect, reflog, submodule pain. Not required to review a PR; spin a short slug when eng reviews keep dying on history fights. Not owned by `helm-git-cicd` beyond the "enough Git" section.
- **Login and lesson highlights.** Shipped: magic link / Google OAuth / password, highlight select-to-save + modal, `/account/highlights`, comments with owner/admin delete. Reading stays free. Finish rate has Postgres `lesson_start` / `lesson_finish` (correct Check only); quiz attempt / fail-rate events still deferred (see Quiz / Check attempts above). Author analytics CDC → ClickHouse path taught in `data-and-databases` (`portfolio-data` Compose). Ops charts: `engineering/observability`.
