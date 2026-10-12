---
title: "CDN, DNS, and the edge"
summary: Public name, HTTPS, and a front door near readers. Cloudflare as specimen; what this Next app can and cannot put on the edge. Outline only until the classroom ships.
audience: Both
status: coming
order: 13
---

Coming soon. Outline of what this lesson will teach (no full classroom yet).

## Planned teaching

- Why a **public name** and a **front door** exist after the image already runs in Docker / on GKE: readers type `portfolio.app`, not a cluster IP
- **DNS for PMs:** A vs **CNAME**, apex vs `www`, what “point at origin” means, SSL pending / wrong target failure modes
- What a **CDN** (content delivery network) is, how it differs from Redis and the origin app (reuse the clap / public-bytes story from [APIs](/learn/engineering/apis) and [system design](/learn/engineering/system-design); this lesson covers the **ops front door**)
- **Edge** as machines near the reader: DNS + TLS termination + optional cache + coarse WAF. The edge does not rewrite the whole Product in Workers on this specimen
- Specimen vendor: **Cloudflare** (or similar) in front of the real origin: orange-cloud proxy, certs, cache rules
- Path picture: Browser → Cloudflare (DNS/TLS/CDN) → load balancer / Ingress → Node (`standalone`) → database / Redis
- **Environments:** `dev.portfolio.app` vs `portfolio.app` (or similar) as DNS names that hit different origins or namespaces; same image SHA promote still owned by [Helm, Git, and CI/CD](/learn/engineering/helm-git-cicd)
- What **must not** sit on a shared CDN copy: cookie-scoped JSON, POST reactions, anything with `Cache-Control: no-store` (tie to live specimen headers)
- Cheap QA URL: Vercel (or similar) **preview** can stay for PRs even when prod edge is Cloudflare → GKE

## Classroom setup later

- Domain + DNS records pointing at the GKE (or other) origin
- HTTPS at the edge; redirect HTTP → HTTPS
- Cache public static assets / public GETs; bypass or short TTL for HTML that must stay fresh
- Basic WAF / bot friction in front of origin
- Separate hostnames for dev vs prod

## Pages and Workers limits

- Drop-in host for Next **`output: "standalone"`** Node the way Docker/`node server.js` does. **Cloudflare Pages** is a different runtime; this specimen stays on Node
- Silent “deploy this repo to Pages” without an adapter rewrite and a hard audit of Auth.js, `route.ts`, Neon, Redis
- Putting personalized or cookie-scoped API responses on a shared edge cache
- Replacing GKE/Ingress with “edge-only” as the default Portfolio production story (park adapters / OpenNext-on-Cloudflare as optional later research, not the specimen path)

## Parked for later

- Hands-on Cloudflare zone setup once a real domain and origin exist (screens + failure modes)
- Cache purge / versioned asset URLs when lesson statics go stale
- Whether a future Workers / Pages adapter ever earns a twin specimen (only if the product chooses edge origin; default remains Node on GKE)
- Advanced WAF rules, bot scores, and rate limits at the edge vs app+Redis product limits ([APIs](/learn/engineering/apis) keeps the curl-able contract)

Handoff: cloud accounts and secrets stay on [Cloud accounts, Terraform, and secrets](/learn/engineering/platform-cloud); cluster front door on [Kubernetes](/learn/engineering/kubernetes-networking); promote path on [Helm, Git, and CI/CD](/learn/engineering/helm-git-cicd).

Previous: [Cloud accounts, Terraform, and secrets](/learn/engineering/platform-cloud). Next: [Helm, Git, and CI/CD](/learn/engineering/helm-git-cicd).
