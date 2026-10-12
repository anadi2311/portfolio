"use client";

import {
  Children,
  Fragment,
  isValidElement,
  useCallback,
  useId,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";

export type ProductDecisionProps = {
  title: string;
  children: ReactNode;
};

/**
 * One slide in a ProductDecisions deck.
 * Renders nothing alone; the parent reads title + children from the element.
 * Marker prop survives the RSC → client boundary when `type === ProductDecision` does not.
 */
export function ProductDecision({ title }: ProductDecisionProps) {
  void title;
  return null;
}
ProductDecision.displayName = "ProductDecision";

type Card = {
  title: string;
  body: ReactNode;
};

function flattenElements(children: ReactNode): ReactElement[] {
  const out: ReactElement[] = [];
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    if (child.type === Fragment) {
      out.push(
        ...flattenElements(
          (child.props as { children?: ReactNode }).children,
        ),
      );
      return;
    }
    out.push(child);
  });
  return out;
}

function collectCards(children: ReactNode): Card[] {
  const cards: Card[] = [];
  for (const child of flattenElements(children)) {
    const props = child.props as ProductDecisionProps;
    // Do not require `type === ProductDecision`: under RSC the child type is a
    // client reference, so identity and displayName checks fail and the deck
    // rendered nothing. Title is enough inside this parent.
    if (typeof props.title !== "string" || !props.title.trim()) continue;
    cards.push({ title: props.title, body: props.children });
  }
  return cards;
}

type ProductDecisionsProps = {
  /** Optional line above the deck (shown once, not per slide). */
  intro?: string;
  children: ReactNode;
};

/**
 * Slideshow of product-decision cards. Same chrome in every eng lesson:
 * title, Used in / Prefer / Avoid body, counter (3/10), prev/next arrows.
 */
export function ProductDecisions({ intro, children }: ProductDecisionsProps) {
  const cards = collectCards(children);
  const [index, setIndex] = useState(0);
  const labelId = useId();
  const total = cards.length;
  const safeIndex = total === 0 ? 0 : Math.min(index, total - 1);
  const card = total > 0 ? cards[safeIndex] : null;

  const go = useCallback(
    (delta: number) => {
      if (total <= 1) return;
      setIndex((i) => (i + delta + total) % total);
    },
    [total],
  );

  if (!card) {
    return (
      <div className="not-prose my-6 rounded-lg border border-rule bg-paper-2 px-4 py-3 text-sm text-ink-2">
        Product decision cards failed to load. Refresh the page.
      </div>
    );
  }

  const multi = total > 1;

  return (
    <div
      className="not-prose my-6"
      role="region"
      aria-roledescription="carousel"
      aria-labelledby={labelId}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          go(1);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          go(-1);
        }
      }}
    >
      {intro ? (
        <p className="mb-3 text-sm leading-relaxed text-ink-2">{intro}</p>
      ) : null}

      <div className="overflow-hidden rounded-lg border border-rule bg-paper-2 shadow-[0_1px_0_color-mix(in_srgb,var(--ink)_6%,transparent)]">
        <div className="flex items-center justify-between gap-3 border-b border-rule px-4 py-2.5">
          <span
            id={labelId}
            className="text-xs font-medium tracking-wide text-ink-2 uppercase"
          >
            Product decision
          </span>
          <span className="tabular-nums text-xs text-ink-3" aria-live="polite">
            {safeIndex + 1}/{total}
          </span>
        </div>

        <div className="bg-paper px-4 py-4">
          <h3 className="font-display text-lg font-normal tracking-[-0.01em] text-ink">
            {card.title}
          </h3>
          <div className="mt-3 text-sm leading-relaxed text-ink prose-tech [&_a]:underline [&_a]:decoration-[color-mix(in_srgb,var(--ink)_35%,transparent)] [&_a]:underline-offset-2 [&_a:hover]:decoration-ink [&_code]:rounded [&_code]:bg-paper-2 [&_code]:px-1 [&_li]:my-1.5 [&_p]:mb-2 [&_p:last-child]:mb-0 [&_strong]:font-semibold [&_ul]:my-0 [&_ul]:list-none [&_ul]:pl-0">
            {card.body}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-rule px-3 py-2">
          <button
            type="button"
            onClick={() => go(-1)}
            disabled={!multi}
            className="inline-flex size-9 items-center justify-center rounded-md text-ink-2 transition enabled:hover:bg-[color-mix(in_srgb,var(--ink)_8%,transparent)] enabled:hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)] disabled:cursor-default disabled:opacity-30"
            aria-label="Previous product decision"
          >
            <Chevron direction="left" />
          </button>
          {multi && total <= 12 ? (
            <div
              className="flex max-w-[12rem] flex-wrap items-center justify-center gap-1.5"
              aria-hidden="true"
            >
              {cards.map((_, i) => (
                <span
                  key={i}
                  className={`size-1.5 rounded-full ${
                    i === safeIndex
                      ? "bg-lamp"
                      : "bg-[color-mix(in_srgb,var(--ink)_22%,transparent)]"
                  }`}
                />
              ))}
            </div>
          ) : (
            <span className="size-1.5" aria-hidden="true" />
          )}
          <button
            type="button"
            onClick={() => go(1)}
            disabled={!multi}
            className="inline-flex size-9 items-center justify-center rounded-md text-ink-2 transition enabled:hover:bg-[color-mix(in_srgb,var(--ink)_8%,transparent)] enabled:hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)] disabled:cursor-default disabled:opacity-30"
            aria-label="Next product decision"
          >
            <Chevron direction="right" />
          </button>
        </div>
      </div>
    </div>
  );
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      className="size-5"
    >
      <path
        d={direction === "right" ? "m7.5 5 5 5-5 5" : "m12.5 5-5 5 5 5"}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export type ProductDecisionElement = ReactElement<ProductDecisionProps>;
