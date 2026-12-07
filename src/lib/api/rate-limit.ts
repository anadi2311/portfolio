import { getRedis } from "@/lib/redis";

export type RateLimitResult =
  | { ok: true; remaining: number; limit: number }
  | { ok: false; remaining: 0; limit: number; retryAfterSec: number };

type MemoryBucket = { count: number; resetAt: number };

declare global {
  var __portfolio_rate_limit_mem: Map<string, MemoryBucket> | undefined;
}

function allowFixedWindowInMemory(
  redisKey: string,
  limit: number,
  windowSec: number,
): RateLimitResult {
  if (!globalThis.__portfolio_rate_limit_mem) {
    globalThis.__portfolio_rate_limit_mem = new Map();
  }
  const now = Date.now();
  const store = globalThis.__portfolio_rate_limit_mem;
  const existing = store.get(redisKey);
  const bucket =
    existing && existing.resetAt > now
      ? { count: existing.count + 1, resetAt: existing.resetAt }
      : { count: 1, resetAt: now + windowSec * 1000 };
  store.set(redisKey, bucket);

  const retryAfterSec = Math.max(Math.ceil((bucket.resetAt - now) / 1000), 1);
  if (bucket.count > limit) {
    return { ok: false, remaining: 0, limit, retryAfterSec };
  }
  return {
    ok: true,
    remaining: Math.max(limit - bucket.count, 0),
    limit,
  };
}

/**
 * Fixed-window rate limit in Redis (shared across serverless instances).
 * First hit in a window sets EXPIRE; later hits only INCR.
 * Falls back to an in-memory map when Upstash env vars are unset (local/CI).
 */
export async function allowFixedWindow(
  key: string,
  limit: number,
  windowSec: number,
): Promise<RateLimitResult> {
  const redisKey = `rl:${key}`;
  if (
    !process.env.UPSTASH_REDIS_REST_URL ||
    !process.env.UPSTASH_REDIS_REST_TOKEN
  ) {
    return allowFixedWindowInMemory(redisKey, limit, windowSec);
  }

  const redis = getRedis();
  const count = await redis.incr(redisKey);
  if (count === 1) {
    await redis.expire(redisKey, windowSec);
  }

  const ttl = await redis.ttl(redisKey);
  const retryAfterSec = Math.max(ttl > 0 ? ttl : windowSec, 1);

  if (count > limit) {
    return { ok: false, remaining: 0, limit, retryAfterSec };
  }

  return {
    ok: true,
    remaining: Math.max(limit - count, 0),
    limit,
  };
}

/** Best-effort client IP from request headers (proxy-aware). On Vercel the edge sets these. */
export function clientIpFromHeaders(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const real = headers.get("x-real-ip")?.trim();
  if (real) return real;
  return "local";
}

/** Best-effort client IP for rate limiting (proxy-aware). */
export function clientIpFromRequest(req: Request): string {
  return clientIpFromHeaders(req.headers);
}

/**
 * Check several fixed windows at once (for example per IP and per email).
 * Every bucket counts the attempt; the first one over its limit blocks it.
 */
export async function allowAll(
  buckets: { key: string; limit: number; windowSec: number }[],
): Promise<RateLimitResult> {
  let result: RateLimitResult = { ok: true, remaining: Infinity, limit: Infinity };
  for (const b of buckets) {
    const r = await allowFixedWindow(b.key, b.limit, b.windowSec);
    if (!r.ok) return r;
    if (r.remaining < result.remaining) result = r;
  }
  return result;
}
