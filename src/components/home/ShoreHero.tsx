"use client";

import { useTheme } from "next-themes";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { getMotionPaused, setMotionPaused, useMotionPaused, useReducedMotion } from "@/lib/beam";
import { Pathways } from "./Pathways";
import { shoreClock, shoreSmooth } from "./shore-clock";
import { ShoreView } from "./ShoreView";

const TAU = Math.PI * 2;
/** One full turn of the lamp at its watch pace. */
const PERIOD = 32;
const OMEGA = TAU / PERIOD;
/** Mild settle into watch pace (no fast first swing across the lede — that washed the sky bright). */
const INTRO_BOOST = 0.35;
const INTRO_EASE = 3.2;
/** Start already past the words, beam out to sea, so the vault opens on steady dark night. */
const INTRO_LEAD = -1.35;
/** How far either side of the words the beam still lights them (radians). */
const WORD_REACH = 0.6;
/** Where the beam rests when motion is paused: square on the lede. */
const ON_WORDS = Math.PI / 2 - 0.3;
/** Seconds-scale rate for the day/night cross-fade; ~1.2s to settle, same as the palette. */
const DUSK_RATE = 2.6;

const wrap = (a: number) => {
  const r = (((a + Math.PI) % TAU) + TAU) % TAU;
  return r - Math.PI;
};

function publish(time: number, angle: number, exposure: number, reduced: boolean) {
  shoreClock.time = time;
  shoreClock.angle = angle;
  shoreClock.exposure = exposure;
  shoreClock.reduced = reduced;
}

/**
 * Writes where the beam lies across the lede, for the lit-headline CSS.
 * `lamp` is 1 at night and 0 by day: the lamp is off in daylight, so the letters never glow.
 */
function lightWords(el: HTMLElement, angle: number, lamp: number) {
  const off = wrap(angle - ON_WORDS);
  const reach = Math.min(1, Math.abs(off) / WORD_REACH);
  const on = 1 - reach * reach * (3 - 2 * reach);
  const lit = on * lamp;
  shoreClock.onWords = lit;
  const x = 50 + (off / WORD_REACH) * 70;
  el.style.setProperty("--beam-x", `${x.toFixed(2)}%`);
  el.style.setProperty("--beam-a", lit.toFixed(3));
}

/** Rides the scroll journey to the pathways instead of jumping past the shore. */
export function ShoreScrollTo({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        const track = document.querySelector<HTMLElement>("[data-shore-track]");
        if (track && track.offsetHeight > window.innerHeight) {
          const top = track.offsetTop + (track.offsetHeight - window.innerHeight) * 0.95;
          window.scrollTo({ top, behavior: "smooth" });
        } else {
          document.getElementById("paths")?.scrollIntoView({ behavior: "smooth" });
        }
      }}
    >
      {children}
    </button>
  );
}

