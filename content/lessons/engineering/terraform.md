---
title: Terraform and infrastructure as code
summary: Declare cloud resources in files, review them like code, and apply safely — outline only until the classroom ships.
audience: Both
status: coming
order: 12
---

Coming soon. Outline of what this lesson will teach (no full classroom yet).

## Planned teaching

- Why click-ops in a cloud console does not scale: no review, no repeat, no audit
- **Infrastructure as code**: declare resources in files; plan → review → apply
- State: what Terraform remembers, why locking matters, who may apply
- Map to this product: GCP project pieces that Learn needs (cluster pointer, IAM for secrets, DNS-related resources as owned with platform)
- **Two environments** without copying the laptop: separate resources or modules for **dev** vs **prod** (two Neon-shaped DBs / secret paths, not one shared ledger)
- Secrets: Terraform creates IAM / Secret Manager *slots*; values stay out of git (External Secrets / platform lesson injects into pods)
- Safe apply: plan in CI, human gate for prod, destroy is rare and scary
- Relationship to the **infra** repo (LATER): Terraform + charts live outside the Next app repo so app PRs do not require cloud credentials
- Handoff: [Kubernetes](/learn/engineering/kubernetes-networking) runs workloads; [platform GCP](/learn/engineering/platform-gcp) owns accounts, DNS, and human URLs; CD still in [Helm, Git, and CI/CD](/learn/engineering/helm-git-cicd)

Previous: [Kubernetes and VPC networking](/learn/engineering/kubernetes-networking). Next: [Platform GCP](/learn/engineering/platform-gcp).
