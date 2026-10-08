import { Redis } from "@upstash/redis";

/** Shared Redis client: rate limits + optional cache of clap/view counts. */
export function getRedis(): Redis {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    throw new Error(
      "Missing UPSTASH_REDIS_REST_URL or UPSTASH_REDIS_REST_TOKEN. Copy .env.template → .env.local and add an Upstash free DB.",
    );
  }
  return new Redis({ url, token });
}
