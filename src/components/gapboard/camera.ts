/**
 * The board's camera, matching what CSS does: the stage has `perspective: P` with the origin
 * at its centre, and the world (same box as the stage) turns about its centre with
 * `rotateX(rx) rotateZ(rz)`. Board space: x right, y down, z toward the viewer, px.
 */
export type Camera = {
  /** Tilt away from the viewer, degrees. */
  rx: number;
  /** Turn on the table, degrees (clockwise on screen). */
  rz: number;
  perspective: number;
  w: number;
  h: number;
};

export type V3 = { x: number; y: number; z: number };

const rad = (d: number) => (d * Math.PI) / 180;

/** Board point → stage px (stage top-left is 0,0). */
export function project(cam: Camera, p: V3): { x: number; y: number; depth: number } {
  const qx = p.x - cam.w / 2;
  const qy = p.y - cam.h / 2;
  const qz = p.z;
  const cz = Math.cos(rad(cam.rz));
  const sz = Math.sin(rad(cam.rz));
  // rotateZ first (it is the right-most transform), then rotateX.
  const x1 = qx * cz - qy * sz;
  const y1 = qx * sz + qy * cz;
  const z1 = qz;
  const cx = Math.cos(rad(cam.rx));
  const sx = Math.sin(rad(cam.rx));
  const x2 = x1;
  const y2 = y1 * cx - z1 * sx;
  const z2 = y1 * sx + z1 * cx;
  const k = cam.perspective / (cam.perspective - z2);
  return { x: cam.w / 2 + x2 * k, y: cam.h / 2 + y2 * k, depth: z2 };
}

/** Stage px → the point on the board plane z = planeZ under it (null if the ray misses). */
export function unproject(cam: Camera, sx: number, sy: number, planeZ = 0): { x: number; y: number } | null {
  // Ray from the eye (0, 0, P) through the screen point (sx', sy', 0), centred coordinates.
  const ex = 0;
  const ey = 0;
  const ez = cam.perspective;
  const dx = sx - cam.w / 2 - ex;
  const dy = sy - cam.h / 2 - ey;
  const dz = -ez;
  // Undo rotateX then rotateZ (inverse = transpose, applied in reverse order).
  const cx = Math.cos(rad(cam.rx));
  const s = Math.sin(rad(cam.rx));
  const toLocalX = (x: number, y: number, z: number) => {
    // inverse rotateX
    const y1 = y * cx + z * s;
    const z1 = -y * s + z * cx;
    // inverse rotateZ
    const cz = Math.cos(rad(cam.rz));
    const sz = Math.sin(rad(cam.rz));
    return { x: x * cz + y1 * sz, y: -x * sz + y1 * cz, z: z1 };
  };
  const o = toLocalX(ex, ey, ez);
  const d = toLocalX(dx, dy, dz);
  if (Math.abs(d.z) < 1e-6) return null;
  const t = (planeZ - o.z) / d.z;
  if (t <= 0) return null;
  return { x: o.x + d.x * t + cam.w / 2, y: o.y + d.y * t + cam.h / 2 };
}

/** Screen-space bounds of a set of board points. */
export function projectedBounds(cam: Camera, pts: V3[]) {
  const ps = pts.map((p) => project(cam, p));
  const xs = ps.map((p) => p.x);
  const ys = ps.map((p) => p.y);
  return {
    x: Math.min(...xs),
    y: Math.min(...ys),
    w: Math.max(...xs) - Math.min(...xs),
    h: Math.max(...ys) - Math.min(...ys),
  };
}
