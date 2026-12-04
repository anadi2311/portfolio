import { gapFor, lessonCode } from "@/data/gaps";
import { getLessons } from "@/lib/lessons";

/** The lesson this login is the worked example for. */
export const AUTH_LESSON_SLUG = "engineering/auth-identity";

export type AuthLesson = {
  href: string;
  /** "E07" */
  code: string;
  title: string;
  readTime: string;
  /** The gap on the home board, in plain words. */
  symptom: string;
  /** The piece that fills it. */
  piece: string;
};

/** Server-only: reads the lesson record and its gap line. Null if either is missing. */
export function getAuthLesson(): AuthLesson | null {
  const meta = getLessons().find((lesson) => lesson.slug === AUTH_LESSON_SLUG);
  const gap = gapFor(AUTH_LESSON_SLUG);
  if (!meta || !gap) return null;
  return {
    href: `/learn/${AUTH_LESSON_SLUG}`,
    code: lessonCode(AUTH_LESSON_SLUG, meta.order),
    title: meta.title,
    readTime: meta.readingTime.label,
    symptom: gap.symptom,
    piece: gap.piece,
  };
}
