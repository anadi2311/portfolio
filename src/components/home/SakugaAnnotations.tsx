"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ARMOR_STAGES, type ArmorPartId } from "@/data/armor";
import { sakugaClock } from "./sakuga-clock";

type CalloutSpec = {
  id: ArmorPartId;
  side: "left" | "right";
};

const CALLOUT_SPECS: readonly CalloutSpec[] = [
  { id: "pauldrons", side: "left" },
  { id: "gauntlets", side: "left" },
  { id: "greaves", side: "left" },
  { id: "visor", side: "right" },
  { id: "chest", side: "right" },
  { id: "core", side: "right" },
];

/**
 * Pure monochrome SVG + clickable lesson callouts anchored directly to each
 * attaching 3D armor piece. Updates via direct DOM refs on active R3F frames.
 */
export function SakugaAnnotations() {
  const containerRef = useRef<HTMLDivElement>(null);
  const lineRefs = useRef<Record<string, SVGPathElement | null>>({});
  const pinRefs = useRef<Record<string, SVGRectElement | null>>({});
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  useEffect(() => {
    const update = () => {
      const box = containerRef.current;
      if (!box) return;
      const w = box.clientWidth;
      const h = box.clientHeight;
      if (w <= 0 || h <= 0) return;

      const compact = w < 640;
      const cx = w * 0.5;
      const elbowOffset = compact ? Math.min(w * 0.16, 62) : Math.min(w * 0.22, 235);
      const minSpacing = compact ? 44 : 48;

      const sideItems = (side: "left" | "right") => {
        const list = CALLOUT_SPECS.filter((c) => c.side === side)
          .map((spec) => {
            const st = sakugaClock.anchors[spec.id];
            return {
              ...spec,
              st,
              ax: st.x * w,
              ay: Math.max(110, Math.min(h - 46, st.y * h)),
              ly: Math.max(118, Math.min(h - 52, st.y * h)),
            };
          })
          .sort((a, b) => a.ay - b.ay);

        for (let i = 1; i < list.length; i++) {
          if (list[i].ly - list[i - 1].ly < minSpacing) {
            list[i].ly = list[i - 1].ly + minSpacing;
          }
        }
        return list;
      };

      const all = [...sideItems("left"), ...sideItems("right")];
      for (const item of all) {
        const lineEl = lineRefs.current[item.id];
        const pinEl = pinRefs.current[item.id];
        const linkEl = linkRefs.current[item.id];
        if (!lineEl || !pinEl || !linkEl) continue;

        const { visible, lock, active } = item.st;
        if (!visible || lock <= 0.02) {
          lineEl.style.opacity = "0";
          pinEl.style.opacity = "0";
          linkEl.style.opacity = "0";
          linkEl.style.pointerEvents = "none";
          linkEl.tabIndex = -1;
          continue;
        }

        const dir = item.side === "left" ? -1 : 1;
        const rawEndX =
          item.side === "left"
            ? Math.min(item.ax - (compact ? 18 : 56), cx - elbowOffset)
            : Math.max(item.ax + (compact ? 18 : 56), cx + elbowOffset);

        const minSideRoom = compact ? 98 : 180;
        const endX =
          item.side === "left"
            ? Math.max(minSideRoom, Math.min(item.ax - 12, rawEndX))
            : Math.min(w - minSideRoom, Math.max(item.ax + 12, rawEndX));

        const drawT = Math.min(1, lock);
        const curEndX = item.ax + (endX - item.ax) * drawT;
        const curY = item.ay + (item.ly - item.ay) * drawT;

        const d =
          Math.abs(item.ay - curY) < 4
            ? `M ${item.ax.toFixed(1)} ${item.ay.toFixed(1)} L ${curEndX.toFixed(1)} ${curY.toFixed(1)}`
            : `M ${item.ax.toFixed(1)} ${item.ay.toFixed(1)} L ${(item.ax + dir * (compact ? 12 : 24)).toFixed(1)} ${curY.toFixed(1)} L ${curEndX.toFixed(1)} ${curY.toFixed(1)}`;

        lineEl.setAttribute("d", d);
        pinEl.setAttribute("x", (item.ax - 2).toFixed(1));
        pinEl.setAttribute("y", (item.ay - 2).toFixed(1));

        const labelAlpha = Math.max(0, (drawT - 0.18) / 0.82);
        const op = active ? 0.96 : 0.72;
        lineEl.style.opacity = (drawT * (active ? 0.75 : 0.42)).toFixed(3);
        pinEl.style.opacity = (drawT * op).toFixed(3);

        linkEl.style.opacity = (labelAlpha * op).toFixed(3);
        const interactive = visible && lock > 0.35 && sakugaClock.flight < 0.08;
        linkEl.style.pointerEvents = interactive ? "auto" : "none";
        linkEl.tabIndex = interactive ? 0 : -1;

        linkEl.style.top = `${curY.toFixed(1)}px`;
        if (item.side === "left") {
          linkEl.style.right = `${Math.max(12, w - endX + 6).toFixed(1)}px`;
          linkEl.style.left = "auto";
          linkEl.style.maxWidth = compact ? `${Math.max(76, endX - 16).toFixed(0)}px` : "none";
        } else {
          linkEl.style.left = `${Math.max(12, endX + 6).toFixed(1)}px`;
          linkEl.style.right = "auto";
          linkEl.style.maxWidth = compact ? `${Math.max(76, w - endX - 16).toFixed(0)}px` : "none";
        }
      }
    };

    update();
    sakugaClock.listeners.add(update);
    window.addEventListener("resize", update);
    return () => {
      sakugaClock.listeners.delete(update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
    >
      <svg aria-hidden className="absolute inset-0 h-full w-full">
        {CALLOUT_SPECS.map((spec) => (
          <g key={spec.id}>
            <path
              ref={(el) => {
                lineRefs.current[spec.id] = el;
              }}
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              className="text-ink"
              style={{ opacity: 0 }}
            />
            <rect
              ref={(el) => {
                pinRefs.current[spec.id] = el;
              }}
              width="4"
              height="4"
              fill="currentColor"
              className="text-ink"
              style={{ opacity: 0 }}
            />
          </g>
        ))}
      </svg>

      {ARMOR_STAGES.map((stage) => {
        const spec = CALLOUT_SPECS.find((s) => s.id === stage.id);
        const alignRight = spec?.side === "left";
        return (
          <Link
            key={stage.id}
            href={stage.href}
            ref={(el) => {
              linkRefs.current[stage.id] = el;
            }}
            aria-label={`${stage.code} ${stage.discipline}`}
            className={`group absolute -translate-y-1/2 rounded-[2px] py-0.5 font-mono text-[0.5625rem] uppercase leading-[1.25] tracking-[0.1em] text-ink transition-opacity duration-150 hover:!opacity-100 focus-visible:outline focus-visible:outline-1 focus-visible:outline-ink sm:text-[0.6875rem] sm:tracking-[0.16em] ${
              alignRight ? "text-right" : "text-left"
            }`}
            style={{ opacity: 0, pointerEvents: "none" }}
          >
            <span className="block text-[0.5rem] text-ink-3 transition-colors group-hover:text-ink sm:text-[0.5625rem]">
              {stage.code}
            </span>
            <span className="hidden items-center gap-1.5 whitespace-nowrap group-hover:underline group-hover:decoration-ink/40 group-hover:underline-offset-4 sm:inline-flex">
              {alignRight ? (
                <span aria-hidden className="opacity-0 transition-opacity group-hover:opacity-100">
                  ←
                </span>
              ) : null}
              <span>{stage.discipline}</span>
              {!alignRight ? (
                <span aria-hidden className="opacity-0 transition-opacity group-hover:opacity-100">
                  →
                </span>
              ) : null}
            </span>
            <span className="block underline-offset-4 group-hover:underline sm:hidden">
              {stage.shortLabel}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
