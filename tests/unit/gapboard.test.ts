import { describe, expect, it } from "vitest";
import { project, unproject } from "@/components/gapboard/camera";
import { inset, outline } from "@/components/gapboard/geometry";
import { COLS, ROWS, SLOTS, STATUS_CELL, assignSlots } from "@/components/gapboard/layout";
import { BOARD, GAPS } from "@/data/gaps";

describe("gap board geometry", () => {
  it("traces an L-shaped piece clockwise with one reflex corner", () => {
    // Arrange: an L tetromino (three cells down, one to the right at the foot)
    const L = [
      [0, 0],
      [1, 0],
      [2, 0],
      [2, 1],
    ] as const;

    // Act
    const poly = outline(L);

    // Assert: six corners, starting top-left, going clockwise on screen
    expect(poly).toEqual([
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 1, y: 2 },
      { x: 2, y: 2 },
      { x: 2, y: 3 },
      { x: 0, y: 3 },
    ]);
  });

  it("insets every edge inward, including the reflex corner", () => {
    const poly = outline([
      [0, 0],
      [1, 0],
      [2, 0],
      [2, 1],
    ]);

    const pocket = inset(poly, 64, 5);

    // The inner corner of the L moves left and down by the inset, not outward.
    expect(pocket[2]).toEqual({ x: 59, y: 133 });
    expect(pocket[0]).toEqual({ x: 5, y: 5 });
  });

  it("tiles the 10 × 5 board exactly: every cell is one pocket or the status cell", () => {
    const seen = new Map<string, string>();
    for (const [id, slot] of Object.entries(SLOTS)) {
      for (const [r, c] of slot.cells) {
        const key = `${r}:${c}`;
        expect(seen.has(key), `cell ${key} is claimed twice`).toBe(false);
        seen.set(key, id);
      }
    }
    seen.set(`${STATUS_CELL[0]}:${STATUS_CELL[1]}`, "status");
    expect(seen.size).toBe(COLS * ROWS);
  });

  it("gives every board lesson its own slot and a grounded gap", () => {
    const slots = assignSlots(BOARD);
    expect(new Set(slots.values()).size).toBe(BOARD.length);
    for (const slug of BOARD) {
      expect(GAPS[slug], `${slug} has no gap copy`).toBeDefined();
      expect(GAPS[slug].symptom.length).toBeLessThanOrEqual(32);
      expect(GAPS[slug].piece.length).toBeLessThanOrEqual(14);
    }
  });
});

describe("gap board camera", () => {
  it("unprojects a projected point back onto the board plane", () => {
    const cam = { rx: 49, rz: -16, perspective: 2600, w: 696, h: 422 };
    for (const p of [
      { x: 0, y: 0, z: 0 },
      { x: 696, y: 422, z: 0 },
      { x: 320, y: 180, z: -30 },
    ]) {
      const s = project(cam, p);
      const back = unproject(cam, s.x, s.y, p.z);
      expect(back?.x).toBeCloseTo(p.x, 6);
      expect(back?.y).toBeCloseTo(p.y, 6);
    }
  });
});
