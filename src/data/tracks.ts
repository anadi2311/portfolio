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
      "Product management and leadership",
      "PLG vs sales-led and other GTM models",
      "Hypothesis testing and experiments",
      "Product analytics and go-to-market",
      "Pricing and packaging",
      "Website design, branding, and vision briefs",
      "Figma basics and front-end lingo for working with designers",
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
      "Frontend: how apps are built and shipped",
      "APIs and how services talk",
      "Auth, SSL/TLS, and identity",
      "Data, databases, and pipelines",
      "Platform engineering: deploy on GCP",
      "Docker, Kubernetes, and VPC networking",
      "Kafka and ClickHouse for analytics pipelines",
      "Terraform, Helm, Git, and CI/CD",
      "Monitoring and observability (Grafana, Prometheus, Loki, Sentry)",
    ],
    href: "/learn/engineering/engineering-with-ai",
    cta: "Start tech lessons",
  },
];