export function ShoreHero({
  children,
  interlude,
}: {
  children: ReactNode;
  /** One line said in the dark, between the shore and the pathways. */
  interlude?: ReactNode;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const kickRef = useRef<() => void>(() => {});
  const { resolvedTheme } = useTheme();
  const paused = useMotionPaused();
  const reduced = useReducedMotion();
  const live = useRef<{ theme: string | undefined; reduced: boolean }>({
    theme: undefined,
    reduced: false,
  });

  useEffect(() => {
    live.current = { theme: resolvedTheme, reduced };
    kickRef.current();
  }, [resolvedTheme, paused, reduced]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let raf = 0;
    let last = 0;
    let time = 0;
    let angle: number | null = null;
    let exposure = 0;
    let spin = 0;
    let inView = true;
    let engaged = true;

    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      const { theme, reduced: still } = live.current;
      // Until next-themes resolves, stay on night so the canvas never flashes a day sky.
      if (!theme) {
        if (angle === null) angle = ON_WORDS - INTRO_LEAD;
        publish(0, angle, 0, still);
        lightWords(section, angle, 1);
        if (inView && !document.hidden) raf = requestAnimationFrame(frame);
        return;
      }
      // The theme is the only switch: night = lamp on, day = lamp off and sun up.
      const target = theme === "light" ? 1 : 0;
      // Read from storage so a pause click lands this frame, not after React re-renders.
      const paused = getMotionPaused();

      if (angle === null) {
        angle = still || paused ? ON_WORDS : ON_WORDS - INTRO_LEAD;
        exposure = target;
        spin = 1;
      }

      if (still) {
        angle = ON_WORDS;
        exposure = target;
        publish(0, angle, exposure, true);
        lightWords(section, angle, 1 - exposure);
        return;
      }

      exposure += (target - exposure) * (1 - Math.exp(-dt * DUSK_RATE));
      if (Math.abs(target - exposure) < 0.002) exposure = target;

      if (paused) {
        // Freeze the sea; the beam settles on the words and stays.
        angle += wrap(ON_WORDS - angle) * (1 - Math.exp(-dt * 1.8));
      } else {
        time += dt;
        spin += ((engaged ? 1 : 0) - spin) * (1 - Math.exp(-dt * 1.6));
        const boost = 1 + INTRO_BOOST * Math.exp(-time / INTRO_EASE);
        angle += OMEGA * spin * boost * dt;
      }

      publish(time, angle, exposure, false);
      lightWords(section, angle, 1 - exposure);
      // Paused and settled: nothing left to draw until something changes.
      const settled =
        paused && exposure === target && Math.abs(wrap(ON_WORDS - angle)) < 0.001;
      if (inView && !document.hidden && !settled) raf = requestAnimationFrame(frame);
    };

    const kick = () => {
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };
    kickRef.current = kick;

    const view = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        engaged = entry.intersectionRatio >= 0.4;
        if (inView) kick();
      },
      { threshold: [0, 0.4] },
    );
    view.observe(section);

    const onVisibility = () => {
      if (!document.hidden) kick();
    };
    document.addEventListener("visibilitychange", onVisibility);

    kick();
    return () => {
      cancelAnimationFrame(raf);
      kickRef.current = () => {};
      view.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || reduced) return;

    const publishJourney = () => {
      const rect = track.getBoundingClientRect();
      const travel = Math.max(1, track.offsetHeight - window.innerHeight);
      const raw = Math.min(1, Math.max(0, -rect.top / travel));
      shoreClock.journey = raw;
      setProgress(raw);
      const root = document.documentElement;
      if (raw > 0.28) root.dataset.shore = "night";
      else delete root.dataset.shore;
    };

    publishJourney();
    window.addEventListener("scroll", publishJourney, { passive: true });
    window.addEventListener("resize", publishJourney);
    return () => {
      window.removeEventListener("scroll", publishJourney);
      window.removeEventListener("resize", publishJourney);
      shoreClock.journey = 0;
      delete document.documentElement.dataset.shore;
    };
  }, [reduced]);

  const exit = reduced ? 0 : shoreSmooth(0.02, 0.34, progress);
  const pathsIn = reduced ? 0 : shoreSmooth(0.72, 0.92, progress);
  const cue = reduced ? 0 : 1 - shoreSmooth(0.01, 0.08, progress);
  const said = reduced ? 0 : shoreSmooth(0.36, 0.46, progress) * (1 - shoreSmooth(0.6, 0.7, progress));

  return (
    <>
      <div
        ref={trackRef}
        data-shore-track
        className={reduced ? undefined : "relative h-[320vh]"}
      >
        <section
          ref={sectionRef}
          aria-label="Introduction"
          className={`relative isolate flex flex-col overflow-hidden bg-[#0e2c4c] ${
            reduced
              ? "h-svh min-h-[36rem]"
              : "sticky top-0 h-svh min-h-[36rem]"
          }`}
        >
          <ShoreView />
          {/* Cover matches settled night fog so the first paint is not a brighter sky. */}
          <div aria-hidden className="shore-dawn pointer-events-none absolute inset-0 z-[5] bg-[#0e2c4c]" />          {reduced ? (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[22%] bg-[linear-gradient(180deg,transparent_0%,var(--paper)_100%)]"
            />
          ) : null}

          <div
            className="pointer-events-none absolute inset-x-0 top-0 z-10 pt-[max(5.75rem,14vh)]"
            style={
              reduced
                ? undefined
                : {
                    transform: `translate3d(${-exit * 110}%, 0, 0)`,
                    opacity: 1 - shoreSmooth(0.18, 0.38, progress),
                  }
            }
            inert={reduced || progress < 0.35 ? undefined : true}
          >
            {/* Anchored in the sky band so the lede never drops into the water. */}
            <div className="room pointer-events-auto">
              <div className="shore-lede mr-auto max-w-[52rem] text-left">{children}</div>
            </div>
          </div>

          {reduced ? null : (
            <div
              className="room pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-end pb-[max(env(safe-area-inset-bottom),1.25rem)]"
              style={{
                transform: `translate3d(${-exit * 110}%, 0, 0)`,
                opacity: 1 - shoreSmooth(0.18, 0.38, progress),
              }}
              // Same window as the lede: live on landfall, inert once the path begins.
              inert={progress < 0.35 ? undefined : true}
            >
              <button
                type="button"
                onClick={() => setMotionPaused(!paused)}
                aria-pressed={paused}
                aria-label={paused ? "Play motion" : "Pause motion"}
                title={paused ? "Play motion" : "Pause motion"}
                className="pointer-events-auto inline-flex size-9 items-center justify-center rounded-full border border-[#f4f1ea]/30 bg-[rgb(8_14_18/0.28)] text-[#f4f1ea]/80 backdrop-blur-sm transition-colors hover:border-[#f4f1ea]/60 hover:text-white"
              >
                <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden>
                  {paused ? (
                    <path d="M2.5 1.2 8.6 5 2.5 8.8z" fill="currentColor" />
                  ) : (
                    <path d="M2.5 1.5v7M7.5 1.5v7" stroke="currentColor" strokeWidth="1.4" />
                  )}
                </svg>
              </button>
            </div>
          )}

          {reduced || !interlude ? null : (
            <div
              aria-hidden={said < 0.05}
              className="room pointer-events-none absolute inset-x-0 top-[max(7rem,20vh)] z-10 text-left"
              style={{
                opacity: said,
                transform: `translate3d(0, ${(1 - said) * 2}rem, 0)`,
                filter: `blur(${((1 - said) * 6).toFixed(2)}px)`,
              }}
            >
              {interlude}
            </div>
          )}

          {reduced ? null : (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-center pb-[max(env(safe-area-inset-bottom),1.5rem)]"
              style={{ opacity: cue }}
            >
              <div className="flex flex-col items-center gap-2.5">
                <span className="font-mono text-[0.625rem] uppercase tracking-[0.28em] text-[#f4f1ea]/80">
                  Scroll to sail
                </span>
                <span className="shore-cue relative block h-10 w-px overflow-hidden bg-[#f4f1ea]/25" />
              </div>
            </div>
          )}

          {reduced ? null : (
            <div
              className="absolute inset-0 z-20"
              style={{
                opacity: pathsIn,
                transform: `translate3d(0, ${(1 - pathsIn) * 24}vh, 0)`,
                pointerEvents: pathsIn > 0.55 ? "auto" : "none",
              }}
              inert={progress < 0.74 ? true : undefined}
            >
              <Pathways overlay />
            </div>
          )}
        </section>
      </div>
      {reduced ? <Pathways /> : null}
    </>
  );
}
