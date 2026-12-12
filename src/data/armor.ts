export type ArmorPartId =
  | "greaves"
  | "core"
  | "chest"
  | "gauntlets"
  | "pauldrons"
  | "visor";

export type ArmorStage = {
  id: ArmorPartId;
  code: string;
  armorLabel: string;
  discipline: string;
  shortLabel: string;
  track: "product" | "engineering";
  start: number;
  end: number;
  href: string;
  tagline: string;
};

export const ARMOR_STAGES: readonly ArmorStage[] = [
  {
    id: "greaves",
    code: "01",
    armorLabel: "Greaves",
    discipline: "Product strategy & pricing",
    shortLabel: "Product strategy",
    track: "product",
    start: 0.12,
    end: 0.23,
    href: "/learn/product/how-pm-begins",
    tagline: "Footing first: objectives, experiments, weekly MVPs, and unit economics.",
  },
  {
    id: "core",
    code: "02",
    armorLabel: "Core harness",
    discipline: "System design & data",
    shortLabel: "System design",
    track: "engineering",
    start: 0.23,
    end: 0.34,
    href: "/learn/engineering/system-design",
    tagline: "Postgres, Redis, Debezium CDC, Kafka, ClickHouse, and dbt.",
  },
  {
    id: "chest",
    code: "03",
    armorLabel: "Chestplate",
    discipline: "Auth, APIs & frontend",
    shortLabel: "Auth & APIs",
    track: "engineering",
    start: 0.34,
    end: 0.45,
    href: "/learn/engineering/auth-identity",
    tagline: "Next.js rendering, REST contracts, Auth.js sessions, and TLS identity.",
  },
  {
    id: "gauntlets",
    code: "04",
    armorLabel: "Gauntlets",
    discipline: "Docker & Kubernetes",
    shortLabel: "Docker & K8s",
    track: "engineering",
    start: 0.45,
    end: 0.56,
    href: "/learn/engineering/docker",
    tagline: "Containers, pods, probes, rollouts, and cluster networking.",
  },
  {
    id: "pauldrons",
    code: "05",
    armorLabel: "Pauldrons",
    discipline: "Cloud, Terraform & CI/CD",
    shortLabel: "Cloud & CI/CD",
    track: "engineering",
    start: 0.56,
    end: 0.67,
    href: "/learn/engineering/platform-cloud",
    tagline: "Repeatable infra, Helm charts, GitHub Actions, and zero-downtime deploys.",
  },
  {
    id: "visor",
    code: "06",
    armorLabel: "Helmet & visor",
    discipline: "CDN, WAF & observability",
    shortLabel: "Observability",
    track: "engineering",
    start: 0.67,
    end: 0.78,
    href: "/learn/engineering/observability",
    tagline: "Cloudflare edge caching, Grafana golden signals, Loki logs, and Sentry.",
  },
];
