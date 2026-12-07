const MIN = 60;

/**
 * Abuse limits for sign-in, sign-up and writes. Per-IP buckets slow a single attacker;
 * per-account buckets slow guessing one person's password from many IPs.
 * Shared across instances only when Upstash is configured; otherwise per instance.
 */
export const LIMITS = {
  loginIp: { limit: 20, windowSec: 10 * MIN },
  loginEmail: { limit: 8, windowSec: 15 * MIN },
  registerIp: { limit: 5, windowSec: 60 * MIN },
  magicIp: { limit: 5, windowSec: 15 * MIN },
  magicEmail: { limit: 3, windowSec: 15 * MIN },
  passwordUser: { limit: 5, windowSec: 15 * MIN },
  commentUser: { limit: 10, windowSec: 10 * MIN },
  commentIp: { limit: 30, windowSec: 10 * MIN },
  highlightUser: { limit: 60, windowSec: 10 * MIN },
} as const;
