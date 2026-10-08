"use client";

import Link from "next/link";
import { Pathways } from "@/components/home/Pathways";
import { ShoreScene } from "@/components/home/ShoreScene";

export function HomeExperience() {
  return (
    <div className="relative bg-[#12181c]">
      <div className="pointer-events-none fixed inset-0 z-0">
        <ShoreScene />
      </div>

      <div className="relative z-10">
        <section
          aria-label="Introduction"
          className="flex min-h-[100svh] flex-col items-center justify-center px-[clamp(1.25rem,4vw,3rem)] pb-24 pt-28 text-center"
        >
          <p className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-[#e7e2d6]/80">
            Free lessons · Product management · Product engineering
          </p>
          <h1 className="mt-6 max-w-[14ch] font-display text-[clamp(2.75rem,8vw,5.5rem)] font-normal leading-[0.96] tracking-[-0.03em] text-[#f4efe6] [text-shadow:0_1px_24px_rgb(12_16_18/0.45)]">
            Build with intent.
            <span className="mt-1 block italic text-[#f2c46b]">Learn with intent.</span>
          </h1>
          <p className="mx-auto mt-7 max-w-[26rem] text-[1.0625rem] leading-7 text-[#e4ddd0]/90 [text-shadow:0_1px_16px_rgb(12_16_18/0.55)]">
            Free PM lessons and free tech lessons on one live product.
          </p>
          <a
            href="#paths"
            className="mt-10 inline-flex items-center gap-2 rounded-full border border-[#f4efe6]/45 px-5 py-2.5 text-sm text-[#f4efe6] transition-colors hover:bg-[#f4efe6] hover:text-[#12181c]"
          >
            Two ways in
            <span aria-hidden>↓</span>
          </a>
        </section>
      </div>

      <div className="relative z-20 bg-paper">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 -top-24 h-24 bg-gradient-to-b from-transparent to-paper"
        />
        <Pathways />
        <section className="room border-t border-rule pb-28 pt-16">
          <p className="kicker">Elsewhere</p>
          <h2 className="mt-4 max-w-[20ch] font-display text-[clamp(2rem,4vw,3rem)] leading-[1.05] tracking-[-0.02em] text-ink">
            Talks, notes, and the rest of the house.
          </h2>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link href="/talks" className="btn-line text-ink">
              Talks <span className="arrow">→</span>
            </Link>
            <Link href="/about" className="btn-line text-ink">
              About <span className="arrow">→</span>
            </Link>
            <Link href="/learn" className="btn-line text-ink">
              Learn <span className="arrow">→</span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
