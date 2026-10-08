import { and, count, eq } from "drizzle-orm";
import { ensureSchema } from "@/db/ensure-schema";
import { requireDb } from "@/db";
import { lessonFinishes, lessonStarts } from "@/db/schema";

async function countStarts(slug: string): Promise<number> {
  await ensureSchema();
  const db = requireDb();
  const [row] = await db
    .select({ n: count() })
    .from(lessonStarts)
    .where(eq(lessonStarts.lessonSlug, slug));
  return Number(row?.n ?? 0);
}

async function countFinishes(slug: string): Promise<number> {
  await ensureSchema();
  const db = requireDb();
  const [row] = await db
    .select({ n: count() })
    .from(lessonFinishes)
    .where(eq(lessonFinishes.lessonSlug, slug));
  return Number(row?.n ?? 0);
}

export async function getStartCount(slug: string): Promise<number> {
  return countStarts(slug);
}

export async function getFinishCount(slug: string): Promise<number> {
  return countFinishes(slug);
}

/** First open of this lesson for this visitor (activation input). */
export async function recordLessonStart(
  slug: string,
  visitorId: string,
): Promise<{ created: boolean; count: number }> {
  await ensureSchema();
  const db = requireDb();
  const inserted = await db
    .insert(lessonStarts)
    .values({ lessonSlug: slug, visitorId })
    .onConflictDoNothing()
    .returning({ lessonSlug: lessonStarts.lessonSlug });
  return { created: inserted.length > 0, count: await countStarts(slug) };
}

/** First correct Check for this visitor on this lesson. */
export async function recordLessonFinish(
  slug: string,
  visitorId: string,
): Promise<{ created: boolean; count: number }> {
  await ensureSchema();
  const db = requireDb();
  const inserted = await db
    .insert(lessonFinishes)
    .values({ lessonSlug: slug, visitorId })
    .onConflictDoNothing()
    .returning({ lessonSlug: lessonFinishes.lessonSlug });
  return { created: inserted.length > 0, count: await countFinishes(slug) };
}

export async function hasStarted(
  slug: string,
  visitorId: string,
): Promise<boolean> {
  await ensureSchema();
  const db = requireDb();
  const [row] = await db
    .select({ lessonSlug: lessonStarts.lessonSlug })
    .from(lessonStarts)
    .where(
      and(
        eq(lessonStarts.lessonSlug, slug),
        eq(lessonStarts.visitorId, visitorId),
      ),
    )
    .limit(1);
  return Boolean(row);
}
