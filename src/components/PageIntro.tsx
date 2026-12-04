import type { CSSProperties, ReactNode } from "react";

type PageIntroProps = {
  kicker: string;
  title: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
  /** Short mono index shown before the kicker, e.g. "02". */
  index?: string;
  /** Right-aligned mono metadata under the rule, e.g. "3 talks · 2021–2026". */
  meta?: ReactNode;
};

/**
 * Opening of every inner room: a mono index + kicker, a tight display title
 * (wrap one word in <em> for the serif accent), an optional lede, and a ruled baseline.
 */
export function PageIntro({ kicker, title, children, aside, index, meta }: PageIntroProps) {
  return (
    <header className="room pt-[clamp(3rem,10vh,6.5rem)]">
      <div className="flex flex-col gap-10 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex max-w-[46rem] flex-col">
          <p className="kicker rise flex items-center gap-3">
            {index ? <span className="text-ink-2">{index}</span> : null}
            {index ? <span aria-hidden className="h-px w-6 bg-rule-2" /> : null}
            {kicker}
          </p>
          <h1
            className="display rise mt-5 text-[clamp(2.75rem,7vw,5.75rem)]"
            style={{ "--rise-delay": "80ms" } as CSSProperties}
          >
            {title}
          </h1>
          {children ? (
            <div
              className="rise mt-6 max-w-[36rem] text-[1.0625rem] leading-7 text-ink-2"
              style={{ "--rise-delay": "160ms" } as CSSProperties}
            >
              {children}
            </div>
          ) : null}
        </div>
        {aside ? (
          <div className="rise shrink-0" style={{ "--rise-delay": "200ms" } as CSSProperties}>
            {aside}
          </div>
        ) : null}
      </div>
      <div className="mt-12 flex items-center justify-between gap-6 border-b border-rule pb-3 font-mono text-[0.6875rem] tracking-[0.04em] text-ink-3 sm:mt-16">
        <span aria-hidden className="flex items-center gap-1.5">
          <span className="h-2 w-px bg-ink-3" />
          <span className="h-1 w-px bg-ink-3/60" />
          <span className="h-1 w-px bg-ink-3/60" />
          <span className="h-1 w-px bg-ink-3/60" />
          <span className="h-2 w-px bg-ink-3" />
        </span>
        {meta ? <span className="text-right">{meta}</span> : null}
      </div>
    </header>
  );
}
