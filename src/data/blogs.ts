export type BlogStub = {
  slug: string;
  title: string;
  summary: string;
  status: "coming" | "published";
  order: number;
};

/** Planned and published posts under content/blogs/. Keep in sync with stub files. */
export const BLOGS: readonly BlogStub[] = [
  {
    slug: "web3-stack",
    title: "Web3 stack",
    summary:
      "How wallets, chains, contracts, and indexers fit together when a product touches crypto, and when Web2 is still the right call.",
    status: "coming",
    order: 1,
  },
  {
    slug: "mlops-deploying-models",
    title: "MLOps: train, ship, and run models",
    summary:
      "From a notebook model to something you can deploy, monitor, and replace: data, training, registries, serving, and drift in product words.",
    status: "coming",
    order: 2,
  },
  {
    slug: "home-server-data-ai",
    title: "Home server for your data and AI",
    summary:
      "Standing up a machine at home to store personal data and run local AI: hardware, network, backups, and what belongs on-prem versus in the cloud.",
    status: "coming",
    order: 3,
  },
];
