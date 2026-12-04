"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useReducedMotion } from "@/lib/beam";
import { GapBoard, type BoardGap } from "./GapBoard";
import { PieceTray } from "./PieceTray";

/** Share of the scroll track spent before the first piece drops, and where the last one lands. */
const FILL_START = 0.1;
const FILL_END = 0.78;

type Props = {
  gaps: BoardGap[];
  lessonCount: number;
  startProduct: string;
  startEngineering: string;
};

export function GapBoardHero({ gaps, lessonCount, startProduct, startEngineering }: Props) {
  const router = useRouter();
  const reduced = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const [placed, setPlaced] = useState<ReadonlySet<string>>(() => new Set());
  const [seated, setSeated] = useState<string[]>([]);
  const [hot, setHot] = useState<string | null>(null);
  const [play, setPlay] = useState(false);
  const [armed, setArmed] = useState<string | null>(null);
  const [alert, setAlert] = useState<string | null>(null);
  const [toast, setToast] = useState<{ tone: "ok" | "fault" | "info"; text: string } | null>(null);
  const [inView, setInView] = useState(true);
  /** How many pieces the visitor has asked for (scroll or button). Pieces drop one at a time toward it. */
  const target = useRef(0);
  const pace = useRef(150);

  const bySlug = useMemo(() => new Map(gaps.map((g) => [g.slug, g])), [gaps]);
  const open = gaps.length - seated.length;
  const sealed = open === 0;
  const last = seated.length ? bySlug.get(seated[seated.length - 1]) : undefined;
  const focus = (hot && bySlug.get(hot)) || last;

  // Drop the next piece in teaching order whenever we are behind the target.
  const pump = useRef<number | null>(null);
  const schedule = useCallback(() => {
    if (pump.current !== null) return;
    pump.current = window.setTimeout(function step() {
      pump.current = null;
      setPlaced((prev) => {
        if (prev.size >= Math.min(target.current, gaps.length)) return prev;
        const next = gaps.find((g) => !prev.has(g.slug));
        if (!next) return prev;
        const out = new Set(prev);
        out.add(next.slug);
        if (out.size < Math.min(target.current, gaps.length)) {
          pump.current = window.setTimeout(step, pace.current);
        }
        return out;
      });
    }, 0);
  }, [gaps]);

  const fillTo = useCallback(
    (n: number, gap = 150) => {
      if (n <= target.current) return;
      target.current = n;
      pace.current = gap;
      schedule();
    },
    [schedule],
  );

  // Scroll drives the fill: the sticky board fills as the visitor reads down.
  useEffect(() => {
    const track = trackRef.current;
    if (!track || reduced) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      const rect = track.getBoundingClientRect();
      const travel = Math.max(1, track.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, -rect.top / travel));
      setInView(rect.bottom > window.innerHeight * 0.35);
      if (p > FILL_START) {
        const n = Math.ceil(((p - FILL_START) / (FILL_END - FILL_START)) * gaps.length);
        fillTo(Math.min(gaps.length, n), 110);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [fillTo, gaps.length, reduced]);

  useEffect(
    () => () => {
      if (pump.current !== null) window.clearTimeout(pump.current);
    },
    [],
  );

  const fillOne = (slug: string) => {
    setPlaced((prev) => {
      if (prev.has(slug)) return prev;
      const out = new Set(prev);
      out.add(slug);
      target.current = Math.max(target.current, out.size);
      return out;
    });
  };

  /** Play mode: a piece dropped on a pocket either seats or bounces back with its lesson's view. */
  const attempt = (piece: string, pocket: string) => {
    setArmed(null);
    const p = bySlug.get(piece);
    const target = bySlug.get(pocket);
    if (!p || !target) return;
    if (piece === pocket) {
      fillOne(piece);
      setToast({ tone: "ok", text: `${p.piece} fills “${p.symptom}”.` });
    } else {
      setAlert(pocket);
      window.setTimeout(() => setAlert((a) => (a === pocket ? null : a)), 750);
      setToast({
        tone: "fault",
        text: `“${target.symptom}” isn't a ${p.piece} gap. ${p.piece}: ${p.nudge}`,
      });
    }
  };

  const reset = () => {
    target.current = 0;
    if (pump.current !== null) window.clearTimeout(pump.current);
    pump.current = null;
    setPlaced(new Set());
    setPlay(false);
    setToast(null);
    const track = trackRef.current;
    if (track && window.scrollY > track.offsetTop) {
      window.scrollTo({ top: track.offsetTop, behavior: reduced ? "auto" : "smooth" });
    }
  };

  const onSeated = useCallback((slug: string) => {
    setSeated((s) => (s.includes(slug) ? s : [...s, slug]));
  }, []);
  const onLifted = useCallback((slug: string) => {
    setSeated((s) => s.filter((x) => x !== slug));
  }, []);

  const product = gaps.filter((g) => g.track === "product").length;
  const playing = play && !sealed;
  const tray = gaps.filter((g) => !placed.has(g.slug));

  return (
    <div ref={trackRef} className={reduced ? "relative" : "relative h-[300vh]"} data-gap-track>
      <section
        aria-labelledby="hero-title"
        className={`${reduced ? "relative min-h-svh" : "sticky top-0 h-svh"} isolate flex flex-col overflow-hidden`}
      >
        {/* Backdrop: a work light on the board, drafting dots, a vignette. */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="dot-grid absolute inset-0 opacity-70 [mask-image:radial-gradient(80rem_50rem_at_65%_45%,black,transparent_75%)]" />
          <div
            className="absolute inset-0 transition-[background] duration-1000"
            style={{
              background: sealed
                ? "radial-gradient(56rem 36rem at 68% 52%, color-mix(in srgb, var(--lamp) 13%, transparent), transparent 70%)"
                : "radial-gradient(56rem 36rem at 68% 52%, color-mix(in srgb, var(--fault) 9%, transparent), transparent 70%)",
            }}
          />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-[linear-gradient(to_top,var(--paper),transparent)]" />
        </div>

        <div className="room relative flex min-h-0 flex-1 flex-col pt-[5.5rem] sm:pt-[max(5rem,10vh)] lg:pt-[max(6rem,12vh)]">
          <div className="kicker rise flex items-center gap-2.5 !text-ink-2" aria-live="polite">
            <span aria-hidden className={`led is-live ${sealed ? "is-ok" : "is-fault"}`} />
            <span className="text-ink">{sealed ? "myapp.com" : "my-vibe-app"}</span>
            <span aria-hidden className="text-ink-3">·</span>
            <span>{sealed ? "all gaps filled" : `${open} of ${gaps.length} gaps open`}</span>
            {seated.length > 0 ? (
              <button
                type="button"
                onClick={reset}
                className="ml-auto font-mono text-[0.6875rem] tracking-[0.06em] text-ink-3 underline decoration-rule-2 underline-offset-4 transition-colors hover:text-ink lg:hidden"
              >
                Reset
              </button>
            ) : null}
          </div>

          <h1
            id="hero-title"
            className="display rise relative z-10 mt-2.5 max-w-[64rem] text-[clamp(1.75rem,7.2vw,2.6rem)] sm:mt-4 sm:text-[clamp(2.25rem,5.3vw,5rem)] lg:mt-5"
            style={{ "--rise-delay": "90ms" } as CSSProperties}
          >
            <span
              aria-hidden={sealed}
              className={`block transition-[opacity,filter,transform] duration-700 ${
                sealed ? "pointer-events-none absolute inset-x-0 top-0 -translate-y-2 opacity-0 blur-sm" : ""
              }`}
            >
              Vibe coding gets you a demo.
              <span className="block text-ink-2">
                Production has <em className="text-ink">gaps</em>
                <span className="text-fault">.</span>
              </span>
            </span>
            <span
              aria-hidden={!sealed}
              className={`block transition-[opacity,filter,transform] duration-700 ${
                sealed ? "" : "pointer-events-none absolute inset-x-0 top-0 translate-y-2 opacity-0 blur-sm"
              }`}
            >
              That&apos;s what production takes.
              <span className="block text-ink-2">
                Every gap, <em className="text-ink">filled</em>
                <span className="text-lamp">.</span>
              </span>
            </span>
          </h1>

          <div className="flex min-h-0 flex-1 flex-col lg:grid lg:grid-cols-[minmax(0,25rem)_minmax(0,1fr)] lg:gap-x-10">
            {/* Copy. */}
            <div className="relative z-10 flex flex-col justify-end pb-24 max-lg:hidden">
              <p
                className={`rise max-w-[25rem] text-[0.98rem] leading-7 text-ink-2 ${playing ? "hidden" : ""}`}
                style={{ "--rise-delay": "170ms" } as CSSProperties}
              >
                {sealed ? (
                  <>
                    Twelve gaps here, {lessonCount} free lessons in all, taught on the live product you are
                    reading. Start with what to build, or go straight to how to ship it.
                  </>
                ) : (
                  <>
                    Auth, data, deploys, monitoring, pricing, and the users nobody asked. Each glowing gap is a
                    free lesson: {product} on what to build, {gaps.length - product} on how to ship it.
                  </>
                )}
              </p>

              {/* Inspector (or, in play mode, the parts tray). */}
              <div className="rise mt-5" style={{ "--rise-delay": "230ms" } as CSSProperties}>
                {playing ? (
                  <PieceTray
                    gaps={tray}
                    all={gaps}
                    armed={armed}
                    onArm={setArmed}
                    onHover={setHot}
                    onPlace={attempt}
                  />
                ) : (
                  <Inspector gap={focus} filled={focus ? seated.includes(focus.slug) : false} sealed={sealed} />
                )}
                <p
                  aria-live="polite"
                  className={`mt-2 min-h-5 text-[0.8125rem] leading-5 ${
                    toast?.tone === "fault" ? "text-fault" : toast?.tone === "ok" ? "text-ok" : "text-ink-2"
                  }`}
                >
                  {playing && toast ? toast.text : null}
                </p>
              </div>

              <div
                className="rise mt-5 flex flex-wrap items-center gap-x-3 gap-y-3"
                style={{ "--rise-delay": "290ms" } as CSSProperties}
              >
                {sealed ? (
                  <>
                    <Link href={startProduct} className="btn-lamp">
                      Start with what to build <span aria-hidden className="arrow">→</span>
                    </Link>
                    <Link href={startEngineering} className="btn-line">
                      How to ship it <span aria-hidden className="arrow">→</span>
                    </Link>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      className="btn-lamp"
                      onClick={() => {
                        setPlay(false);
                        fillTo(gaps.length, 230);
                      }}
                    >
                      {playing ? "Fill the rest" : "Fill the gaps"}
                      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
                        <path d="M3 1.5 9.5 6 3 10.5z" fill="currentColor" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      className="btn-line"
                      aria-pressed={playing}
                      onClick={() => {
                        setPlay((v) => !v);
                        setArmed(null);
                        setToast(null);
                      }}
                    >
                      {playing ? "Done placing" : "Place them yourself"}
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Board: pulled up into the space beside the headline's second line. */}
            <div className="relative -mx-4 min-h-[11.5rem] flex-1 sm:mx-0 lg:-mr-4 lg:-mt-44 lg:mb-12 lg:min-h-0">
              <GapBoard
                gaps={gaps}
                placed={placed}
                highlight={hot}
                reduced={reduced}
                parallax={inView}
                onSeated={onSeated}
                onLifted={onLifted}
                alert={alert}
                onPocket={(slug) => {
                  if (!playing) return fillOne(slug);
                  if (armed) return attempt(armed, slug);
                  setToast({ tone: "info", text: "Pick a piece from the tray first, then drop it on its gap." });
                }}
                onPiece={(slug) => router.push(bySlug.get(slug)!.href)}
                onHover={setHot}
                className="absolute inset-0"
              />
            </div>
          </div>
        </div>

        {/* Mobile: the inspector and controls sit under the board. */}
        <div className="room lg:hidden">
          <Inspector gap={focus} filled={focus ? seated.includes(focus.slug) : false} sealed={sealed} compact />
        </div>
        <div className="room flex items-center gap-3 pb-[max(env(safe-area-inset-bottom),1.25rem)] pt-3 lg:hidden">
          {sealed ? (
            <Link href={startProduct} className="btn-lamp flex-1 justify-center">
              Start learning <span aria-hidden className="arrow">→</span>
            </Link>
          ) : (
            <button type="button" className="btn-lamp flex-1 justify-center" onClick={() => fillTo(gaps.length, 230)}>
              Fill the gaps
            </button>
          )}
          <Link href="/learn" className="btn-line">
            All lessons
          </Link>
        </div>

        {/* Rail: one tick per gap, in fill order. */}
        <div className="room pointer-events-none absolute inset-x-0 bottom-0 hidden pb-6 lg:block">
          <div className="flex items-end justify-between gap-6">
            <div className="pointer-events-auto flex items-center gap-4">
              <ol aria-label="Gaps filled" className="flex items-center gap-1">
                {gaps.map((g) => {
                  const on = seated.includes(g.slug);
                  return (
                    <li key={g.slug}>
                      <button
                        type="button"
                        aria-label={`${g.symptom}: ${on ? `filled by ${g.piece}` : "open"}`}
                        onMouseEnter={() => setHot(g.slug)}
                        onMouseLeave={() => setHot(null)}
                        onFocus={() => setHot(g.slug)}
                        onBlur={() => setHot(null)}
                        onClick={() => {
                          if (on) return router.push(g.href);
                          if (playing && armed) return attempt(armed, g.slug);
                          fillOne(g.slug);
                        }}
                        className={`block h-2.5 w-5 rounded-[3px] transition-[background-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 ${
                          on
                            ? g.track === "product"
                              ? "bg-lamp shadow-[0_0_10px_color-mix(in_srgb,var(--lamp)_50%,transparent)]"
                              : "bg-ink-2"
                            : "bg-transparent shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--fault)_70%,transparent)]"
                        } ${hot === g.slug ? "ring-1 ring-ink/60 ring-offset-2 ring-offset-paper" : ""}`}
                      />
                    </li>
                  );
                })}
              </ol>
              <span className="font-mono text-[0.6875rem] tracking-[0.06em] text-ink-3">
                {String(seated.length).padStart(2, "0")}/{gaps.length} filled
              </span>
              {seated.length > 0 ? (
                <button
                  type="button"
                  onClick={reset}
                  className="font-mono text-[0.6875rem] tracking-[0.06em] text-ink-3 underline decoration-rule-2 underline-offset-4 transition-colors hover:text-ink"
                >
                  Reset
                </button>
              ) : null}
            </div>
            {!sealed && !reduced ? (
              <p className="flex items-center gap-2 font-mono text-[0.6875rem] tracking-[0.06em] text-ink-3">
                {playing ? "Drag a piece from the tray onto its gap" : "Scroll, or click any glowing gap"}
                <span aria-hidden className="inline-block animate-bounce">↓</span>
              </p>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  );
}

function Inspector({
  gap,
  filled,
  sealed,
  compact = false,
}: {
  gap?: BoardGap;
  filled: boolean;
  sealed: boolean;
  compact?: boolean;
}) {
  return (
    <div
      className={`panel relative overflow-hidden ${
        compact ? "h-[8.25rem] px-3.5 py-2.5" : "h-[9.25rem] px-4 py-3.5"
      }`}
    >
      {gap ? (
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-3 font-mono text-[0.625rem] uppercase tracking-[0.14em]">
            <span className="text-ink-3">
              Gap · {gap.code} · {gap.track === "product" ? "what to build" : "how to build"}
            </span>
            <span className={`flex items-center gap-1.5 ${filled ? "text-ok" : "text-fault"}`}>
              <span aria-hidden className={`led ${filled ? "is-ok" : "is-fault"} !size-[5px]`} />
              {filled ? "Filled" : "Open"}
            </span>
          </div>
          <p className="mt-2 truncate text-[1.0625rem] font-medium tracking-[-0.01em] text-ink">
            “{gap.symptom}”
          </p>
          <p className="mt-1 line-clamp-2 text-[0.8125rem] leading-5 text-ink-2">
            <span className={gap.track === "product" ? "text-lamp-ink" : "text-ink"}>{gap.piece}</span>
            <span aria-hidden className="text-ink-3"> → </span>
            {gap.fix}
          </p>
          <div className="mt-auto flex items-center justify-between pt-2 font-mono text-[0.625rem] tracking-[0.06em] text-ink-3">
            <span className="truncate">{gap.readTime} read</span>
            <Link href={gap.href} className="shrink-0 text-ink-2 transition-colors hover:text-ink">
              Open lesson →
            </Link>
          </div>
        </div>
      ) : (
        <div className="flex h-full flex-col justify-between">
          <p className="font-mono text-[0.625rem] uppercase tracking-[0.14em] text-ink-3">Inspector</p>
          <p className="text-[0.9375rem] leading-6 text-ink-2">
            {sealed
              ? "Every gap is filled."
              : compact
                ? "Tap any glowing gap to see what it is, and what fills it."
                : "Point at any glowing gap to see what it is, and what fills it."}
          </p>
          <p className="font-mono text-[0.625rem] tracking-[0.06em] text-ink-3">
            12 gaps · 2 kinds: <span className="text-lamp-ink">what to build</span> ·{" "}
            <span className="text-ink-2">how to build</span>
          </p>
        </div>
      )}
    </div>
  );
}
