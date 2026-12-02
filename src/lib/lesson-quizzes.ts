export type QuizOption = {
  id: string;
  label: string;
};

export type LessonQuiz = {
  lessonHeading: string;
  question: string;
  options: QuizOption[];
  correctOptionId: string;
  successMessage: string;
  nextLessonHref: string;
  nextLessonLabel: string;
  readAgainHref: string;
  readAgainHint: string;
};

export const LESSON_QUIZZES: Record<string, LessonQuiz> = {
  "product/how-pm-begins": {
    lessonHeading: "Lesson 1 · How product management begins?",
    question: "What is the job of a product manager?",
    options: [
      {
        id: "job",
        label: "Doing whatever it takes to make a product successful",
      },
      {
        id: "prd",
        label: "Writing PRDs and grooming the backlog",
      },
      {
        id: "features",
        label: "Shipping the most features each sprint",
      },
      {
        id: "standups",
        label: "Running standups and sprint ceremonies",
      },
    ],
    correctOptionId: "job",
    successMessage: "Great. You are ready for Lesson 2.",
    nextLessonHref: "/learn/product/business-objective",
    nextLessonLabel: "Lesson 2 · The business objective",
    readAgainHref: "/learn/product/how-pm-begins#lesson-top",
    readAgainHint:
      "Re-read the opening of this lesson. The job is named in the first paragraphs, before “How PM work starts.”",
  },
  "product/business-objective": {
    lessonHeading: "Lesson 2 · The business objective",
    question:
      "What belongs in a one-page business case before you invent a feature list?",
    options: [
      {
        id: "case",
        label:
          "Diagnosis, beachhead, job, bet, metric, guardrails, and what you will learn in ~90 days",
      },
      {
        id: "stack",
        label: "The stack, login plan, and price, because those unlock the objective",
      },
      {
        id: "roadmap",
        label: "A twelve-quarter roadmap of features",
      },
      {
        id: "okr-only",
        label: "OKRs alone, with no diagnosis or beachhead",
      },
    ],
    correctOptionId: "case",
    successMessage: "Great. You are ready for Lesson 3.",
    nextLessonHref: "/learn/product/product-strategy",
    nextLessonLabel: "Lesson 3 · Product strategy",
    readAgainHref: "/learn/product/business-objective#lesson-top",
    readAgainHint:
      "Re-read the one-page case shape. Objective links diagnosis to beachhead and a metric.",
  },
  "product/product-strategy": {
    lessonHeading: "Lesson 3 · Product strategy",
    question: "What makes a product strategy real?",
    options: [
      {
        id: "refuse",
        label:
          "Clear choices of where to play, how to win, and what you will refuse for now",
      },
      {
        id: "vision",
        label: "A vision poster with no refusals",
      },
      {
        id: "features",
        label: "A prioritized feature backlog called strategy",
      },
      {
        id: "compete",
        label: "Matching every competitor feature",
      },
    ],
    correctOptionId: "refuse",
    successMessage: "Great. You are ready for Lesson 4.",
    nextLessonHref: "/learn/product/experiments",
    nextLessonLabel: "Lesson 4 · Experiments",
    readAgainHref: "/learn/product/product-strategy#lesson-top",
    readAgainHint:
      "Re-read play / win / refuse. Strategy is the no list doing work.",
  },
  "product/experiments": {
    lessonHeading: "Lesson 4 · Experiments",
    question: "What must an experiment card include before you spend eng time?",
    options: [
      {
        id: "card",
        label:
          "A falsifiable belief, an eligible sample and denominator, baseline and guardrail thresholds, and the cheapest test that can kill it",
      },
      {
        id: "build",
        label: "A full build plan so the experiment feels real",
      },
      {
        id: "ab",
        label: "An A/B test even when traffic is too thin to read",
      },
      {
        id: "hope",
        label: "Optimism and a launch date",
      },
    ],
    correctOptionId: "card",
    successMessage: "Great. You are ready for Lesson 5.",
    nextLessonHref: "/learn/product/mvp-weekly-scope",
    nextLessonLabel: "Lesson 5 · From MVP to weekly scope",
    readAgainHref: "/learn/product/experiments#lesson-top",
    readAgainHint:
      "Re-read “Write the counting rule.” Define who is eligible, what counts, the denominator, baseline, threshold, and guardrail.",
  },
  "product/mvp-weekly-scope": {
    lessonHeading: "Lesson 5 · From MVP to weekly scope",
    question: "What belongs in Now after a hypothesis passes?",
    options: [
      {
        id: "slice",
        label:
          "A thin vertical slice that can move the scoreboard this week, not the whole dream roadmap",
      },
      {
        id: "v1",
        label: "Everything on the wish list, labeled MVP",
      },
      {
        id: "later",
        label: "Login, Stripe, and certificates before demand clears them",
      },
      {
        id: "tickets",
        label: "A ticket dump with no outcome or done rule",
      },
    ],
    correctOptionId: "slice",
    successMessage: "Great. You are ready for Lesson 6.",
    nextLessonHref: "/learn/product/product-leadership",
    nextLessonLabel: "Lesson 6 · Product leadership",
    readAgainHref: "/learn/product/mvp-weekly-scope#lesson-top",
    readAgainHint:
      "Re-read Now / Next / Later and the one-page slice. MVP is learning scope, not a rough v1.",
  },
  "product/product-leadership": {
    lessonHeading: "Lesson 6 · Product leadership and stakeholders",
    question: "What does an empowered product team need from its leader?",
    options: [
      {
        id: "intent",
        label:
          "Clear intent: outcome, constraints, appetite, and scoreboard, then trust on the how",
      },
      {
        id: "tickets",
        label: "A prioritized ticket list and daily direction on every solution",
      },
      {
        id: "freedom",
        label: "Full freedom with no vision, beachhead, or refusals",
      },
      {
        id: "meetings",
        label: "More status meetings so everyone stays aligned",
      },
    ],
    correctOptionId: "intent",
    successMessage: "Great. You are ready for Lesson 7.",
    nextLessonHref: "/learn/product/product-led-growth",
    nextLessonLabel: "Lesson 7 · Product-led growth",
    readAgainHref: "/learn/product/product-leadership#lesson-top",
    readAgainHint:
      "Re-read “Empowered team: turn the ship.” Clarity and competence come before control; leader-leader, not a ticket bottleneck.",
  },
  "product/product-led-growth": {
    lessonHeading: "Lesson 7 · Product-led growth vs sales-led",
    question: "What should you measure first in a product-led motion?",
    options: [
      {
        id: "activation",
        label:
          "Activation: the beachhead reaches the promised value in the product",
      },
      {
        id: "signups",
        label: "Signup count and homepage traffic",
      },
      {
        id: "pipeline",
        label: "SDR pipeline and win rate",
      },
      {
        id: "paywall",
        label: "How fast you can put a paywall in front of free users",
      },
    ],
    correctOptionId: "activation",
    successMessage: "Great. You are ready for Lesson 8.",
    nextLessonHref: "/learn/product/product-analytics-gtm",
    nextLessonLabel: "Lesson 8 · Product analytics and GTM",
    readAgainHref: "/learn/product/product-led-growth#lesson-top",
    readAgainHint:
      "Re-read “Activation is the first metric.” Signup is not success; define the first value behavior.",
  },
  "product/product-analytics-gtm": {
    lessonHeading: "Lesson 8 · Product analytics and go-to-market",
    question:
      "A new onboarding flow launches in February. How should you check whether four-week retention improved?",
    options: [
      {
        id: "cohort",
        label:
          "Compare January and February activation cohorts after each group has had the same four weeks to return",
      },
      {
        id: "blended",
        label:
          "Average every old and new customer together so the sample is as large as possible",
      },
      {
        id: "early",
        label:
          "Read February retention after one week because the dashboard already has data",
      },
      {
        id: "signups",
        label: "Use signup growth because more acquired users imply retention",
      },
    ],
    correctOptionId: "cohort",
    successMessage: "Great. You are ready for Lesson 9.",
    nextLessonHref: "/learn/product/pricing-business-case",
    nextLessonLabel: "Lesson 9 · Pricing as a business case",
    readAgainHref: "/learn/product/product-analytics-gtm#lesson-top",
    readAgainHint:
      "Re-read “Read customers who started together.” Compare cohorts after equal opportunities to return.",
  },
  "product/pricing-business-case": {
    lessonHeading: "Lesson 9 · Pricing as a business case",
    question:
      "A customer contributes $24 per month after variable costs, and CAC is $120. What is CAC payback?",
    options: [
      {
        id: "five",
        label: "5 months, calculated as $120 divided by $24",
      },
      {
        id: "point-two",
        label: "0.2 months, calculated as $24 divided by $120",
      },
      {
        id: "revenue",
        label:
          "4 months, calculated with revenue while ignoring the cost to serve the customer",
      },
      {
        id: "ratio",
        label:
          "It is the same as LTV:CAC, so the answer is a ratio rather than time",
      },
    ],
    correctOptionId: "five",
    successMessage: "Great. You are ready for Lesson 10.",
    nextLessonHref: "/learn/product/product-sense-and-ai",
    nextLessonLabel: "Lesson 10 · Product sense, taste, and AI",
    readAgainHref: "/learn/product/pricing-business-case#lesson-top",
    readAgainHint:
      "Re-read “When acquisition starts.” Payback is acquisition cost divided by contribution per period.",
  },
  "product/product-sense-and-ai": {
    lessonHeading: "Lesson 10 · Product sense, taste, and AI",
    question:
      "When AI drafts options and a rationale for a product decision, what is the PM's job?",
    options: [
      {
        id: "approve",
        label: "Approve the model's recommendation so the team can move faster",
      },
      {
        id: "own",
        label:
          "Form a view, improve on the draft, and own the decision with evidence the model did not invent",
      },
      {
        id: "prompt",
        label: "Prompt first, then decide whatever the model returns",
      },
      {
        id: "skip",
        label: "Skip users and trust fluent summaries as the scoreboard",
      },
    ],
    correctOptionId: "own",
    successMessage: "Great. You are ready for Lesson 11.",
    nextLessonHref: "/learn/product/design-vision-branding",
    nextLessonLabel: "Lesson 11 · Vision, brand, and Figma",
    readAgainHref: "/learn/product/product-sense-and-ai#lesson-top",
    readAgainHint:
      "Re-read “Do not rubber-stamp the model” and the scoreboard table for AI bets.",
  },
  "product/design-vision-branding": {
    lessonHeading: "Lesson 11 · Vision, brand, and Figma",
    question:
      "You need a designer (or an AI model) to execute a product UI. What should you hand them first?",
    options: [
      {
        id: "hex",
        label: "A hex code and 'make it modern'",
      },
      {
        id: "brief",
        label:
          "A one-page brief (beachhead, job, feeling, refusals, constraints, scoreboard), then tokens and Figma nouns",
      },
      {
        id: "vibe",
        label: "Only a vibe prompt: 'make it Notion-like'",
      },
      {
        id: "pixels",
        label: "Pixel notes on every padding before the structure exists",
      },
    ],
    correctOptionId: "brief",
    successMessage: "Great. Continue to the specimen workbook.",
    nextLessonHref: "/learn/product/specimen-workbook",
    nextLessonLabel: "Specimen workbook · this site",
    readAgainHref: "/learn/product/design-vision-branding#lesson-top",
    readAgainHint:
      "Re-read “The job is the brief, not the hex” and the brand stack diagram.",
  },
  "engineering/engineering-with-ai": {
    lessonHeading: "Eng 1 · Engineering with AI",
    question:
      "What separates agentic engineering from vibe coding when shipping production software?",
    options: [
      {
        id: "agentic",
        label:
          "Specs, diff review, and verification checks the agent can run; you still own correctness and security",
      },
      {
        id: "vibe",
        label: "Prompt loosely, skip the diff, and merge when it looks done",
      },
      {
        id: "syntax",
        label: "Typing every line by hand so AI never touches the repo",
      },
      {
        id: "tools",
        label: "Installing every AI coding tool without changing how you review",
      },
    ],
    correctOptionId: "agentic",
    successMessage: "Great. Next is data structures and algorithms.",
    nextLessonHref: "/learn/engineering/cs-fundamentals",
    nextLessonLabel: "Eng 2 · Data structures and algorithms",
    readAgainHref: "/learn/engineering/engineering-with-ai#lesson-top",
    readAgainHint:
      "Re-read “Vibe coding vs agentic engineering” and the verification playbook.",
  },
  "engineering/cs-fundamentals": {
    lessonHeading: "Eng 2 · Data structures and algorithms",
    question:
      "A PM hears that a feature is 'too slow.' What should they pin down first?",
    options: [
      {
        id: "n",
        label:
          "What n / load is, which outcome moves (conversion, trust, cost), a latency bar (prefer p95), and eng appetite",
      },
      {
        id: "hash",
        label: "Which hash map implementation language to require",
      },
      {
        id: "faster",
        label: "Only 'make it faster' with no metric or scale",
      },
      {
        id: "leetcode",
        label: "A mandate to solve 200 LeetCode problems before shipping",
      },
    ],
    correctOptionId: "n",
    successMessage: "Great. Next is system design (replication, caches, queues at product scale).",
    nextLessonHref: "/learn/engineering/system-design",
    nextLessonLabel: "Eng 3 · System design",
    readAgainHref: "/learn/engineering/cs-fundamentals#lesson-top",
    readAgainHint:
      "Re-read how complexity lands on the scoreboard, the pattern table, and the briefing script.",
  },
  "engineering/system-design": {
    lessonHeading: "Eng 3 · System design",
    question:
      "In a design review, which brief lets eng choose between a cache, a replica, and a queue?",
    options: [
      {
        id: "load",
        label:
          "Load parameters, p95, freshness, degrade behavior, architecture style, SLO, and appetite",
      },
      {
        id: "brand",
        label: "A preferred vendor for each box on the whiteboard",
      },
      {
        id: "scale",
        label: "'Build it to scale' with no numbers attached",
      },
      {
        id: "later",
        label: "Skip failure behaviour and decide it during the incident",
      },
    ],
    correctOptionId: "load",
    successMessage: "Great. Next is the stack for the app.",
    nextLessonHref: "/learn/engineering/why-this-stack",
    nextLessonLabel: "Eng 4 · The stack for the app",
    readAgainHref: "/learn/engineering/system-design#lesson-top",
    readAgainHint:
      "Re-read load parameters, architecture styles, SLOs, and the design-review script.",
  },
  "engineering/why-this-stack": {
    lessonHeading: "Eng 4 · The stack for the app",
    question:
      "A PM hears eng debate Rails vs Go vs Next for a new product. What should decide the stack?",
    options: [
      {
        id: "jobs",
        label:
          "The user job, team size, what must be correct vs what must ship, and what the team can maintain",
      },
      {
        id: "hackernews",
        label: "Whatever language ranked highest on Hacker News this month",
      },
      {
        id: "mern",
        label: "Always MERN, including Mongo, because it is a complete acronym",
      },
      {
        id: "rust",
        label: "Rust for every MVP so the resume looks strong",
      },
    ],
    correctOptionId: "jobs",
    successMessage: "Great. Next is frontend.",
    nextLessonHref: "/learn/engineering/frontend",
    nextLessonLabel: "Eng 5 · Frontend",
    readAgainHref: "/learn/engineering/why-this-stack#lesson-top",
    readAgainHint:
      "Re-read how to choose, the stack families, and the specimen for this Learn site.",
  },
  "engineering/frontend": {
    lessonHeading: "Eng 5 · Frontend",
    question:
      "How does this portfolio Next.js app get HTML to visitors in production?",
    options: [
      {
        id: "standalone",
        label:
          "A Node process from output: \"standalone\" serves pages and /api; some Learn paths can be baked at build, but this is not a static-only export",
      },
      {
        id: "export",
        label:
          "output: \"export\" uploads only HTML/JS/CSS to a CDN; no server code of ours runs at visit time",
      },
      {
        id: "browser-only",
        label:
          "The browser invents the HTML with no download; Node is never involved",
      },
      {
        id: "webgl-only",
        label:
          "Three.js on the home page means every Learn lesson must be client-rendered only",
      },
    ],
    correctOptionId: "standalone",
    successMessage: "Great. Next is APIs.",
    nextLessonHref: "/learn/engineering/apis",
    nextLessonLabel: "Eng 6 · APIs",
    readAgainHref: "/learn/engineering/frontend#lesson-top",
    readAgainHint:
      "Re-read what happens when you open a URL, what Node.js is, and how this site is rendered (standalone vs export).",
  },
  "engineering/apis": {
    lessonHeading: "Eng 6 · APIs",
    question: "On this site, where does POST /api/comments run?",
    options: [
      {
        id: "route-ts",
        label:
          "In src/app/api/comments/route.ts inside the same Next.js Node process that serves the Learn pages",
      },
      {
        id: "browser-js",
        label:
          "Only in the visitor's browser JavaScript, so no server file is involved",
      },
      {
        id: "cdn-file",
        label: "As a static JSON file on a CDN with no Node process",
      },
      {
        id: "postgres-only",
        label:
          "Inside Postgres itself; Next.js never sees the HTTP request",
      },
    ],
    correctOptionId: "route-ts",
    successMessage: "Great. Next is auth and identity.",
    nextLessonHref: "/learn/engineering/auth-identity",
    nextLessonLabel: "Eng 7 · Auth and identity",
    readAgainHref: "/learn/engineering/apis#lesson-top",
    readAgainHint:
      "Re-read where the API lives on this site (route.ts = URL), the Nest extract section (when to split), and the reactions specimen.",
  },
  "engineering/auth-identity": {
    lessonHeading: "Eng 7 · Auth and identity",
    question:
      "A reader selects lesson text to save a highlight while logged out. What should the product do?",
    options: [
      {
        id: "modal",
        label:
          "Show a non-trapping modal: sign in to keep the highlight, or dismiss and keep reading free. Never paywall the lesson body",
      },
      {
        id: "block",
        label: "Hide the lesson until they create an account",
      },
      {
        id: "cookie",
        label: "Save it under ap_vid and call that a full account",
      },
      {
        id: "tls",
        label: "Rely on HTTPS alone; no AuthN needed for cross-device notes",
      },
    ],
    correctOptionId: "modal",
    successMessage: "Great. Next is data, databases, and pipelines.",
    nextLessonHref: "/learn/engineering/data-and-databases",
    nextLessonLabel: "Eng 8 · Data, databases, and pipelines",
    readAgainHref: "/learn/engineering/auth-identity#lesson-top",
    readAgainHint:
      "Re-read TLS vs AuthN/AuthZ, the three login methods, Network tab, and the highlight specimen.",
  },
  "engineering/data-and-databases": {
    lessonHeading: "Eng 8 · Data, databases, and pipelines",
    question:
      "Jordan claps a lesson. You want a Superset chart of finishes by lesson without slowing login. Where does the clap write, and how do analytics get the fact?",
    options: [
      {
        id: "pg-cdc",
        label:
          "Write only to Postgres on the click; CDC (WAL → Debezium → Kafka → ClickHouse) copies the row for charts that may lag",
      },
      {
        id: "dual-kafka",
        label:
          "Insert into Postgres and produce to Kafka in the same API handler so the chart is never late",
      },
      {
        id: "redis-only",
        label: "Store the clap only in Redis so Superset can read it in real time",
      },
      {
        id: "spark-click",
        label: "Call Spark inside POST …/reactions before returning 201",
      },
    ],
    correctOptionId: "pg-cdc",
    successMessage: "Great. Next: who presses dbt run, and how Superset charts the mart.",
    nextLessonHref: "/learn/engineering/data-orchestration-and-bi",
    nextLessonLabel: "Eng 9 · Orchestration and BI",
    readAgainHref: "/learn/engineering/data-and-databases#lesson-top",
    readAgainHint:
      "Re-read the three stores, the CDC specimen (Neon → Kafka → ClickHouse → dbt marts), and why the clap path must not double-write.",
  },
  "engineering/data-orchestration-and-bi": {
    lessonHeading: "Eng 9 · Orchestration and BI",
    question:
      "Finish rate lives in marts.fct_lesson_engagement. You want an author dashboard. Which is the right pairing?",
    options: [
      {
        id: "superset-mart",
        label:
          "Chart the dbt mart in Superset (or Looker/Hex); keep the metric definition in git instead of a one-off SQL Lab calc on raw.*",
      },
      {
        id: "grafana-raw",
        label: "Point Grafana at raw.lesson_starts for the product finish-rate slide",
      },
      {
        id: "actions-localhost",
        label:
          "Schedule hourly dbt on GitHub Actions against Docker Desktop ClickHouse at localhost:8123",
      },
      {
        id: "pie-raw",
        label: "Build a pie chart in Superset that recomputes finishes/starts from raw every 30 seconds",
      },
    ],
    correctOptionId: "superset-mart",
    successMessage: "Great. Next: package this app with Docker.",
    nextLessonHref: "/learn/engineering/docker",
    nextLessonLabel: "Eng 10 · Docker and containers",
    readAgainHref: "/learn/engineering/data-orchestration-and-bi#lesson-top",
    readAgainHint:
      "Re-read runners (Airflow vs Actions), then Superset vs Grafana, chart marts not raw, and grain/fact/dim.",
  },
  "engineering/docker": {
    lessonHeading: "Eng 10 · Docker and containers",
    question:
      "You package this Next app in Docker so prod matches the build. Where should DATABASE_URL live, and why?",
    options: [
      {
        id: "runtime-env",
        label:
          "Inject it at container run time (--env-file / orchestrator env); never COPY .env into image layers",
      },
      {
        id: "copy-env",
        label:
          "COPY .env into the Dockerfile so every environment gets the same Neon password baked in",
      },
      {
        id: "browser-env",
        label: "Put DATABASE_URL in next.config so the browser can open Neon directly",
      },
      {
        id: "compose-only",
        label:
          "Skip building an image; Compose alone is the production deploy path for GKE",
      },
    ],
    correctOptionId: "runtime-env",
    successMessage: "Great. Next: run that image on Kubernetes (kind/k3s, then GKE).",
    nextLessonHref: "/learn/engineering/kubernetes-networking",
    nextLessonLabel: "Eng 11 · Kubernetes and VPC networking",
    readAgainHref: "/learn/engineering/docker#lesson-top",
    readAgainHint:
      "Re-read image vs container, the Dockerfile stages, and why secrets stay out of the image.",
  },
  "engineering/kubernetes-networking": {
    lessonHeading: "Eng 11 · Kubernetes and VPC networking",
    question:
      "Maya’s Portfolio Docker image is fine, but a single VM docker run keeps dying overnight. What should she put on the cluster, and what does it watch?",
    options: [
      {
        id: "deploy-replicas",
        label:
          "A Deployment that names the image tag and replica count; the control plane keeps that many Pods running across nodes",
      },
      {
        id: "restart-only",
        label:
          "Only Docker restart=always on one VM; Kubernetes is optional once the container restarts on that host",
      },
      {
        id: "istio-first",
        label:
          "Install Istio first so a single Learn website gets a service mesh before any Deployment",
      },
      {
        id: "bake-env",
        label:
          "COPY .env into the image so Pods on GKE do not need Secret mounts",
      },
    ],
    correctOptionId: "deploy-replicas",
    successMessage: "Great. Next: set up cloud accounts, Terraform, and Secret Manager.",
    nextLessonHref: "/learn/engineering/platform-cloud",
    nextLessonLabel: "Eng 12 · Cloud accounts, Terraform, and secrets",
    readAgainHref: "/learn/engineering/kubernetes-networking#lesson-top",
    readAgainHint:
      "Re-read Practice on kind, Ingress vs controller vs load balancer, and etcd/ConfigMap/Secret/RBAC in the deeper lab.",
  },
  "engineering/platform-cloud": {
    lessonHeading: "Eng 12 · Cloud accounts, Terraform, and secrets",
    question:
      "Maya’s Portfolio image runs on kind. What should she put in Google Secret Manager versus git, and what does Terraform declare?",
    options: [
      {
        id: "gsm-slots",
        label:
          "Secret values in Secret Manager; Terraform declares slots and IAM; image promote stays on the CI/CD path",
      },
      {
        id: "git-env",
        label:
          "Commit .env.local with Neon URLs so every engineer shares prod secrets from git",
      },
      {
        id: "tf-image",
        label:
          "Terraform apply is how each git SHA of the Next app reaches readers; Secret Manager is optional",
      },
      {
        id: "configmap",
        label:
          "Put DATABASE_URL in a ConfigMap so kubectl describe can print it in every environment",
      },
    ],
    correctOptionId: "gsm-slots",
    successMessage: "Great. Next: Helm, Git, and soft-wall promote.",
    nextLessonHref: "/learn/engineering/helm-git-cicd",
    nextLessonLabel: "Eng 13 · Helm, Git, and CI/CD",
    readAgainHref: "/learn/engineering/platform-cloud#lesson-top",
    readAgainHint:
      "Re-read the Terraform beginner section (HCL, file flow, state/plan/apply, import) and the infrastructure-as-code practice lab (stages 1–5) until plan shows no changes.",
  },
  "engineering/helm-git-cicd": {
    lessonHeading: "Eng 13 · Helm, Git, and CI/CD",
    question:
      "A PR turns the GitHub Actions check green (lint + TypeScript). What has the team proved, and what should the PM still do?",
    options: [
      {
        id: "lint-accept",
        label:
          "Proved lint and types pass on that branch; PM (or designee) still verifies acceptance on a preview or practice URL before calling the ticket done",
      },
      {
        id: "done",
        label: "Green CI means the ticket is done; skip opening any URL",
      },
      {
        id: "etl",
        label: "Green CI means the nightly highlights warehouse job succeeded",
      },
      {
        id: "helm",
        label: "Green CI means Helm upgraded production on GKE automatically",
      },
    ],
    correctOptionId: "lint-accept",
    successMessage: "Great. Soft-wall promote still needs a human URL check after green CI.",
    nextLessonHref: "/learn/engineering/cdn-edge",
    nextLessonLabel: "Eng 14 · CDN, DNS, and the edge",
    readAgainHref: "/learn/engineering/helm-git-cicd#lesson-top",
    readAgainHint:
      "Re-read CI vs CD, soft-wall promotion (same image SHA), values-dev.yaml vs values-prod.yaml, and how ci.yml, publish-image.yml, and deploy-prod.yml split verification from release.",
  },
  "engineering/cdn-edge": {
    lessonHeading: "Eng 14 · CDN, DNS, and the edge",
    question:
      "You put Cloudflare in front of anadi.space on GKE. Which setup protects private highlights while speeding up public lesson pages?",
    options: [
      {
        id: "boundary",
        label:
          "Use Full (Strict) TLS, cache static assets and public GET counts at the edge, and keep private or cookie-scoped API routes on private, no-store",
      },
      {
        id: "cache-all",
        label:
          "Enable a wildcard Cache Everything rule across anadi.space/* so /api/highlights returns from Cloudflare too",
      },
      {
        id: "pages-dropin",
        label:
          "Upload the Next.js standalone server directly to Cloudflare Pages so no Node process or GKE origin is needed",
      },
      {
        id: "flexible",
        label:
          "Use Flexible TLS so Cloudflare sends plain HTTP to the origin while forcing HTTPS redirects inside the cluster",
      },
    ],
    correctOptionId: "boundary",
    successMessage: "Great. Next is monitoring and observability.",
    nextLessonHref: "/learn/engineering/observability",
    nextLessonLabel: "Eng 15 · Monitoring and observability",
    readAgainHref: "/learn/engineering/cdn-edge#lesson-top",
    readAgainHint:
      "Re-read TLS modes (Flexible vs Full Strict), the shared edge cache boundary, and why this standalone Next.js app stays on a Node origin.",
  },
  "engineering/observability": {
    lessonHeading: "Eng 15 · Monitoring and observability",
    question:
      "Support pastes an X-Request-Id from a failed clap. Which store do they open first, and what is Prometheus for instead?",
    options: [
      {
        id: "loki-prom",
        label:
          "Search logs (Loki) for that request id; use Prometheus for rates and p95 over time, not one-id lookup",
      },
      {
        id: "prom-id",
        label: "Query Prometheus by request id; Loki is only for product finish rate",
      },
      {
        id: "pg-ops",
        label: "Read api_request_log in Postgres; skip Grafana entirely",
      },
      {
        id: "sentry-only",
        label: "Open Sentry for every slow request even when there was no exception",
      },
    ],
    correctOptionId: "loki-prom",
    successMessage: "Great. Next is the bonus lesson on moving off GKE to Vercel.",
    nextLessonHref: "/learn/engineering/move-to-vercel",
    nextLessonLabel: "Bonus · Moving off GKE to Vercel",
    readAgainHref: "/learn/engineering/observability#lesson-top",
    readAgainHint:
      "Re-read the four signal stores, how logApiRequest + recordHttpMetric wire clap, and Loki push vs Prom remote write.",
  },
  "engineering/move-to-vercel": {
    lessonHeading: "Bonus · Moving off GKE to Vercel",
    question:
      "This site moved off an idle GKE cluster to stop paying for quiet hours. Which statement matches the lesson?",
    options: [
      {
        id: "relative",
        label:
          "Hobby PaaS can be free for a quiet personal site; larger companies often pick cloud or bare metal because a managed platform gets expensive with seats, traffic, and features, and the safe cutover deploys Vercel before switching DNS and deleting GKE",
      },
      {
        id: "delete-first",
        label:
          "Turn GKE off in Terraform first to stop the bill, then set up Vercel and switch DNS",
      },
      {
        id: "always-vercel",
        label:
          "Every product should move to Vercel Hobby once traffic is low, including commercial apps that need private networks",
      },
      {
        id: "skip-helm",
        label:
          "Skip helm uninstall, because deleting the cluster also deletes the load balancers its Ingress created",
      },
    ],
    correctOptionId: "relative",
    successMessage: "Great. Cost is relative, and the cutover still leaves a way back after every step.",
    nextLessonHref: "/learn",
    nextLessonLabel: "Learn hub",
    readAgainHref: "/learn/engineering/move-to-vercel#lesson-top",
    readAgainHint:
      "Re-read the cost spectrum table, the cutover order, why the cloud turns gray, and why Helm uninstall comes before the Terraform change.",
  },
};

export function getLessonQuiz(slug: string): LessonQuiz | undefined {
  return LESSON_QUIZZES[slug];
}
