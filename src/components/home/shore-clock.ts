/** Shared with the shore scene. ShoreHero owns the beam and the journey; the view only reads them. */
export const shoreClock = {
  time: 0,
  angle: 0,
  /** 0 = night (site default). Was 1 and flashed a day sky before next-themes resolved. */
  exposure: 0,
  reduced: false,
  /** 0..1: how squarely the beam sits on the lede — cone dims here; letters take the light. */
  onWords: 0,
  /** 0 at the lighthouse, 1 when the pathways have arrived. */
  journey: 0,
};

export function shoreSmooth(edge0: number, edge1: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}
