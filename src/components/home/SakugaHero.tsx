"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef } from "react";
import { useReducedMotion } from "@/lib/beam";
import { Pathways } from "./Pathways";
import { SakugaAnnotations } from "./SakugaAnnotations";
import { sakugaClock, wakeSakuga } from "./sakuga-clock";

const SakugaStage = dynamic(
  () => import("./SakugaStage").then((mod) => mod.SakugaStage),
  { ssr: false }
);

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

type SunburstRay = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  w: number;
};

export function SakugaHero() {
  const trackRef = useRef<HTMLDivElement>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLSpanElement>(null);
  const closingRef = useRef<HTMLDivElement>(null);
  const flightBurstRef = useRef<SVGSVGElement>(null);

  const reduced = useReducedMotion();

  // Isotropic monochrome radial sunburst rays centered at (0, 0) in a 220vmax square SVG,
  // dynamically locked to the flying minifigure's exact projected 3D torso position!
  const sunburstRays = useMemo<SunburstRay[]>(() => {
    const count = 36;
    const rays: SunburstRay[] = [];
    const round = (n: number) => Number(n.toFixed(2));
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + (i % 2 === 0 ? 0.02 : -0.02);
      const rIn = 12 + (i % 3) * 4;
      const rOut = 98;
      rays.push({
        x1: round(Math.cos(a) * rIn),
        y1: round(Math.sin(a) * rIn),
        x2: round(Math.cos(a) * rOut),
        y2: round(Math.sin(a) * rOut),
        w: i % 4 === 0 ? 0.34 : i % 2 === 0 ? 0.18 : 0.1,
      });
    }
    return rays;
  }, []);

  useEffect(() => {
    sakugaClock.reduced = reduced;
    if (reduced) {
      sakugaClock.targetProgress = 1;
      sakugaClock.progress = 1;
      sakugaClock.flight = 1;
    }
    wakeSakuga();
  }, [reduced]);

  useEffect(() => {
    const syncTypography = () => {
      const p = reduced ? 1 : clamp01(sakugaClock.progress);
      const fly = reduced ? 1 : clamp01(sakugaClock.flight);

      if (introRef.current) {
        const introOp = reduced ? 0 : 1 - clamp01((p - 0.02) / 0.1);
        introRef.current.style.opacity = introOp.toFixed(3);
      }

      if (cueRef.current) {
        const cueOp = reduced ? 0 : 1 - clamp01(p / 0.06);
        cueRef.current.style.opacity = cueOp.toFixed(3);
      }

      if (railRef.current) {
        const enterOp = clamp01((p - 0.1) / 0.05);
        const exitOp = 1 - clamp01((p - 0.87) / 0.04);
        railRef.current.style.opacity = (reduced ? 0 : Math.min(enterOp, exitOp)).toFixed(3);
      }

      if (progressBarRef.current) {
        const norm = clamp01((p - 0.1) / 0.78);
        progressBarRef.current.style.transform = `scaleX(${norm.toFixed(4)})`;
      }

      // Closing lockup shows cleanly over standing armored pose, then fades out cleanly as hero climbs to top sky above Tracks
      if (closingRef.current) {
        const enterOp = clamp01((p - 0.77) / 0.05);
        const exitOp = 1 - clamp01((p - 0.89) / 0.05);
        closingRef.current.style.opacity = (reduced ? 0 : Math.min(enterOp, exitOp)).toFixed(3);
      }

      if (flightBurstRef.current) {
        flightBurstRef.current.style.opacity = (fly * 0.24).toFixed(3);
        flightBurstRef.current.style.left = `${(sakugaClock.flightCenterX * 100).toFixed(2)}%`;
        flightBurstRef.current.style.top = `${(sakugaClock.flightCenterY * 100).toFixed(2)}%`;
      }
    };

    const syncScroll = () => {
      if (reduced) {
        sakugaClock.targetProgress = 1;
        syncTypography();
        wakeSakuga();
        return;
      }
      const track = trackRef.current;
      const runway = runwayRef.current;
      if (!track || !runway) return;
      const rect = track.getBoundingClientRect();
      const travel = Math.max(1, runway.offsetHeight);
      sakugaClock.targetProgress = clamp01(-rect.top / travel);
      wakeSakuga();
    };

    // Window-level pointer tracking so hovering either track card below steers the flying hero's gaze!
    const onPointerMove = (e: PointerEvent) => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      sakugaClock.pointerX = Math.max(-1, Math.min(1, (e.clientX / w) * 2 - 1));
      sakugaClock.pointerY = Math.max(-1, Math.min(1, (e.clientY / h) * 2 - 1));
      wakeSakuga();
    };

    const onPointerLeave = () => {
      sakugaClock.pointerX = 0;
      sakugaClock.pointerY = 0;
      wakeSakuga();
    };

    const observer =
      trackRef.current && typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            ([entry]) => {
              sakugaClock.inView = entry?.isIntersecting ?? true;
              if (sakugaClock.inView) wakeSakuga();
            },
            { threshold: 0 }
          )
        : null;

    if (observer && trackRef.current) {
      observer.observe(trackRef.current);
    }

    const onVisibility = () => {
      if (!document.hidden && sakugaClock.inView) wakeSakuga();
    };

    sakugaClock.listeners.add(syncTypography);
    syncScroll();
    syncTypography();

    window.addEventListener("scroll", syncScroll, { passive: true });
    window.addEventListener("resize", syncScroll);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      sakugaClock.listeners.delete(syncTypography);
      observer?.disconnect();
      window.removeEventListener("scroll", syncScroll);
      window.removeEventListener("resize", syncScroll);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reduced]);

  return (
    <div ref={trackRef} data-sakuga-track className="relative">
      {/* Sticky full-viewport 3D stage stays pinned as compact Tracks rise beneath the flying hero */}
      <section
        aria-label="Production armor transformation"
        className={
          reduced
            ? "relative h-[38svh] min-h-[16rem] w-full overflow-hidden bg-paper"
            : "sticky top-0 h-svh w-full overflow-hidden bg-paper"
        }
      >
        <div className="absolute inset-0">
          <SakugaStage reduced={reduced} />
        </div>

        {/* Pure monochrome radial sunburst rays locked pixel-for-pixel to the flying hero's projected center */}
        <svg
          ref={flightBurstRef}
          aria-hidden
          viewBox="-100 -100 200 200"
          className="pointer-events-none absolute text-ink"
          style={{
            left: "50%",
            top: "28%",
            width: "220vmax",
            height: "220vmax",
            transform: "translate(-50%, -50%)",
            opacity: reduced ? 0.24 : 0,
            maskImage: "radial-gradient(circle at 50% 50%, transparent 7%, black 22%)",
            WebkitMaskImage: "radial-gradient(circle at 50% 50%, transparent 7%, black 22%)",
          }}
        >
          {sunburstRays.map((ray, idx) => (
            <line
              key={idx}
              x1={ray.x1}
              y1={ray.y1}
              x2={ray.x2}
              y2={ray.y2}
              stroke="currentColor"
              strokeWidth={ray.w}
            />
          ))}
        </svg>

        {/* Clickable 3D-projected discipline callout links */}
        <SakugaAnnotations />

        {/* Opening centered headline */}
        <div
          ref={introRef}
          className="pointer-events-none absolute inset-x-0 top-[5.85rem] z-10 px-6 text-center sm:top-[5.25rem]"
          style={{ opacity: reduced ? 0 : 1 }}
        >
          <h1 className="mx-auto max-w-[38rem] font-display text-[clamp(1.75rem,5.2vw,3.25rem)] font-normal leading-[1.02] tracking-[-0.025em] text-ink">
            Vibe coding gets you a demo.
            <span className="mt-1 block italic text-ink-2">Production takes armor.</span>
          </h1>
        </div>

        {/* Standing armored lockup (fades out cleanly before hero rises into top sky above Tracks) */}
        <div
          ref={closingRef}
          className="pointer-events-none absolute inset-x-0 top-[5.85rem] z-10 px-6 text-center sm:top-[5.25rem]"
          style={{ opacity: 0 }}
        >
          <p className="mx-auto max-w-[32rem] font-display text-[clamp(1.85rem,5.2vw,3.35rem)] font-normal leading-[1.02] tracking-[-0.025em] text-ink">
            Armored <span className="italic text-ink-2">for production.</span>
          </p>
        </div>

        {/* Opening scroll whisper at bottom-center */}
        <div
          ref={cueRef}
          className="pointer-events-none absolute inset-x-0 bottom-[max(env(safe-area-inset-bottom),1.5rem)] z-10 flex flex-col items-center gap-2"
          style={{ opacity: reduced ? 0 : 1 }}
        >
          <span className="font-mono text-[0.625rem] uppercase tracking-[0.26em] text-ink-3">
            Scroll
          </span>
          <span aria-hidden className="block h-5 w-px bg-ink/30" />
        </div>

        {/* Minimal 1px monochrome progress hairline mid-orbit */}
        <div
          ref={railRef}
          className="pointer-events-none absolute inset-x-0 bottom-[max(env(safe-area-inset-bottom),1.5rem)] z-10 flex justify-center"
          style={{ opacity: 0 }}
        >
          <span aria-hidden className="relative block h-px w-24 overflow-hidden bg-ink/15">
            <span
              ref={progressBarRef}
              className="absolute inset-0 origin-left bg-ink"
              style={{ transform: "scaleX(0)" }}
            />
          </span>
        </div>
      </section>

      {/* Scroll runway driving p: 0 -> 1 before compact Tracks dock below flying hero */}
      {reduced ? null : (
        <div
          ref={runwayRef}
          data-sakuga-runway
          aria-hidden
          className="pointer-events-none h-[340vh] lg:h-[380vh]"
        />
      )}

      {/* Compact Two Ways In section docked right underneath the upper-sky flying hero */}
      <div
        className={
          reduced
            ? "relative z-20 bg-paper pt-4"
            : "relative z-20 -mt-[42svh] bg-[linear-gradient(180deg,transparent_0%,var(--paper)_4rem,var(--paper)_100%)] pt-10 md:-mt-[60svh] md:pt-12"
        }
      >
        <Pathways compact />
      </div>
    </div>
  );
}
