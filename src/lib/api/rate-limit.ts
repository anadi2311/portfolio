import { getRedis } from "@/lib/redis";

export type RateLimitResult =
  | { ok: true; remaining: number; limit: number }
  | { ok: false; remaining: 0; limit: number; retryAfterSec: number };

/**
 * Fixed-window rate limit in Redis (shared across serverless instances).
 * First hit in a window sets EXPIRE; later hits only INCR.
 */
export async function allowFixedWindow(
  key: string,
  limit: number,
  windowSec: number,
): Promise<RateLimitResult> {
  const redis = getRedis();
  const redisKey = `rl:${key}`;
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

/** Best-effort client IP for rate limiting (proxy-aware). */
export function clientIpFromRequest(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const real = req.headers.get("x-real-ip")?.trim();
  if (real) return real;
  return "local";
}
