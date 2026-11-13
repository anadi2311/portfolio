import Link from "next/link";
import { formatLessonHeading, getLessonsByTrack, type LessonMeta } from "@/lib/lessons";

function LessonList({ lessons }: { lessons: LessonMeta[] }) {
  return (
    <ol className="border-t border-rule">
      {lessons.map((lesson) => {
        const heading = formatLessonHeading(lesson.order, lesson.title);
        const coming = lesson.status !== "published";

        return (
          <li key={lesson.slug} className="border-b border-rule">
            <Link
              href={`/learn/${lesson.slug}`}
              className="group flex flex-col gap-1 py-5 sm:py-6"
            >
              <span
                className={`font-medium transition-colors group-hover:text-lamp-ink ${
                  coming ? "text-ink-2" : "text-ink"
                }`}
              >
                {heading}
              </span>
              <span className="text-sm leading-6 text-ink-2">{lesson.summary}</span>
              <span className="font-mono text-[0.6875rem] leading-5 text-ink-3">
                {lesson.readingTime.label} read · {lesson.audience}
                {coming ? " · coming soon" : ""}
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

export default function LearnPage() {
  const product = getLessonsByTrack("product");
  const engineering = getLessonsByTrack("engineering");

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-16 px-6 pb-24 pt-16 sm:pt-24">
      <header className="flex flex-col">
        <p className="kicker">Lessons</p>
        <h1 className="mt-5 font-display text-[clamp(3rem,7vw,5rem)] font-normal leading-[0.95] tracking-[-0.02em] text-ink">
          Learn
        </h1>
        <p className="mt-6 max-w-xl text-[1.0625rem] leading-7 text-ink-2">
          Product management first, then product engineering on the same site.
        </p>
        <p className="mt-4 max-w-xl text-[1.0625rem] leading-7 text-ink-2">
          Two people recur in the scenes. <span className="text-ink">Jordan</span>{" "}
          is a PM learning on this live product: he reads lessons, saves
          highlights, taps Clap, and notices if save or login fails.{" "}
          <span className="text-ink">Maya</span> is the engineer who ships the
          same specimen: she builds the image, tends the cluster, and confirms a
          fix on practice before readers get it. Support joins if a ticket needs
          a request id. Those desks stay the same from lesson to lesson.
        </p>
        <div className="horizon mt-12" />
      </header>

      <section aria-labelledby="track-product" className="flex flex-col gap-5">
        <h2
          id="track-product"
          className="font-display text-[2rem] font-normal leading-none text-ink"
        >
          Product management
        </h2>
        <LessonList lessons={product} />
      </section>

      <section aria-labelledby="track-engineering" className="flex flex-col gap-5">
        <h2
          id="track-engineering"
          className="font-display text-[2rem] font-normal leading-none text-ink"
        >
          Product engineering
        </h2>
        <LessonList lessons={engineering} />
      </section>
    </main>
  );
}
