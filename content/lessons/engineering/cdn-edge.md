---
title: "CDN, DNS, and the edge"
summary: Public name, HTTPS, and a front door near readers. Cloudflare as specimen; what this Next app can and cannot put on the edge. Outline only until the classroom ships.
audience: Both
status: coming
order: 14
---

Coming soon. This is an outline of what the lesson will teach, not the full classroom.

## Planned teaching

Once the image already runs in Docker and on Google Kubernetes Engine (GKE), a reader still cannot reach it, because readers type `portfolio.app` and do not know a cluster IP. The lesson starts there, with the public name and the front door that sit in front of the origin.

The plan covers these parts:

- DNS for PMs: the difference between an A record and a **CNAME** (a record that says "this name is an alias for that other name"), apex versus `www`, what "point at origin" means, and how a pending SSL certificate or a wrong target shows up as a failure.
- What a **CDN** (content delivery network) is and how it differs from Redis and from the origin app. The lesson reuses the clap and public-bytes story from [APIs](/learn/engineering/apis) and [system design](/learn/engineering/system-design), and adds the operations side, meaning the front door.
- The **edge** as machines near the reader that handle DNS, TLS termination, an optional cache, and a coarse web application firewall (WAF). On this specimen the edge does not rewrite the whole product in Workers.
- Cloudflare, or a similar vendor, as the specimen in front of the real origin, including the orange-cloud proxy, certificates, and cache rules.
- The path as a picture: Browser, then Cloudflare (DNS, TLS, CDN), then a load balancer or Ingress, then Node (`standalone`), then the database or Redis.
- Environments: `dev.portfolio.app` and `portfolio.app` (or similar names) are DNS names that reach different origins or namespaces. The promotion of the same image SHA stays with [Helm, Git, and CI/CD](/learn/engineering/helm-git-cicd).
- What must stay off a shared CDN copy: cookie-scoped JSON, POST reactions, and anything with `Cache-Control: no-store`, tied back to the headers on the live specimen.
- A cheap QA URL: a Vercel (or similar) preview can keep serving pull requests even when production goes through Cloudflare to GKE.

## Classroom setup later

The classroom setup will cover five jobs:

- Point a domain and its DNS records at the GKE (or other) origin.
- Turn on HTTPS at the edge and redirect HTTP to HTTPS.
- Cache public static assets and public GET responses, and bypass the cache or use a short time to live (TTL) for HTML that must stay fresh.
- Add basic WAF and bot friction in front of the origin.
- Give dev and prod separate hostnames.

## Pages and Workers limits

This specimen ships as a Next `output: "standalone"` Node server, started the same way Docker runs `node server.js`. **Cloudflare Pages** is a different runtime, so this specimen stays on Node. Four moves are out of scope for that reason:

- Treating Cloudflare Pages as a drop-in host for the standalone Node server.
- Deploying this repo to Pages without an adapter rewrite and a hard audit of Auth.js, `route.ts`, Neon, and Redis.
- Putting personalized or cookie-scoped API responses on a shared edge cache.
- Replacing GKE and Ingress with an edge-only setup as the default Portfolio production story. Adapters such as OpenNext on Cloudflare stay optional later research and are not the specimen path.

## Parked for later

- Hands-on Cloudflare zone setup, with screens and failure modes, once a real domain and origin exist.
- Cache purge and versioned asset URLs for the day lesson statics go stale.
- Whether a future Workers or Pages adapter earns a twin specimen. That happens only if the product chooses an edge origin, because the default remains Node on GKE.
- Advanced WAF rules, bot scores, and rate limits at the edge, compared with the app and Redis product limits. [APIs](/learn/engineering/apis) keeps the contract you can hit with curl.

Cloud accounts and secrets stay on [Cloud accounts, Terraform, and secrets](/learn/engineering/platform-cloud), the cluster front door lives on [Kubernetes](/learn/engineering/kubernetes-networking), and the promote path lives on [Helm, Git, and CI/CD](/learn/engineering/helm-git-cicd).

Previous: [Helm, Git, and CI/CD](/learn/engineering/helm-git-cicd). Next: [Observability](/learn/engineering/observability).
