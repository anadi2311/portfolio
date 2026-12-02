export type Track = {
  name: string;
  price: string;
  audience: string;
  includes: readonly string[];
  href: string;
  cta: string;
};

export const TRACKS: readonly Track[] = [
  {
    name: "Product management",
    price: "Free",
    audience:
      "Engineers and anyone building PM fundamentals from the ground up.",
    includes: [
      "Product management, strategy, and leadership",
      "Business objectives, OKRs, and one-page cases",
      "Hypothesis testing, experiments, and weekly MVP scope",
      "PLG vs sales-led and product analytics",
      "Pricing, packaging, and unit economics",
      "Product sense, taste, and building with AI",
      "Vision briefs, brand systems, and Figma lingo",
    ],
    href: "/learn/product/how-pm-begins",
    cta: "Start lesson 1",
  },
  {
    name: "Product engineering",
    price: "Free",
    audience:
      "PMs who need technical depth for eng reviews, timelines, and MVPs.",
    includes: [
      "Agentic engineering with AI, specs, and evals",
      "Data structures, algorithms, system design, and stack choices",
      "Frontend rendering, APIs, and Auth / TLS / identity",
      "Databases, CDC, Kafka, ClickHouse, dbt, Airflow, and Superset",
      "Docker, Kubernetes, GCP networking, and Terraform",
      "Helm, GitHub Actions CI/CD, and External Secrets",
      "Cloudflare DNS, CDN caching, WAF, Grafana, Prometheus, Loki, and Sentry",
    ],
    href: "/learn/engineering/engineering-with-ai",
    cta: "Start tech lessons",
  },
];
