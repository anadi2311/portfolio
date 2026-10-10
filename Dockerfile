# Portfolio Next.js app — multi-stage image for local Docker and later Kubernetes.
# Build:  docker build -t portfolio:local .
# Run:    docker run --rm -p 3000:3000 --env-file .env.local portfolio:local
# Secrets stay in --env-file / orchestrator env. Never COPY .env into the image.

FROM node:20-alpine AS deps
WORKDIR /app
RUN apk add --no-cache libc6-compat
COPY package.json package-lock.json ./
RUN npm ci

FROM node:20-alpine AS builder
WORKDIR /app
RUN apk add --no-cache libc6-compat
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production
# Build needs enough heap for fumadocs / Learn MDX (same idea as npm run build locally).
ENV NODE_OPTIONS="--max-old-space-size=8192"
# `auth.ts` calls requireDb() at import time while Next collects page data.
# Without DATABASE_URL the build loads PGlite via require(), which Turbopack
# breaks ("c is not a function"). A throwaway Postgres URL constructs the
# client without connecting; real secrets come from --env-file at run time.
ENV DATABASE_URL="postgresql://build:build@127.0.0.1:5432/build"
ENV AUTH_SECRET="build-time-placeholder-not-for-runtime"
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

# Public assets + standalone server output from `output: "standalone"`.
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
