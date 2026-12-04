import type { BoardGap } from "@/components/gapboard/GapBoard";
import { GapBoardHero } from "@/components/gapboard/GapBoardHero";
import { BOARD, GAPS, lessonCode } from "@/data/gaps";
import { getLessons } from "@/lib/lessons";

export default function Home() {
  const lessons = getLessons();
  const bySlug = new Map(lessons.map((lesson) => [lesson.slug, lesson]));

  const gaps: BoardGap[] = BOARD.flatMap((slug) => {
    const lesson = bySlug.get(slug);
    const gap = GAPS[slug];
    if (!lesson || !gap) return [];
    return [
      {
        slug,
        href: `/learn/${slug}`,
        code: lessonCode(slug, lesson.order),
        title: lesson.title,
        track: lesson.track,
        readTime: lesson.readingTime.label,
        ...gap,
      },
    ];
  });

  const first = (track: "product" | "engineering") =>
    `/learn/${lessons.filter((l) => l.track === track).sort((a, b) => a.order - b.order)[0]?.slug ?? ""}`;

  return (
    <main className="flex flex-1 flex-col">
      <GapBoardHero
        gaps={gaps}
        lessonCount={lessons.length}
        startProduct={first("product")}
        startEngineering={first("engineering")}
      />
    </main>
  );
}
