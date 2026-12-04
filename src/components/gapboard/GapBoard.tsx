"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { projectedBounds, type Camera } from "./camera";
import { faceNormal, lit, roundedPath, wallTransform, type Edge, type Pt } from "./geometry";
import {
  BAR_H,
  BOARD_H,
  BOARD_W,
  COLS,
  DEPTH,
  GRID,
  POCKET_INSET,
  ROWS,
  SLAB,
  STATUS_CELL,
  UNIT,
  assignSlots,
  platePath,
  slotGeometry,
  wrap,
  type SlotGeometry,
} from "./layout";
import "./gapboard.css";

export type BoardGap = {
  slug: string;
  href: string;
  code: string;
  title: string;
  track: "product" | "engineering";
  symptom: string;
  piece: string;
  fix: string;
  nudge: string;
  readTime: string;
};

type Status = "empty" | "falling" | "seated" | "lifting";

/** Three-quarter view: tilted away, turned a little toward the copy on the left. */
const BASE_RX = 49;
const BASE_RZ = -16;
const PERSPECTIVE = 2600;
/** Key light from the front-left of the board, in board space (unit vector). */
const TO_LIGHT: Pt = { x: -0.55, y: 0.835 };
export const DROP_MS = 760;
const LAND_AT = 0.68;

const corners = [
  { x: 0, y: 0, z: 0 },
  { x: BOARD_W, y: 0, z: 0 },
  { x: BOARD_W, y: BOARD_H, z: 0 },
  { x: 0, y: BOARD_H, z: 0 },
  { x: 0, y: BOARD_H, z: -SLAB },
  { x: BOARD_W, y: BOARD_H, z: -SLAB },
  { x: 0, y: 0, z: -SLAB },
];

/** Deterministic jitter so each piece tumbles its own way, the same on every visit. */
function jitter(seed: number, n: number) {
  const s = Math.sin(seed * 12.9898 + n * 78.233) * 43758.5453;
  return s - Math.floor(s) - 0.5;
}

function Wall({
  edge,
  depth,
  shade,
  className,
}: {
  edge: Edge;
  depth: number;
  shade: number;
  className: string;
}) {
  const { width, transform } = wallTransform(edge);
  return (
    <div
      aria-hidden
      className={className}
      style={{ width, height: depth, transform, "--t": shade.toFixed(3) } as CSSProperties}
    />
  );
}

type Props = {
  gaps: BoardGap[];
  /** Slugs that should be in their pockets. The board animates the difference. */
  placed: ReadonlySet<string>;
  /** Highlighted gap (hovered in the list or on the board). */
  highlight?: string | null;
  /** A pocket that just refused a piece: it flashes. */
  alert?: string | null;
  reduced?: boolean;
  /** Pointer parallax on (off while scrolled away or reduced). */
  parallax?: boolean;
  onSeated?: (slug: string) => void;
  onLifted?: (slug: string) => void;
  onPocket?: (slug: string) => void;
  onPiece?: (slug: string) => void;
  onHover?: (slug: string | null) => void;
  className?: string;
};

