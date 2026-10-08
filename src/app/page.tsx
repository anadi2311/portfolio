import Link from "next/link";
import { ShoreHero, ShoreScrollTo } from "@/components/home/ShoreHero";
import { TRACKS } from "@/data/tracks";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <ShoreHero
        interlude={
          <p className="max-w-[52rem] text-balance font-display text-[clamp(2rem,5vw,4rem)] font-normal leading-[1.02] tracking-[-0.02em] text-ink">
            Every product starts in the dark.
            <span className="mt-2 block italic text-ink-2">Learn to light the way.</span>
          </p>
        }
      >
        <p className="kicker shore-rise">From discovery to systems that scale</p>
        <h1 className="beam-lit mt-4 font-display text-[clamp(2.75rem,6.6vw,6.75rem)] font-normal leading-[0.94] tracking-[-0.025em] text-ink">
          <span className="shore-rise block w-fit" data-text="Light the problem.">
            Light the problem.
          </span>
          <span className="shore-rise block w-fit italic" data-text="Ship what lasts.">
            Ship what lasts.
          </span>
        </h1>
        <p className="shore-rise mt-5 max-w-[34rem] text-[1rem] leading-6 text-ink-2 sm:text-[1.125rem] sm:leading-7">
          Free PM and tech lessons on one live product. Beyond vibe coding: from
          a PoC to products that scale.
        </p>
        <div className="shore-rise mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Link href={TRACKS[0].href} className="btn-lamp">
            Start learning free
            <span aria-hidden className="arrow">
              →
            </span>
          </Link>
          <ShoreScrollTo className="btn-quiet">
            See both paths
            <span aria-hidden className="arrow">
              ↓
            </span>
          </ShoreScrollTo>
        </div>
      </ShoreHero>
    </main>
  );
}
