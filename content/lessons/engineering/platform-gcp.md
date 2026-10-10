---
title: "Platform engineering: deploy on GCP"
summary: Accounts, projects, DNS, secrets, and the path from laptop to URLs like dev.portfolio.app and portfolio.app — outline only until the classroom ships.
audience: Both
status: coming
order: 13
---

Coming soon. Outline of what this lesson will teach (no full classroom yet).

## Planned teaching

- Cloud **account / project** literacy: who pays, who can break prod, billing alarms
- Path from laptop image to a URL someone else can open (ticket-to-live, with this lesson owning the **land**)
- **Environments as product**: what differs between envs (URL, DB, secrets, who may deploy) vs what stays the same (image SHA, app code)
- Specimen shape: **`dev.portfolio.app`** (or similar) for acceptance vs **`portfolio.app`** for readers — not three full stacks on day one
- Point at public hostnames (`dev.` vs apex) without teaching the full edge classroom — deep DNS/CDN/Cloudflare lives in [CDN, DNS, and the edge](/learn/engineering/cdn-edge)
- **Managed vs in-cluster data stores:** this specimen’s Neon/Upstash choice for low ops cost vs when a team runs Cloud SQL or Postgres/Redis on GKE (same env contract; [Kubernetes](/learn/engineering/kubernetes-networking) already states the private-network rule)
- **VPC on GCP (deepen):** subnets, firewall rules, who may open a port, private path to Cloud SQL; [Kubernetes](/learn/engineering/kubernetes-networking) already taught VPC as the private neighborhood plus Pod IP vs Service IP
- **IP on GCP (deepen):** public vs private addresses on load balancers and VMs; when a team enables **IPv6** or dual-stack on a LB/VPC (IPv4-first is enough in the Kubernetes classroom)
- **CIDR / subnet literacy for PMs:** enough to read a Terraform plan (“this range is private”) without a networking cert
- **Secrets into the pod** (LATER Launchpad-shaped): Secret Manager → External Secrets → Kubernetes Secret → `envFrom` (same names the app already reads)
- Self-host Redis later swap: HTTP contract stays, ops path changes (pointer only)
- Analytics / Airflow prod secrets vs Compose lab (same env *names*, different inject path) — pointer to deploy classroom, not a second data lesson
- Who owns rollback and “which URL is canonical” (edge hostname details → cdn-edge)
- Handoff: Terraform declares slots; Kubernetes runs the Deployment; [CDN, DNS, and the edge](/learn/engineering/cdn-edge) owns the public front door; [Helm, Git, and CI/CD](/learn/engineering/helm-git-cicd) promotes the same SHA from dev → prod

Previous: [Terraform](/learn/engineering/terraform). Next: [CDN, DNS, and the edge](/learn/engineering/cdn-edge).
