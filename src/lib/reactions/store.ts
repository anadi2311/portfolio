import { and, count, eq } from "drizzle-orm";
import { ensureSchema } from "@/db/ensure-schema";
import { requireDb } from "@/db";
import { lessonReactions } from "@/db/schema";
import { getRedis } from "@/lib/redis";

function countKey(slug: string): string {
  return `reaction:count:${slug}`;
}

async function cacheGetCount(slug: string): Promise<number | null> {
  try {
    const raw = await getRedis().get<number | string | null>(countKey(slug));
    if (raw == null) return null;
    return typeof raw === "number" ? raw : Number(raw) || 0;
  } catch {
    return null;
  }
}

async function cacheSetCount(slug: string, value: number): Promise<void> {
  try {
    await getRedis().set(countKey(slug), value);
  } catch {
    // Cache is optional; Postgres remains the ledger.
  }
}

async function cacheDelCount(slug: string): Promise<void> {
  try {
    await getRedis().del(countKey(slug));
  } catch {
    // ignore
  }
}

async function countFromDb(slug: string): Promise<number> {
  await ensureSchema();
  const db = requireDb();
  const [row] = await db
    .select({ n: count() })
    .from(lessonReactions)
    .where(eq(lessonReactions.lessonSlug, slug));
  return Number(row?.n ?? 0);
}

/** Public clap total. Redis cache first; Postgres on miss. */
export async function getReactionCount(slug: string): Promise<number> {
  const cached = await cacheGetCount(slug);
  if (cached != null) return cached;
  const n = await countFromDb(slug);
  await cacheSetCount(slug, n);
  return n;
}

export async function hasReacted(
  slug: string,
  visitorId: string,
): Promise<boolean> {
  await ensureSchema();
  const db = requireDb();
  const [row] = await db
    .select({ lessonSlug: lessonReactions.lessonSlug })
    .from(lessonReactions)
    .where(
      and(
        eq(lessonReactions.lessonSlug, slug),
        eq(lessonReactions.visitorId, visitorId),
      ),
    )
    .limit(1);
  return Boolean(row);
}

/**
 * One clap per visitor per lesson.
 * Postgres unique (lessonSlug, visitorId) is the idempotency key.
 * Redis count cache is invalidated on a new clap so the next GET refills from Postgres.
 */
export async function reactOnce(
  slug: string,
  visitorId: string,
): Promise<{ created: boolean; count: number }> {
  await ensureSchema();
  const db = requireDb();
  const inserted = await db
    .insert(lessonReactions)
    .values({ lessonSlug: slug, visitorId })
    .onConflictDoNothing()
    .returning({ lessonSlug: lessonReactions.lessonSlug });

  const created = inserted.length > 0;
  if (created) {
    await cacheDelCount(slug);
  }
  return { created, count: await getReactionCount(slug) };
}