export function GapBoard({
  gaps,
  placed,
  highlight = null,
  alert = null,
  reduced = false,
  parallax = true,
  onSeated,
  onLifted,
  onPocket,
  onPiece,
  onHover,
  className = "",
}: Props) {
  const uid = useId().replace(/[:«»]/g, "");
  const rootRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const shakeRef = useRef<HTMLDivElement>(null);
  const pieceRefs = useRef(new Map<string, HTMLDivElement>());
  const shadowRefs = useRef(new Map<string, HTMLDivElement>());
  const ringRefs = useRef(new Map<string, SVGPathElement>());
  const [fit, setFit] = useState<{ s: number; x: number; y: number; rx: number; rz: number } | null>(null);
  const [status, setStatus] = useState<Record<string, Status>>({});
  const statusRef = useRef(status);
  useLayoutEffect(() => {
    statusRef.current = status;
  }, [status]);

  const slots = useMemo(() => assignSlots(gaps.map((g) => g.slug)), [gaps]);
  const geo = useMemo(() => {
    const map = new Map<string, SlotGeometry>();
    for (const g of gaps) map.set(g.slug, slotGeometry(slots.get(g.slug)!));
    return map;
  }, [gaps, slots]);
  const plate = useMemo(() => {
    const statusPocket = roundedPath(
      [
        { x: GRID.x + STATUS_CELL[1] * UNIT + POCKET_INSET, y: GRID.y + STATUS_CELL[0] * UNIT + POCKET_INSET },
        { x: GRID.x + (STATUS_CELL[1] + 1) * UNIT - POCKET_INSET, y: GRID.y + STATUS_CELL[0] * UNIT + POCKET_INSET },
        { x: GRID.x + (STATUS_CELL[1] + 1) * UNIT - POCKET_INSET, y: GRID.y + (STATUS_CELL[0] + 1) * UNIT - POCKET_INSET },
        { x: GRID.x + STATUS_CELL[1] * UNIT + POCKET_INSET, y: GRID.y + (STATUS_CELL[0] + 1) * UNIT - POCKET_INSET },
      ],
      5,
    );
    return { d: platePath([...geo.values()].map((g) => g.pocketPath)), statusPocket };
  }, [geo]);

  const sealed = gaps.length > 0 && gaps.every((g) => status[g.slug] === "seated");

  // Fit the projected board into whatever box the page gives us. Narrow boxes get a flatter,
  // squarer camera so the board stays big on a phone.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const measure = () => {
      const { width, height } = root.getBoundingClientRect();
      if (!width || !height) return;
      const narrow = width < 640;
      const rx = narrow ? 32 : BASE_RX;
      const rz = narrow ? -5 : BASE_RZ;
      const cam: Camera = { rx, rz, perspective: PERSPECTIVE, w: BOARD_W, h: BOARD_H };
      const b = projectedBounds(cam, corners);
      const s = Math.min(width / b.w, height / b.h) * (narrow ? 1.02 : 0.97);
      setFit({ s, x: width / 2 - (b.x + b.w / 2) * s, y: height / 2 - (b.y + b.h / 2) * s, rx, rz });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    return () => ro.disconnect();
  }, []);

  // Pointer parallax: a few degrees of turn, eased, written straight to CSS variables.
  useEffect(() => {
    const world = worldRef.current;
    if (!world || reduced || !parallax) {
      world?.style.setProperty("--prx", "0");
      world?.style.setProperty("--prz", "0");
      return;
    }
    let raf = 0;
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    const tick = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      world.style.setProperty("--prx", (-y * 3.2).toFixed(3));
      world.style.setProperty("--prz", (x * 3.6).toFixed(3));
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      ty = (e.clientY / window.innerHeight) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [reduced, parallax]);

  const pending = useRef(new Set<string>());

  const land = useCallback(
    (slug: string) => {
      if (statusRef.current[slug] !== "falling") return;
      setStatus((s) => ({ ...s, [slug]: "seated" }));
      onSeated?.(slug);
    },
    [onSeated],
  );

  const drop = useCallback(
    (slug: string, el: HTMLDivElement) => {
      el.getAnimations().forEach((a) => a.cancel());
      const seed = gaps.findIndex((g) => g.slug === slug) + 1;
      const rx = jitter(seed, 1) * 38;
      const ry = jitter(seed, 2) * 30;
      const rz = jitter(seed, 3) * 26;
      const dy = -40 - jitter(seed, 4) * 40;
      const still = "translate3d(0px, 0px, 0.5px) rotateX(0deg) rotateY(0deg) rotateZ(0deg)";
      // Transform only: an opacity keyframe here would flatten the piece's walls into its face.
      const fall = el.animate(
        [
          {
            transform: `translate3d(0px, ${(dy - 220).toFixed(1)}px, 760px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) rotateZ(${rz.toFixed(1)}deg)`,
            easing: "cubic-bezier(0.47, 0, 0.84, 0.38)",
          },
          { transform: still, offset: LAND_AT, easing: "cubic-bezier(0.2, 0.7, 0.35, 1)" },
          {
            transform: `translate3d(0px, 0px, 8px) rotateX(${(rx * 0.05).toFixed(2)}deg) rotateY(${(ry * 0.05).toFixed(2)}deg) rotateZ(0deg)`,
            offset: 0.82,
            easing: "cubic-bezier(0.55, 0, 0.9, 0.45)",
          },
          { transform: still },
        ],
        { duration: DROP_MS },
      );
      shadowRefs.current.get(slug)?.animate(
        [
          { opacity: 0, transform: "scale(1.35)", easing: "cubic-bezier(0.5, 0, 0.9, 0.4)" },
          { opacity: 0.9, transform: "scale(1)", offset: LAND_AT },
          { opacity: 0.9, transform: "scale(1)" },
        ],
        { duration: DROP_MS },
      );
      ringRefs.current.get(slug)?.animate([{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 0 }], {
        duration: 700,
        delay: DROP_MS * LAND_AT - 30,
        easing: "ease-out",
      });
      shakeRef.current?.animate(
        [
          { transform: "translate(0, 0)" },
          { transform: "translate(0, 1.6px)" },
          { transform: "translate(0, -0.6px)" },
          { transform: "translate(0, 0)" },
        ],
        { duration: 200, delay: DROP_MS * LAND_AT - 10, easing: "ease-out" },
      );
      fall.onfinish = () => land(slug);
    },
    [gaps, land],
  );

  const lift = useCallback(
    (slug: string, index: number) => {
      const el = pieceRefs.current.get(slug);
      const done = () => {
        setStatus((s) => (s[slug] === "lifting" ? { ...s, [slug]: "empty" } : s));
        onLifted?.(slug);
      };
      if (!el) return done();
      el.getAnimations().forEach((a) => a.cancel());
      const anim = el.animate(
        [
          { transform: "translate3d(0px, 0px, 0px) rotateZ(0deg)" },
          { transform: `translate3d(0px, -520px, 900px) rotateZ(${(jitter(index, 5) * 24).toFixed(1)}deg)` },
        ],
        { duration: 460, delay: index * 22, easing: "cubic-bezier(0.5, 0, 0.75, 0)", fill: "forwards" },
      );
      anim.onfinish = done;
    },
    [onLifted],
  );

  // Turn intent (placed) into motion: drop newly placed pieces, lift removed ones.
  useEffect(() => {
    const current = statusRef.current;
    const next: Record<string, Status> = { ...current };
    const seatedNow: string[] = [];
    const liftedNow: string[] = [];
    const lifting: [string, number][] = [];
    let changed = false;
    gaps.forEach((g, index) => {
      const want = placed.has(g.slug);
      const st = current[g.slug] ?? "empty";
      if (want && (st === "empty" || st === "lifting")) {
        changed = true;
        if (reduced) {
          next[g.slug] = "seated";
          seatedNow.push(g.slug);
        } else {
          next[g.slug] = "falling";
          pending.current.add(g.slug);
        }
      } else if (!want && (st === "seated" || st === "falling")) {
        changed = true;
        pending.current.delete(g.slug);
        if (reduced) {
          next[g.slug] = "empty";
          liftedNow.push(g.slug);
        } else {
          next[g.slug] = "lifting";
          lifting.push([g.slug, index]);
        }
      }
    });
    if (!changed) return;
    statusRef.current = next;
    setStatus(next);
    lifting.forEach(([slug, index]) => lift(slug, index));
    seatedNow.forEach((slug) => onSeated?.(slug));
    liftedNow.forEach((slug) => onLifted?.(slug));
    // Keyed on intent only; statusRef carries the current motion state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placed, gaps, reduced]);

  // A piece mounts in the "falling" state; start its drop once its element exists.
  useLayoutEffect(() => {
    if (!pending.current.size) return;
    for (const slug of [...pending.current]) {
      const el = pieceRefs.current.get(slug);
      if (!el) continue;
      pending.current.delete(slug);
      drop(slug, el);
    }
  });

  return (
    <div
      ref={rootRef}
      className={`gb ${sealed ? "is-sealed" : ""} ${className}`}
      data-ready={fit ? "" : undefined}
      onPointerLeave={() => onHover?.(null)}
    >
      {/* Paint servers shared by the per-pocket floors (kept out of the 3D scene). */}
      <svg width="0" height="0" className="absolute" aria-hidden focusable="false">
        <defs>
          <radialGradient id={`${uid}-glow`} cx="0.5" cy="0.38" r="0.7">
            <stop offset="0" style={{ stopColor: "var(--gb-glow)", stopOpacity: 0.78 }} />
            <stop offset="0.35" style={{ stopColor: "var(--gb-glow)", stopOpacity: 0.34 }} />
            <stop offset="0.75" style={{ stopColor: "var(--gb-glow)", stopOpacity: 0.08 }} />
            <stop offset="1" style={{ stopColor: "var(--gb-glow)", stopOpacity: 0.02 }} />
          </radialGradient>
          <filter id={`${uid}-ao`} x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="4" />
          </filter>
        </defs>
      </svg>
      <div
        className="gb-fit"
        style={
          fit
            ? { transform: `translate(${fit.x.toFixed(1)}px, ${fit.y.toFixed(1)}px) scale(${fit.s.toFixed(4)})` }
            : undefined
        }
      >
        <div ref={shakeRef} className="gb-jolt">
        <div className="gb-stage" style={{ width: BOARD_W, height: BOARD_H, perspective: PERSPECTIVE }}>
          <div
            ref={worldRef}
            className="gb-world"
            style={{ width: BOARD_W, height: BOARD_H, "--rx": fit?.rx ?? BASE_RX, "--rz": fit?.rz ?? BASE_RZ } as CSSProperties}
          >
            <div className="gb-shake">
              {/* Contact shadow on the table. */}
              <div className="gb-contact" style={{ transform: `translateZ(${-SLAB - 1}px)` }} />

              {/* Slab sides: only the faces turned to the camera render. */}
              {(
                [
                  { a: { x: BOARD_W, y: 0 }, b: { x: 0, y: 0 } },
                  { a: { x: BOARD_W, y: BOARD_H }, b: { x: BOARD_W, y: 0 } },
                  { a: { x: 0, y: BOARD_H }, b: { x: BOARD_W, y: BOARD_H } },
                  { a: { x: 0, y: 0 }, b: { x: 0, y: BOARD_H } },
                ] as Edge[]
              ).map((e, i) => (
                <Wall key={i} edge={e} depth={SLAB} shade={lit(faceNormal(e), TO_LIGHT)} className="gb-side" />
              ))}

              {/* Pocket floors, DEPTH below the face: the glow and the symptom live here.
                  One small plane per pocket keeps Chrome's depth sorting honest while pieces move. */}
              {gaps.map((g) => {
                const s = geo.get(g.slug)!;
                const st = status[g.slug] ?? "empty";
                const b = s.box;
                const lines = wrap(g.symptom.toUpperCase(), s.label.w - 10, 5.6, 3);
                return (
                  <svg
                    key={g.slug}
                    className="gb-floor"
                    width={b.w}
                    height={b.h}
                    viewBox={`${b.x} ${b.y} ${b.w} ${b.h}`}
                    style={{ left: b.x, top: b.y, transform: `translateZ(${-DEPTH}px)` }}
                    aria-hidden
                  >
                    <g
                      className="gb-floor-pocket"
                      data-state={st}
                      data-hot={highlight === g.slug ? "" : undefined}
                      data-alert={alert === g.slug ? "" : undefined}
                    >
                      <path d={s.pocketPath} className="gb-floor-base" />
                      <path d={s.pocketPath} className="gb-floor-glow" fill={`url(#${uid}-glow)`} />
                      <path d={s.pocketPath} className="gb-floor-ao" filter={`url(#${uid}-ao)`} />
                      <text className="gb-floor-text" x={s.label.x + 6} y={s.label.y + 13}>
                        {lines.map((line, i) => (
                          <tspan key={i} x={s.label.x + 6} dy={i === 0 ? 0 : 11}>
                            {line}
                          </tspan>
                        ))}
                      </text>
                    </g>
                  </svg>
                );
              })}

              {/* Pocket walls, only while the pocket is open. */}
              {gaps.map((g) => {
                const st = status[g.slug] ?? "empty";
                if (st === "seated") return null;
                const s = geo.get(g.slug)!;
                return (
                  <div
                    key={g.slug}
                    className="gb-pocket"
                    data-hot={highlight === g.slug ? "" : undefined}
                    style={{ transform: "translateZ(-0.5px)" }}
                  >
                    {s.pocketWalls.map((e, i) => (
                      <Wall
                        key={i}
                        edge={e}
                        depth={DEPTH}
                        shade={lit(faceNormal(e), TO_LIGHT)}
                        className="gb-pocket-wall"
                      />
                    ))}
                  </div>
                );
              })}

              {/* The face: one machined plate with every pocket cut through it. */}
              <svg
                className="gb-plate"
                width={BOARD_W}
                height={BOARD_H}
                viewBox={`0 0 ${BOARD_W} ${BOARD_H}`}
                aria-hidden
              >
                <defs>
                  <linearGradient id={`${uid}-plate`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" style={{ stopColor: "var(--gb-plate-hi)" }} />
                    <stop offset="0.55" style={{ stopColor: "var(--gb-plate)" }} />
                    <stop offset="1" style={{ stopColor: "var(--gb-plate-lo)" }} />
                  </linearGradient>
                  <pattern id={`${uid}-brush`} width="240" height="3" patternUnits="userSpaceOnUse">
                    <rect width="240" height="1" y="0" style={{ fill: "var(--gb-brush)" }} />
                  </pattern>
                  <filter id={`${uid}-halo`} x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="7" />
                  </filter>
                  <filter id={`${uid}-noise`} x="0" y="0" width="100%" height="100%">
                    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" result="n" />
                    <feColorMatrix
                      in="n"
                      type="matrix"
                      values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.09 0"
                    />
                  </filter>
                  <clipPath id={`${uid}-clip`}>
                    <path d={plate.d} clipRule="evenodd" />
                  </clipPath>
                  <linearGradient id={`${uid}-rim`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" style={{ stopColor: "var(--gb-rim)" }} />
                    <stop offset="1" style={{ stopColor: "var(--gb-rim)", stopOpacity: 0.15 }} />
                  </linearGradient>
                </defs>

                {/* Red light spilling out of each open pocket. */}
                <g filter={`url(#${uid}-halo)`}>
                  {gaps.map((g) => (
                    <path
                      key={g.slug}
                      d={geo.get(g.slug)!.pocketPath}
                      className="gb-halo"
                      data-state={status[g.slug] ?? "empty"}
                    />
                  ))}
                </g>

                <path d={plate.d} fillRule="evenodd" fill={`url(#${uid}-plate)`} />
                <g clipPath={`url(#${uid}-clip)`}>
                  <rect width={BOARD_W} height={BOARD_H} fill={`url(#${uid}-brush)`} />
                  <rect width={BOARD_W} height={BOARD_H} filter={`url(#${uid}-noise)`} />
                </g>

                {/* Outer chamfer. */}
                <path
                  d={`M14 0.5 H${BOARD_W - 14} Q${BOARD_W - 0.5} 0.5 ${BOARD_W - 0.5} 14 V${BOARD_H - 14} Q${BOARD_W - 0.5} ${BOARD_H - 0.5} ${BOARD_W - 14} ${BOARD_H - 0.5} H14 Q0.5 ${BOARD_H - 0.5} 0.5 ${BOARD_H - 14} V14 Q0.5 0.5 14 0.5 Z`}
                  fill="none"
                  stroke={`url(#${uid}-rim)`}
                  strokeWidth="1"
                />

                {/* Pocket rims: a lit edge where the cutter broke through. */}
                {gaps.map((g) => (
                  <path key={g.slug} d={geo.get(g.slug)!.pocketPath} className="gb-rim" />
                ))}

                {/* Browser chrome, engraved. */}
                <g className="gb-chrome">
                  {[0, 1, 2].map((i) => (
                    <g key={i}>
                      <circle cx={26 + i * 18} cy={BAR_H / 2} r="5.5" className="gb-dimple" />
                      <circle cx={26 + i * 18} cy={BAR_H / 2} r="2.4" className={`gb-dimple-tint gb-dimple-${i}`} />
                    </g>
                  ))}
                  <rect x="92" y={BAR_H / 2 - 12} width="452" height="24" rx="7" className="gb-well" />
                  <g className="gb-url">
                    <g className="gb-url-demo">
                      <path
                        d={`M106 ${BAR_H / 2 + 4.5} l5 -9 l5 9 z`}
                        className="gb-warn"
                      />
                      <text x="123" y={BAR_H / 2 + 4} className="gb-engrave gb-url-text">
                        my-vibe-app.vercel.app
                      </text>
                      <text x="530" y={BAR_H / 2 + 4} textAnchor="end" className="gb-engrave gb-url-note">
                        NOT SECURE
                      </text>
                    </g>
                    <g className="gb-url-prod">
                      <path
                        d={`M107 ${BAR_H / 2 - 1} h8 v6.5 h-8 z M108.6 ${BAR_H / 2 - 1} v-2.2 a2.4 2.4 0 0 1 4.8 0 v2.2`}
                        className="gb-lock"
                      />
                      <text x="123" y={BAR_H / 2 + 4} className="gb-engrave gb-url-text">
                        myapp.com
                      </text>
                      <text x="530" y={BAR_H / 2 + 4} textAnchor="end" className="gb-engrave gb-url-note">
                        TLS · CDN · 99.9%
                      </text>
                    </g>
                  </g>
                  <rect x={BOARD_W - 124} y={BAR_H / 2 - 11} width="96" height="22" rx="6" className="gb-well" />
                  <circle cx={BOARD_W - 110} cy={BAR_H / 2} r="3.2" className="gb-badge-led" />
                  <text x={BOARD_W - 99} y={BAR_H / 2 + 3.6} className="gb-engrave gb-badge-text gb-badge-demo">
                    DEMO
                  </text>
                  <text x={BOARD_W - 99} y={BAR_H / 2 + 3.6} className="gb-engrave gb-badge-text gb-badge-prod">
                    PRODUCTION
                  </text>
                  <line x1="0" x2={BOARD_W} y1={BAR_H} y2={BAR_H} className="gb-groove" />
                  <line x1="0" x2={BOARD_W} y1={BAR_H + 1} y2={BAR_H + 1} className="gb-groove-hi" />
                </g>

                {/* Drafting coordinates around the grid. */}
                <g className="gb-coords">
                  {Array.from({ length: COLS }, (_, c) => (
                    <text key={c} x={GRID.x + c * UNIT + UNIT / 2} y={GRID.y - 5} textAnchor="middle">
                      {String.fromCharCode(65 + c)}
                    </text>
                  ))}
                  {Array.from({ length: ROWS }, (_, r) => (
                    <text key={r} x={GRID.x / 2} y={GRID.y + r * UNIT + UNIT / 2 + 3} textAnchor="middle">
                      {r + 1}
                    </text>
                  ))}
                </g>

                {/* Status cell: the one cell that is not a gap. */}
                <path d={plate.statusPocket} className="gb-well" />
                <circle
                  cx={GRID.x + STATUS_CELL[1] * UNIT + UNIT / 2}
                  cy={GRID.y + STATUS_CELL[0] * UNIT + UNIT / 2 - 5}
                  r="5"
                  className="gb-status-led"
                />
                <text
                  x={GRID.x + STATUS_CELL[1] * UNIT + UNIT / 2}
                  y={GRID.y + STATUS_CELL[0] * UNIT + UNIT / 2 + 14}
                  textAnchor="middle"
                  className="gb-engrave gb-status-text"
                >
                  {sealed ? "READY" : "FAULT"}
                </text>

                {/* Foot engraving. */}
                <g className="gb-foot">
                  <circle cx="14" cy={BOARD_H - 15} r="4.6" className="gb-screw" />
                  <path d={`M11.6 ${BOARD_H - 15} h4.8 M14 ${BOARD_H - 17.4} v4.8`} className="gb-screw-slot" />
                  <circle cx={BOARD_W - 14} cy={BOARD_H - 15} r="4.6" className="gb-screw" />
                  <path
                    d={`M${BOARD_W - 16.4} ${BOARD_H - 15} h4.8 M${BOARD_W - 14} ${BOARD_H - 17.4} v4.8`}
                    className="gb-screw-slot"
                  />
                  <text x="30" y={BOARD_H - 11} className="gb-engrave gb-foot-text">
                    PRODUCTION BOARD · REV 01 ·{" "}
                    {sealed ? "ALL GAPS FILLED" : `${gaps.length} GAPS`}
                  </text>
                  <text x={BOARD_W - 30} y={BOARD_H - 11} textAnchor="end" className="gb-engrave gb-foot-text">
                    ANADI.SPACE
                  </text>
                </g>

                {/* Landing flash per pocket. */}
                {gaps.map((g) => (
                  <path
                    key={g.slug}
                    ref={(el) => {
                      if (el) ringRefs.current.set(g.slug, el);
                      else ringRefs.current.delete(g.slug);
                    }}
                    d={geo.get(g.slug)!.pocketPath}
                    className="gb-ring"
                  />
                ))}

                {/* Hit areas sit on the face, where the eye sees the opening. */}
                {gaps.map((g) => {
                  const st = status[g.slug] ?? "empty";
                  return (
                    <path
                      key={g.slug}
                      d={geo.get(g.slug)!.pocketPath}
                      className="gb-hit"
                      data-state={st}
                      data-gap={st === "empty" ? g.slug : undefined}
                      data-alert={alert === g.slug ? "" : undefined}
                      onPointerEnter={() => onHover?.(g.slug)}
                      onClick={() => (st === "empty" ? onPocket?.(g.slug) : undefined)}
                    />
                  );
                })}
              </svg>

              {/* Pieces. */}
              {gaps.map((g) => {
                const st = status[g.slug] ?? "empty";
                if (st === "empty") return null;
                const s = geo.get(g.slug)!;
                const amber = g.track === "product";
                const name = g.piece;
                const twoLine = s.label.h > UNIT && name.includes(" ") && name.length > 9;
                const nameLines = twoLine ? [name.slice(0, name.lastIndexOf(" ")), name.slice(name.lastIndexOf(" ") + 1)] : [name];
                const cx = s.label.x + s.label.w / 2;
                const cy = s.label.y + s.label.h / 2;
                return (
                  <div key={g.slug} className="gb-piece-wrap">
                    <div
                      className="gb-shadow-plane"
                      style={{
                        left: s.box.x,
                        top: s.box.y,
                        width: s.box.w,
                        height: s.box.h,
                        transform: `translateZ(${-DEPTH + 1}px)`,
                      }}
                    >
                      <div
                        ref={(el) => {
                          if (el) shadowRefs.current.set(g.slug, el);
                          else shadowRefs.current.delete(g.slug);
                        }}
                        className="gb-shadow"
                        style={{
                          clipPath: `path("${roundedPath(
                            s.piece.map((p) => ({ x: p.x - s.box.x, y: p.y - s.box.y })),
                            4,
                          )}")`,
                        }}
                      />
                    </div>
                    <div
                      ref={(el) => {
                        if (el) pieceRefs.current.set(g.slug, el);
                        else pieceRefs.current.delete(g.slug);
                      }}
                      className={`gb-piece ${amber ? "is-amber" : "is-steel"}`}
                      data-state={st}
                      data-hot={highlight === g.slug ? "" : undefined}
                      style={{ transformOrigin: `${s.center.x}px ${s.center.y}px` }}
                    >
                      {s.pieceWalls.map((e, i) => (
                        <Wall
                          key={i}
                          edge={e}
                          depth={DEPTH - 1}
                          shade={lit(faceNormal(e), TO_LIGHT)}
                          className="gb-piece-wall"
                        />
                      ))}
                      <svg
                        className="gb-piece-top"
                        width={s.box.w}
                        height={s.box.h}
                        viewBox={`${s.box.x} ${s.box.y} ${s.box.w} ${s.box.h}`}
                        style={{ left: s.box.x, top: s.box.y }}
                        aria-hidden
                      >
                        <defs>
                          <linearGradient id={`${uid}-${g.slug.replace("/", "-")}-face`} x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0" className="gb-face-hi" />
                            <stop offset="0.5" className="gb-face-mid" />
                            <stop offset="1" className="gb-face-lo" />
                          </linearGradient>
                          <clipPath id={`${uid}-${g.slug.replace("/", "-")}-clip`}>
                            <path d={s.piecePath} />
                          </clipPath>
                        </defs>
                        <path
                          d={s.piecePath}
                          fill={`url(#${uid}-${g.slug.replace("/", "-")}-face)`}
                          className="gb-face"
                          onPointerEnter={() => onHover?.(g.slug)}
                          onClick={() => (st === "seated" ? onPiece?.(g.slug) : undefined)}
                        />
                        <path
                          d={s.piecePath}
                          clipPath={`url(#${uid}-${g.slug.replace("/", "-")}-clip)`}
                          className="gb-bevel"
                        />
                        <text x={s.label.x + 7} y={s.label.y + 13} className="gb-piece-code">
                          {g.code}
                        </text>
                        <text
                          x={cx}
                          y={cy - (nameLines.length - 1) * 8 + 5}
                          textAnchor="middle"
                          className="gb-piece-name"
                        >
                          {nameLines.map((line, i) => (
                            <tspan key={i} x={cx} dy={i === 0 ? 0 : 16}>
                              {line}
                            </tspan>
                          ))}
                        </text>
                        <text x={s.label.x + s.label.w - 7} y={s.label.y + 13} textAnchor="end" className="gb-piece-go">
                          ↗
                        </text>
                      </svg>
                    </div>
                  </div>
                );
              })}

              {/* The seal: one pass of light across the finished face. */}
              {sealed ? <div className="gb-sweep" style={{ transform: "translateZ(1px)" }} /> : null}
            </div>
          </div>
        </div>
        </div>
      </div>
      {/* Keep the stage order stable for screen readers: the 3D scene is decorative; the page lists the gaps. */}
      <span className="sr-only">{sealed ? "All gaps filled." : `${gaps.length - Object.values(status).filter((s) => s === "seated").length} gaps open.`}</span>
    </div>
  );
}
