import Link from "next/link";
import { redirect } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { auth } from "@/auth";
import { requireDb } from "@/db";
import { ensureSchema } from "@/db/ensure-schema";
import { highlights } from "@/db/schema";
import { getLessonTitle } from "@/lib/lessons/titles";

export const metadata = {
  title: "Highlights · Anadi Pandharkar",
};

export default async function HighlightsPage() {
  await ensureSchema();
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/account/highlights");
  }

  const db = requireDb();
  const rows = await db
    .select()
    .from(highlights)
    .where(eq(highlights.userId, session.user.id))
    .orderBy(asc(highlights.lessonSlug), asc(highlights.createdAt));

  const byLesson = new Map<string, typeof rows>();
  for (const row of rows) {
    const list = byLesson.get(row.lessonSlug) ?? [];
    list.push(row);
    byLesson.set(row.lessonSlug, list);
  }

  return (
    <>
      <h1 className="font-display text-3xl text-ink">Highlights</h1>
      <p className="mt-3 text-[0.95rem] text-ink-2">
        Passages you saved while reading. Jump back to the lesson when a heading
        was captured.
      </p>

      {rows.length === 0 ? (
        <p className="mt-10 text-sm text-ink-3">
          No highlights yet.{" "}
          <Link href="/learn" className="underline text-ink-2 hover:text-ink">
            Open a lesson
          </Link>
          , select body text, and save.
        </p>
      ) : (
        <div className="mt-10 space-y-10">
          {[...byLesson.entries()].map(([slug, items]) => (
            <section key={slug}>
              <h2 className="text-lg font-medium text-ink">
                <Link href={`/learn/${slug}`} className="hover:underline">
                  {getLessonTitle(slug)}
                </Link>
              </h2>
              <ul className="mt-4 space-y-4">
                {items.map((h) => {
                  const hash = h.headingId ? `#${h.headingId}` : "";
                  return (
                    <li
                      key={h.id}
                      className="border-l-2 border-lamp/60 pl-4 text-sm text-ink-2"
                    >
                      <blockquote className="text-ink">
                        &ldquo;{h.quote}&rdquo;
                      </blockquote>
                      {h.note ? (
                        <p className="mt-1 text-xs text-ink-3">Note: {h.note}</p>
                      ) : null}
                      <p className="mt-2 text-xs">
                        <Link
                          href={`/learn/${slug}${hash}`}
                          className="underline"
                        >
                          Open in lesson
                          {h.headingId ? ` · ${h.headingId}` : ""}
                        </Link>
                      </p>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
