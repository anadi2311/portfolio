import { count, eq } from "drizzle-orm";
import { ensureSchema } from "@/db/ensure-schema";
import { requireDb } from "@/db";
import { lessonVisits } from "@/db/schema";
import { getRedis } from "@/lib/redis";

function countKey(slug: string): string {
  return `visit:count:${slug}`;
}

function utcDay(): string {
  return new Date().toISOString().slice(0, 10);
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
    .from(lessonVisits)
    .where(eq(lessonVisits.lessonSlug, slug));
  return Number(row?.n ?? 0);
}

export async function getVisitCount(slug: string): Promise<number> {
  const cached = await cacheGetCount(slug);
  if (cached != null) return cached;
  const n = await countFromDb(slug);
  await cacheSetCount(slug, n);
  return n;
}

/**
 * One counted view per visitor per lesson per UTC day.
 * Refreshing the same day does not inflate the number.
 */
export async function recordVisitOncePerDay(
  slug: string,
  visitorId: string,
): Promise<{ counted: boolean; count: number }> {
  await ensureSchema();
  const db = requireDb();
  const day = utcDay();
  const inserted = await db
    .insert(lessonVisits)
    .values({ lessonSlug: slug, visitorId, day })
    .onConflictDoNothing()
    .returning({ lessonSlug: lessonVisits.lessonSlug });

  const counted = inserted.length > 0;
  if (counted) {
    await cacheDelCount(slug);
  }
  return { counted, count: await getVisitCount(slug) };
}
