/**
 * Polyomino geometry for the gap board.
 * A shape is a set of grid cells. From it we derive the outline polygon, an inset copy
 * (pockets leave a rib between neighbours; pieces leave a little tolerance), the SVG path,
 * and one wall per edge so CSS 3D can extrude it.
 * Board space: x right, y down, px. Interior always sits on the right of a directed edge.
 */

export type Cell = readonly [row: number, col: number];
export type Pt = { x: number; y: number };
export type Edge = { a: Pt; b: Pt };

const key = (r: number, c: number) => `${r}:${c}`;

/** Clockwise (on screen) outline of a simply-connected polyomino, in cell units. */
export function outline(cells: readonly Cell[]): Pt[] {
  const set = new Set(cells.map(([r, c]) => key(r, c)));
  const next = new Map<string, Pt>();
  const add = (ax: number, ay: number, bx: number, by: number) => next.set(`${ax},${ay}`, { x: bx, y: by });
  for (const [r, c] of cells) {
    if (!set.has(key(r - 1, c))) add(c, r, c + 1, r); // top, left → right
    if (!set.has(key(r, c + 1))) add(c + 1, r, c + 1, r + 1); // right, top → bottom
    if (!set.has(key(r + 1, c))) add(c + 1, r + 1, c, r + 1); // bottom, right → left
    if (!set.has(key(r, c - 1))) add(c, r + 1, c, r); // left, bottom → top
  }
  // Start at the top-left-most vertex so paths are stable between renders.
  const start = [...next.keys()]
    .map((k) => k.split(",").map(Number) as [number, number])
    .sort((p, q) => p[1] - q[1] || p[0] - q[0])[0];
  const loop: Pt[] = [];
  let cur = { x: start[0], y: start[1] };
  for (let guard = 0; guard < 400; guard++) {
    loop.push(cur);
    const n = next.get(`${cur.x},${cur.y}`);
    if (!n) break;
    cur = n;
    if (cur.x === start[0] && cur.y === start[1]) break;
  }
  // Drop collinear vertices.
  return loop.filter((p, i) => {
    const prev = loop[(i - 1 + loop.length) % loop.length];
    const nxt = loop[(i + 1) % loop.length];
    return !((prev.x === p.x && p.x === nxt.x) || (prev.y === p.y && p.y === nxt.y));
  });
}

/** Interior normal of a directed axis-aligned edge (interior on the right, y down). */
function normal(a: Pt, b: Pt): Pt {
  const dx = Math.sign(b.x - a.x);
  const dy = Math.sign(b.y - a.y);
  return { x: -dy, y: dx };
}

/** Scale a cell-unit polygon to px and inset every edge by d (works for convex and reflex corners). */
export function inset(poly: Pt[], unit: number, d: number, origin: Pt = { x: 0, y: 0 }): Pt[] {
  const px = poly.map((p) => ({ x: origin.x + p.x * unit, y: origin.y + p.y * unit }));
  return px.map((v, i) => {
    const prev = px[(i - 1 + px.length) % px.length];
    const nxt = px[(i + 1) % px.length];
    const n1 = normal(prev, v);
    const n2 = normal(v, nxt);
    return { x: v.x + d * (n1.x + n2.x), y: v.y + d * (n1.y + n2.y) };
  });
}

/** SVG path with rounded corners (radius r, clamped to half the shorter adjacent edge). */
export function roundedPath(poly: Pt[], r: number): string {
  const n = poly.length;
  let d = "";
  for (let i = 0; i < n; i++) {
    const prev = poly[(i - 1 + n) % n];
    const v = poly[i];
    const nxt = poly[(i + 1) % n];
    const inLen = Math.hypot(v.x - prev.x, v.y - prev.y);
    const outLen = Math.hypot(nxt.x - v.x, nxt.y - v.y);
    const rr = Math.min(r, inLen / 2, outLen / 2);
    const p1 = { x: v.x + ((prev.x - v.x) / inLen) * rr, y: v.y + ((prev.y - v.y) / inLen) * rr };
    const p2 = { x: v.x + ((nxt.x - v.x) / outLen) * rr, y: v.y + ((nxt.y - v.y) / outLen) * rr };
    d += `${i === 0 ? "M" : "L"}${p1.x.toFixed(2)} ${p1.y.toFixed(2)} Q${v.x.toFixed(2)} ${v.y.toFixed(2)} ${p2.x.toFixed(2)} ${p2.y.toFixed(2)} `;
  }
  return `${d}Z`;
}

export function edges(poly: Pt[]): Edge[] {
  return poly.map((a, i) => ({ a, b: poly[(i + 1) % poly.length] }));
}

export function bounds(poly: Pt[]) {
  const xs = poly.map((p) => p.x);
  const ys = poly.map((p) => p.y);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
}

/**
 * CSS for a wall standing on edge a→b, dropping `depth` px into the board (−z).
 * Its front face looks at the right-hand side of the edge: into a pocket for a clockwise
 * outline, out of a piece when the edge is reversed.
 */
export function wallTransform(e: Edge): { width: number; transform: string } {
  const len = Math.hypot(e.b.x - e.a.x, e.b.y - e.a.y);
  const angle = (Math.atan2(e.b.y - e.a.y, e.b.x - e.a.x) * 180) / Math.PI;
  return {
    width: len,
    transform: `translate3d(${e.a.x.toFixed(2)}px, ${e.a.y.toFixed(2)}px, 0) rotateZ(${angle}deg) rotateX(-90deg)`,
  };
}

/** Direction the wall's face looks at (unit, board plane). */
export function faceNormal(e: Edge): Pt {
  return normal(e.a, e.b);
}

/** 0 (facing away from the light) … 1 (facing it). Light direction is a board-plane unit vector. */
export function lit(n: Pt, toLight: Pt): number {
  return (n.x * toLight.x + n.y * toLight.y + 1) / 2;
}
