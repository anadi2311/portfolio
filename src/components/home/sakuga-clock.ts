import type { ArmorPartId } from "@/data/armor";

export type ArmorAnchorState = {
  /** Normalized viewport x (0 = left, 1 = right) */
  x: number;
  /** Normalized viewport y (0 = top, 1 = bottom) */
  y: number;
  /** True once armor piece is approaching or locked in place */
  visible: boolean;
  /** 0 -> 1 eased lock-in progress for drawing leader lines */
  lock: number;
  /** True while this discipline is the active stage */
  active: boolean;
};

function emptyAnchor(): ArmorAnchorState {
  return { x: 0.5, y: 0.5, visible: false, lock: 0, active: false };
}

/**
 * Event-driven animation clock & 3D-projected annotation anchors.
 * Renders strictly on demand (scroll, pointer parallax, attachment settle)
 * and wakes 2D overlay/annotation subscribers only on active frames.
 */
export const sakugaClock = {
  targetProgress: 0,
  progress: 0,
  impactFlash: 0,
  activeStage: -1,
  spotlight: 1,
  flight: 0,
  /** Projected viewport center of the flying minifigure (0..1) so radial speed lines stay dead-locked to it. */
  flightCenterX: 0.5,
  flightCenterY: 0.28,
  pointerX: 0,
  pointerY: 0,
  reduced: false,
  inView: true,
  wake: null as (() => void) | null,
  listeners: new Set<() => void>(),
  anchors: {
    greaves: emptyAnchor(),
    core: emptyAnchor(),
    chest: emptyAnchor(),
    gauntlets: emptyAnchor(),
    pauldrons: emptyAnchor(),
    visor: emptyAnchor(),
  } as Record<ArmorPartId, ArmorAnchorState>,
};

export function wakeSakuga() {
  if (typeof document !== "undefined" && document.hidden) return;
  if (!sakugaClock.inView) return;
  sakugaClock.wake?.();
}

export function notifySakugaFrame() {
  sakugaClock.listeners.forEach((fn) => fn());
}
