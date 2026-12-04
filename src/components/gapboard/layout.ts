import { bounds, edges, inset, outline, roundedPath, type Cell, type Edge, type Pt } from "./geometry";

/**
 * The board: a machined browser window, 10 × 5 cells, tiled completely by twelve pockets
 * and one status cell. Filling every pocket leaves the face flush: the board is sealed.
 *
 *      0 1 2 3 4 5 6 7 8 9
 *  r0  A A A A B B C C C D
 *  r1  E E F F B B G C D D
 *  r2  E I I F F J G G K K
 *  r3  E I I J J J L G K K
 *  r4  N N N N N L L L * K      * = status cell
 */
export const UNIT = 64;
export const COLS = 10;
export const ROWS = 5;
/** Rib between neighbouring pockets is 2 × POCKET_INSET. */
export const POCKET_INSET = 5;
/** Extra clearance so a seated piece never touches the pocket wall. */
export const PIECE_CLEARANCE = 1.75;
export const GRID: Pt = { x: 28, y: 72 };
export const BOARD_W = GRID.x * 2 + COLS * UNIT; // 696
export const BOARD_H = GRID.y + ROWS * UNIT + 30; // 422
export const BAR_H = 56;
export const DEPTH = 30;
export const SLAB = 36;
export const STATUS_CELL: Cell = [4, 8];

type Slot = { cells: Cell[]; label: { r0: number; r1: number; c0: number; c1: number } };

export const SLOTS: Record<string, Slot> = {
  A: { cells: [[0, 0], [0, 1], [0, 2], [0, 3]], label: { r0: 0, r1: 0, c0: 0, c1: 3 } },
  B: { cells: [[0, 4], [0, 5], [1, 4], [1, 5]], label: { r0: 0, r1: 1, c0: 4, c1: 5 } },
  C: { cells: [[0, 6], [0, 7], [0, 8], [1, 7]], label: { r0: 0, r1: 0, c0: 6, c1: 8 } },
  D: { cells: [[0, 9], [1, 8], [1, 9]], label: { r0: 1, r1: 1, c0: 8, c1: 9 } },
  E: { cells: [[1, 0], [1, 1], [2, 0], [3, 0]], label: { r0: 1, r1: 1, c0: 0, c1: 1 } },
  F: { cells: [[1, 2], [1, 3], [2, 3], [2, 4]], label: { r0: 1, r1: 1, c0: 2, c1: 3 } },
  G: { cells: [[1, 6], [2, 6], [2, 7], [3, 7]], label: { r0: 2, r1: 2, c0: 6, c1: 7 } },
  I: { cells: [[2, 1], [2, 2], [3, 1], [3, 2]], label: { r0: 2, r1: 3, c0: 1, c1: 2 } },
  J: { cells: [[2, 5], [3, 3], [3, 4], [3, 5]], label: { r0: 3, r1: 3, c0: 3, c1: 5 } },
  K: { cells: [[2, 8], [2, 9], [3, 8], [3, 9], [4, 9]], label: { r0: 2, r1: 3, c0: 8, c1: 9 } },
  L: { cells: [[3, 6], [4, 5], [4, 6], [4, 7]], label: { r0: 4, r1: 4, c0: 5, c1: 7 } },
  N: { cells: [[4, 0], [4, 1], [4, 2], [4, 3], [4, 4]], label: { r0: 4, r1: 4, c0: 0, c1: 4 } },
};

/**
 * Where each board lesson sits. Long labels get long runs; amber (product) pieces are
 * spread across the face so the finished board reads as one patchwork, not two halves.
 * Any board slug not listed here takes the next free slot.
 */
const PREFERRED: Record<string, string> = {
  "product/business-objective": "C",
  "product/experiments": "E",
  "product/product-led-growth": "J",
  "product/pricing-business-case": "K",
  "engineering/engineering-with-ai": "I",
  "engineering/system-design": "L",
  "engineering/auth-identity": "F",
  "engineering/data-and-databases": "G",
  "engineering/docker": "B",
  "engineering/helm-git-cicd": "D",
  "engineering/platform-cloud": "N",
  "engineering/observability": "A",
};

export function assignSlots(slugs: readonly string[]): Map<string, string> {
  const out = new Map<string, string>();
  const used = new Set<string>();
  for (const slug of slugs) {
    const want = PREFERRED[slug];
    if (want && !used.has(want)) {
      out.set(slug, want);
      used.add(want);
    }
  }
  const free = Object.keys(SLOTS).filter((s) => !used.has(s));
  for (const slug of slugs) {
    if (!out.has(slug)) out.set(slug, free.shift()!);
  }
  return out;
}

export type SlotGeometry = {
  id: string;
  /** Pocket outline (inset for the rib), clockwise. */
  pocket: Pt[];
  pocketPath: string;
  pocketWalls: Edge[];
  /** Piece outline (pocket minus clearance), clockwise. */
  piece: Pt[];
  piecePath: string;
  /** Outward-facing piece walls (edges reversed). */
  pieceWalls: Edge[];
  /** Label box in board px. */
  label: { x: number; y: number; w: number; h: number };
  center: Pt;
  box: { x: number; y: number; w: number; h: number };
};

export function slotGeometry(id: string): SlotGeometry {
  const slot = SLOTS[id];
  const base = outline(slot.cells);
  const pocket = inset(base, UNIT, POCKET_INSET, GRID);
  const piece = inset(base, UNIT, POCKET_INSET + PIECE_CLEARANCE, GRID);
  const { r0, r1, c0, c1 } = slot.label;
  const pad = POCKET_INSET + PIECE_CLEARANCE;
  const label = {
    x: GRID.x + c0 * UNIT + pad,
    y: GRID.y + r0 * UNIT + pad,
    w: (c1 - c0 + 1) * UNIT - pad * 2,
    h: (r1 - r0 + 1) * UNIT - pad * 2,
  };
  const box = bounds(pocket);
  return {
    id,
    pocket,
    pocketPath: roundedPath(pocket, 5),
    pocketWalls: edges(pocket),
    piece,
    piecePath: roundedPath(piece, 4),
    pieceWalls: edges([...piece].reverse()),
    label,
    center: { x: box.x + box.w / 2, y: box.y + box.h / 2 },
    box,
  };
}

/** Plate outline (rounded rect) with every pocket cut out, for an evenodd fill. */
export function platePath(pocketPaths: string[], r = 14): string {
  const w = BOARD_W;
  const h = BOARD_H;
  const outer = `M${r} 0 H${w - r} Q${w} 0 ${w} ${r} V${h - r} Q${w} ${h} ${w - r} ${h} H${r} Q0 ${h} 0 ${h - r} V${r} Q0 0 ${r} 0 Z`;
  return `${outer} ${pocketPaths.join(" ")}`;
}

/** Greedy word wrap for monospace text at roughly `charW` px per character. */
export function wrap(text: string, width: number, charW: number, maxLines = 3): string[] {
  const max = Math.max(4, Math.floor(width / charW));
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > max && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, maxLines);
}
