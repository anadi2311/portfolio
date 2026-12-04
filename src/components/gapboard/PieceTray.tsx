"use client";

import { useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { BoardGap } from "./GapBoard";
import { bounds, inset, outline, roundedPath } from "./geometry";
import { SLOTS, assignSlots } from "./layout";

const MINI = 13;

/** A piece's silhouette at tray scale, normalised to its own box. */
function miniShape(slotId: string) {
  const poly = inset(outline(SLOTS[slotId].cells), MINI, 0.9);
  const b = bounds(poly);
  const shifted = poly.map((p) => ({ x: p.x - b.x + 1, y: p.y - b.y + 1 }));
  return { d: roundedPath(shifted, 1.8), w: b.w + 2, h: b.h + 2 };
}

/** The slug of the open pocket under a screen point, read through the 3D scene. */
function pocketAt(x: number, y: number): string | null {
  for (const el of document.elementsFromPoint(x, y)) {
    const slug = (el as Element).getAttribute?.("data-gap");
    if (slug) return slug;
  }
  return null;
}

type Drag = { slug: string; x: number; y: number; dx: number; dy: number };

export function PieceTray({
  gaps,
  all,
  onHover,
  onPlace,
  armed,
  onArm,
}: {
  /** Pieces still in the tray. */
  gaps: BoardGap[];
  /** Every board gap, so slots stay stable as the tray empties. */
  all: BoardGap[];
  onHover: (slug: string | null) => void;
  /** Called with the piece and the pocket it was dropped on. */
  onPlace: (piece: string, pocket: string) => void;
  /** A piece picked up by click or keyboard, waiting for a pocket to be clicked. */
  armed: string | null;
  onArm: (slug: string | null) => void;
}) {
  const slots = useMemo(() => assignSlots(all.map((g) => g.slug)), [all]);
  const [drag, setDrag] = useState<Drag | null>(null);
  const moved = useRef(false);

  const start = (e: React.PointerEvent<HTMLButtonElement>, slug: string) => {
    if (e.button !== 0) return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.setPointerCapture(e.pointerId);
    moved.current = false;
    setDrag({ slug, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top });
  };
  const move = (e: React.PointerEvent) => {
    if (!drag) return;
    if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 4) moved.current = true;
    setDrag({ ...drag, x: e.clientX, y: e.clientY });
    onHover(pocketAt(e.clientX, e.clientY));
  };
  const end = (e: React.PointerEvent) => {
    if (!drag) return;
    const pocket = pocketAt(e.clientX, e.clientY);
    const slug = drag.slug;
    setDrag(null);
    onHover(null);
    if (pocket) onPlace(slug, pocket);
    else if (!moved.current) onArm(armed === slug ? null : slug);
  };

  const ghost = drag ? all.find((g) => g.slug === drag.slug) : undefined;

  return (
    <div className="panel px-3.5 pb-3.5 pt-3">
      <div className="flex items-center justify-between font-mono text-[0.625rem] uppercase tracking-[0.14em] text-ink-3">
        <span>Parts tray · {gaps.length} left</span>
        <span>{armed ? "Now click its gap" : "Drag a piece into its gap"}</span>
      </div>
      <ul className="mt-3 grid grid-cols-4 gap-1.5" aria-label="Pieces">
        {gaps.map((g) => {
          const shape = miniShape(slots.get(g.slug)!);
          const amber = g.track === "product";
          return (
            <li key={g.slug}>
              <button
                type="button"
                onPointerDown={(e) => start(e, g.slug)}
                onPointerMove={move}
                onPointerUp={end}
                onPointerCancel={() => {
                  setDrag(null);
                  onHover(null);
                }}
                aria-label={`${g.piece}, lesson ${g.code}. Drag onto the gap it fills, or select it and click a gap.`}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onArm(armed === g.slug ? null : g.slug);
                  }
                }}
                aria-pressed={armed === g.slug}
                className={`gb-chip group flex w-full touch-none select-none flex-col items-center gap-1.5 rounded-lg px-1.5 pb-1.5 pt-2 text-center transition-[opacity,box-shadow,transform] duration-200 ${
                  drag?.slug === g.slug ? "opacity-30" : "hover:-translate-y-px"
                } ${armed === g.slug ? "ring-1 ring-lamp" : ""}`}
                style={{ cursor: drag ? "grabbing" : "grab" }}
              >
                <svg
                  width={shape.w}
                  height={shape.h}
                  viewBox={`0 0 ${shape.w} ${shape.h}`}
                  aria-hidden
                  className="h-6 w-auto shrink-0"
                  style={{ maxWidth: 52 }}
                >
                  <path d={shape.d} className={amber ? "gb-chip-amber" : "gb-chip-steel"} />
                </svg>
                <span className="block w-full truncate text-[0.6875rem] font-medium leading-4 tracking-[-0.01em] text-ink">
                  {g.piece}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {ghost && drag
        ? createPortal(
            <div
              aria-hidden
              className="pointer-events-none fixed z-[100] flex items-center gap-2 rounded-lg px-2.5 py-1.5 shadow-[0_18px_40px_-12px_rgb(0_0_0/0.6)]"
              style={{
                left: drag.x - drag.dx,
                top: drag.y - drag.dy,
                background: ghost.track === "product" ? "var(--lamp)" : "var(--ink)",
                color: ghost.track === "product" ? "#1a1104" : "var(--paper)",
                transform: "rotate(-3deg) scale(1.04)",
              }}
            >
              <span className="text-[0.8125rem] font-semibold tracking-[-0.01em]">{ghost.piece}</span>
              <span className="font-mono text-[0.5625rem] opacity-70">{ghost.code}</span>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
