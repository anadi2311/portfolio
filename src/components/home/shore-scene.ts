/**
 * Procedural night shore: sky, etched sea, rocky headland, lighthouse, rotating beam.
 * Pure canvas 2D, no media. `exposure` 0 = night (dark theme), 1 = beam-lit (light theme).
 * `angle` is the beam's rotation: 0 faces the viewer, PI points away behind the tower.
 */

type RGB = readonly [number, number, number];

type Palette = {
  skyTop: RGB;
  skyMid: RGB;
  skyHorizon: RGB;
  haze: RGB;
  farLand: RGB;
  seaFar: RGB;
  seaNear: RGB;
  swell: RGB;
  rock: RGB;
  rockRim: RGB;
  towerShade: RGB;
  towerLit: RGB;
  foam: RGB;
};

const NIGHT: Palette = {
  skyTop: [5, 9, 12],
  skyMid: [11, 18, 22],
  skyHorizon: [29, 40, 45],
  haze: [48, 60, 64],
  farLand: [15, 22, 26],
  seaFar: [19, 28, 32],
  seaNear: [9, 14, 17],
  swell: [150, 172, 178],
  rock: [4, 7, 8],
  rockRim: [34, 43, 46],
  towerShade: [14, 19, 21],
  towerLit: [44, 53, 56],
  foam: [176, 192, 196],
};

const LIT: Palette = {
  skyTop: [182, 192, 191],
  skyMid: [213, 219, 216],
  skyHorizon: [238, 240, 236],
  haze: [247, 248, 244],
  farLand: [178, 188, 188],
  seaFar: [176, 186, 185],
  seaNear: [214, 219, 215],
  swell: [70, 84, 88],
  rock: [29, 35, 37],
  rockRim: [92, 104, 106],
  towerShade: [176, 183, 181],
  towerLit: [248, 249, 246],
  foam: [255, 255, 255],
};

const BEAM: RGB = [255, 236, 198];
const FLARE: RGB = [255, 246, 226];
const WINDOW: RGB = [242, 190, 104];

export type ShoreFrame = {
  time: number;
  angle: number;
  exposure: number;
};

type Point = { x: number; y: number };

type Layout = {
  W: number;
  H: number;
  U: number;
  spread: number;
  horizon: number;
  waterY: number;
  lamp: Point;
  towerX: number;
  towerBase: number;
  towerTop: number;
  ridge: Point[];
  shoreline: Point[];
  farLand: Point[];
  stacks: { points: Point[]; x: number; top: number; w: number }[];
  stars: { x: number; y: number; r: number; p: number; b: number }[];
};

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  r: number;
};

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function smoothstep(e0: number, e1: number, x: number) {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}

function mix(a: RGB, b: RGB, t: number, alpha = 1) {
  const r = Math.round(lerp(a[0], b[0], t));
  const g = Math.round(lerp(a[1], b[1], t));
  const bl = Math.round(lerp(a[2], b[2], t));
  return `rgba(${r},${g},${bl},${alpha})`;
}

function rgba(c: RGB, alpha: number) {
  return `rgba(${c[0]},${c[1]},${c[2]},${alpha})`;
}

/** Break straight segments into rock-like jags. */
function roughen(points: Point[], rand: () => number, amount: number, steps = 3) {
  const out: Point[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    out.push(a);
    for (let s = 1; s < steps; s++) {
      const t = s / steps;
      out.push({
        x: lerp(a.x, b.x, t) + (rand() - 0.5) * amount * 0.6,
        y: lerp(a.y, b.y, t) + (rand() - 0.5) * amount,
      });
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

function computeLayout(W: number, H: number): Layout {
  const rand = mulberry32(7);
  const portrait = W < H;
  const horizon = H * (portrait ? 0.42 : 0.62);
  const U = portrait ? Math.min(H * 0.15, W * 0.34) : Math.min(H * 0.25, W * 0.2);
  // Portrait screens are narrow: pull the headland and sea stacks toward the tower.
  const spread = portrait ? 0.58 : 1;
  const towerX = W * (portrait ? 0.72 : 0.765);
  const waterY = horizon + (H - horizon) * (portrait ? 0.15 : 0.2);
  const plateau = horizon - U * 0.2;
  const towerBase = plateau + U * 0.02;
  const towerTop = towerBase - U;
  // Lantern glass sits above the gallery. The beam starts in that room.
  const lamp = { x: towerX, y: towerTop - U * 0.13 };

  const lift = (k: number) => waterY - (waterY - plateau) * k;
  const keys: [number, number][] = [
    [-2.25, 0],
    [-2.05, 0.14],
    [-1.86, 0.2],
    [-1.7, 0.44],
    [-1.46, 0.52],
    [-1.24, 0.74],
    [-0.96, 0.8],
    [-0.7, 0.95],
    [-0.36, 1],
    [0.42, 1],
    [0.74, 0.91],
    [1.1, 0.97],
    [1.62, 0.84],
    [2.4, 0.9],
    [3.4, 0.82],
  ];
  const rawRidge = keys.map(([dx, k]) => ({
    x: towerX + dx * U * (dx < 0 ? spread : 1),
    y: lift(k),
  }));
  rawRidge.push({ x: W + 40, y: lift(0.8) });
  const ridge = roughen(rawRidge, rand, U * 0.05);
  // Keep the plateau under the tower and the keeper's house flat.
  for (const p of ridge) {
    if (p.x > towerX - 0.7 * U && p.x < towerX + 0.4 * U) p.y = plateau;
  }

  // The near shore: rock steps down toward the viewer on the right.
  const nearY = waterY + (H - waterY) * (portrait ? 0.14 : 0.5);
  const rawShore: Point[] = [
    { x: W + 40, y: nearY },
    { x: lerp(towerX, W, 0.7), y: lerp(waterY, nearY, 0.75) },
    { x: towerX + 0.6 * U, y: lerp(waterY, nearY, 0.42) },
    { x: towerX - 0.4 * U * spread, y: waterY + U * 0.1 },
    { x: towerX - 1.3 * U * spread, y: waterY + U * 0.03 },
    { x: towerX - 2.25 * U * spread, y: waterY },
  ];
  const shoreline = roughen(rawShore, rand, U * 0.04, 4);

  const farLand: Point[] = [];
  const farEnd = W * (portrait ? 0.3 : 0.42);
  for (let i = 0; i <= 24; i++) {
    const x = (farEnd * i) / 24;
    const t = i / 24;
    const hill = Math.sin(t * Math.PI * 0.9) * 0.6 + Math.sin(t * 9.3) * 0.12;
    farLand.push({ x, y: horizon - U * 0.1 * Math.max(0, hill) * (1 - t * 0.7) });
  }

  const stackAt = (dx: number, w: number, h: number, drop: number) => {
    const x = towerX + dx * U * spread;
    const base = waterY + drop * U;
    const top = base - h * U;
    const points = roughen(
      [
        { x: x - (w / 2) * U, y: base },
        { x: x - (w / 3) * U, y: top + h * U * 0.35 },
        { x: x - (w / 8) * U, y: top },
        { x: x + (w / 5) * U, y: top + h * U * 0.18 },
        { x: x + (w / 2) * U, y: base },
      ],
      rand,
      U * 0.03,
    );
    return { points, x, top, w: w * U };
  };
  const stacks = [stackAt(-2.55, 0.34, 0.24, 0.05), stackAt(-3.05, 0.2, 0.12, 0.09)];

  const stars = Array.from({ length: Math.round((W * H) / 9000) }, () => ({
    x: rand() * W,
    y: Math.pow(rand(), 1.4) * horizon * 0.88,
    r: 0.35 + rand() * 0.9,
    p: rand() * Math.PI * 2,
    b: rand(),
  }));

  return {
    W,
    H,
    U,
    spread,
    horizon,
    waterY,
    lamp,
    towerX,
    towerBase,
    towerTop,
    ridge,
    shoreline,
    farLand,
    stacks,
    stars,
  };
}

function tracePath(ctx: CanvasRenderingContext2D, points: Point[]) {
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
}

export function createShoreScene(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return null;
  const c = ctx;
  let L = computeLayout(1, 1);
  let dpr = 1;
  const spray: Particle[] = [];
  const nextBurst = [1.2, 3.4, 5.1];
  const rand = Math.random;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const W = Math.max(1, rect.width);
    const H = Math.max(1, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, W < 700 ? 2 : 1.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    L = computeLayout(W, H);
    spray.length = 0;
  }

  function burstSources() {
    return [
      { x: L.stacks[0].x, y: L.stacks[0].top + L.U * 0.08, w: L.stacks[0].w, power: 1 },
      { x: L.towerX - 2.2 * L.U * L.spread, y: L.waterY - L.U * 0.02, w: L.U * 0.3, power: 0.8 },
      { x: L.stacks[1].x, y: L.stacks[1].top + L.U * 0.04, w: L.stacks[1].w, power: 0.6 },
    ];
  }

  function updateSpray(time: number, dt: number) {
    if (dt <= 0) return;
    const sources = burstSources();
    sources.forEach((s, i) => {
      if (time < nextBurst[i]) return;
      nextBurst[i] = time + 4 + rand() * 5;
      const count = Math.round(22 * s.power);
      for (let n = 0; n < count; n++) {
        spray.push({
          x: s.x + (rand() - 0.5) * s.w * 0.9,
          y: s.y,
          vx: (rand() - 0.5) * L.U * 0.35,
          vy: -(0.25 + rand() * 0.55) * L.U * s.power,
          age: 0,
          life: 1.3 + rand() * 1.1,
          r: (0.7 + rand() * 1.6) * (L.U / 220),
        });
      }
    });
    const g = L.U * 0.9;
    for (let i = spray.length - 1; i >= 0; i--) {
      const p = spray[i];
      p.age += dt;
      if (p.age >= p.life) {
        spray.splice(i, 1);
        continue;
      }
      p.vy += g * dt;
      p.vx *= 1 - 0.6 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  function drawSky(e: number, time: number) {
    const sky = c.createLinearGradient(0, 0, 0, L.horizon);
    sky.addColorStop(0, mix(NIGHT.skyTop, LIT.skyTop, e));
    sky.addColorStop(0.62, mix(NIGHT.skyMid, LIT.skyMid, e));
    sky.addColorStop(1, mix(NIGHT.skyHorizon, LIT.skyHorizon, e));
    c.fillStyle = sky;
    c.fillRect(0, 0, L.W, L.horizon + 1);

    const starAlpha = Math.pow(1 - e, 2);
    if (starAlpha > 0.01) {
      for (const s of L.stars) {
        const tw = 0.72 + 0.28 * Math.sin(time * (0.6 + s.b) + s.p);
        c.fillStyle = `rgba(222,230,232,${starAlpha * (0.25 + 0.6 * s.b) * tw})`;
        c.beginPath();
        c.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        c.fill();
      }
    }

    drawClouds(e, time);

    c.beginPath();
    c.moveTo(0, L.horizon + 1);
    tracePath(c, L.farLand);
    c.lineTo(L.farLand[L.farLand.length - 1].x, L.horizon + 1);
    c.closePath();
    c.fillStyle = mix(NIGHT.farLand, LIT.farLand, e);
    c.fill();

    const hazeTop = L.horizon - L.H * 0.12;
    const haze = c.createLinearGradient(0, hazeTop, 0, L.horizon + L.H * 0.04);
    haze.addColorStop(0, rgba(NIGHT.haze, 0));
    haze.addColorStop(0.75, mix(NIGHT.haze, LIT.haze, e, 0.32));
    haze.addColorStop(1, mix(NIGHT.haze, LIT.haze, e, 0));
    c.fillStyle = haze;
    c.fillRect(0, hazeTop, L.W, L.H * 0.16);
  }

  function drawClouds(e: number, time: number) {
    const puffs: [number, number, number, number][] = [
      [0.08, 0.16, 1, 14],
      [0.28, 0.1, 1.35, 9],
      [0.52, 0.2, 0.8, 18],
      [0.7, 0.08, 1.15, 11],
      [0.88, 0.18, 0.95, 16],
    ];
    const span = L.W + L.U * 2.4;
    for (const [nx, ny, scale, speed] of puffs) {
      const cx = ((nx * L.W + time * speed) % span) - L.U * 0.8;
      const cy = L.horizon * ny;
      const r = L.U * 0.22 * scale;
      const alpha = lerp(0.05, 0.16, e);
      const blob = (x: number, y: number, rx: number, ry: number) => {
        const g = c.createRadialGradient(x, y, rx * 0.15, x, y, rx);
        g.addColorStop(0, mix(NIGHT.haze, LIT.haze, e, alpha));
        g.addColorStop(1, mix(NIGHT.haze, LIT.haze, e, 0));
        c.fillStyle = g;
        c.beginPath();
        c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
        c.fill();
      };
      blob(cx, cy, r, r * 0.42);
      blob(cx - r * 0.55, cy + r * 0.08, r * 0.62, r * 0.32);
      blob(cx + r * 0.6, cy + r * 0.04, r * 0.7, r * 0.34);
    }
  }

  function waveY(x: number, y0: number, amp: number, freq: number, phase: number) {
    return (
      y0 +
      amp * Math.sin(x * freq + phase) +
      amp * 0.38 * Math.sin(x * freq * 1.8 - phase * 0.62)
    );
  }

  function drawSea(e: number, time: number, facing: number, angle: number) {
    const sea = c.createLinearGradient(0, L.horizon, 0, L.H);
    sea.addColorStop(0, mix(NIGHT.seaFar, LIT.seaFar, e));
    sea.addColorStop(1, mix(NIGHT.seaNear, LIT.seaNear, e));
    c.fillStyle = sea;
    c.fillRect(0, L.horizon, L.W, L.H - L.horizon);

    // Swell bands: filled crests so the surface has volume, not only hairlines.
    const bands = L.W < L.H ? 8 : 11;
    for (let i = 0; i < bands; i++) {
      const t = (i + 0.5) / bands;
      const y0 = L.horizon + (L.H - L.horizon) * (0.02 + 0.98 * Math.pow(t, 1.45));
      const amp = (2.5 + 16 * t * t) * (L.U / 180);
      const freq = 0.006 + t * 0.008;
      const phase = time * (0.45 + 0.9 * t) + i * 1.3;
      const thick = (5 + 22 * t) * (L.U / 200);
      c.beginPath();
      const steps = 56;
      for (let s = 0; s <= steps; s++) {
        const x = (L.W * s) / steps;
        const y = waveY(x, y0, amp, freq, phase);
        if (s === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      for (let s = steps; s >= 0; s--) {
        const x = (L.W * s) / steps;
        c.lineTo(x, waveY(x, y0 + thick, amp * 0.75, freq, phase + 0.5));
      }
      c.closePath();
      const crest = 0.5 + 0.5 * Math.sin(phase * 0.7);
      c.fillStyle = mix(
        NIGHT.seaFar,
        LIT.haze,
        e * (0.25 + 0.35 * crest),
        (0.08 + 0.14 * t) * (0.65 + 0.35 * crest),
      );
      c.fill();
    }

    // Etched swell: broken lines, denser toward the horizon.
    const lines = L.W < L.H ? 34 : 46;
    const scale = L.U / 220;
    const swellAlpha = lerp(1, 0.8, e);
    const glintX = L.lamp.x - Math.sin(angle) * L.U * 0.85;
    const glintW = L.U * (0.22 + 0.55 * facing);
    const glintStrength = (0.3 + 0.7 * facing) * (1 - e * 0.75);
    c.lineCap = "round";

    for (let i = 0; i < lines; i++) {
      const t = (i + 0.5) / lines;
      const y0 = L.horizon + (L.H - L.horizon) * (0.004 + 0.996 * Math.pow(t, 1.9));
      if (y0 > L.H) break;
      const amp = (0.4 + 5 * t * t) * scale;
      const k = 0.011 / (0.22 + t);
      const speed = 0.22 + 0.55 * t;
      const step = 5 + 11 * t;
      const phase = time * speed + i * 1.7;
      const seed = i * 12.9898;
      const yAt = (x: number) =>
        y0 + amp * Math.sin(k * x + phase) + amp * 0.5 * Math.sin(k * 2.3 * x - phase * 0.7 + i);
      const present = (x: number) =>
        Math.sin(x * 0.0105 * (1 + (i % 5) * 0.14) + seed + time * 0.28 * speed) > -0.25;

      c.beginPath();
      let drawing = false;
      for (let x = -10; x <= L.W + 10; x += step) {
        if (present(x)) {
          const y = yAt(x);
          if (drawing) c.lineTo(x, y);
          else c.moveTo(x, y);
          drawing = true;
        } else {
          drawing = false;
        }
      }
      c.strokeStyle = mix(NIGHT.swell, LIT.swell, e, (0.05 + 0.2 * t) * swellAlpha);
      c.lineWidth = 0.6 + 0.9 * t;
      c.stroke();

      // Lamp reflection: a warm column of glints under the tower.
      if (glintStrength > 0.02) {
        c.beginPath();
        drawing = false;
        for (let x = glintX - glintW * 2.4; x <= glintX + glintW * 2.4; x += step * 0.6) {
          const g = Math.exp(-Math.pow((x - glintX) / glintW, 2));
          if (g > 0.18 && present(x + 37)) {
            const y = yAt(x);
            if (drawing) c.lineTo(x, y);
            else c.moveTo(x, y);
            drawing = true;
          } else {
            drawing = false;
          }
        }
        c.strokeStyle = rgba(BEAM, glintStrength * (0.12 + 0.5 * t));
        c.lineWidth = 0.8 + 1.2 * t;
        c.stroke();
      }
    }
  }

  function drawStack(s: Layout["stacks"][number], e: number) {
    const rock = mix(NIGHT.rock, LIT.rock, e);
    const lit = mix(NIGHT.rockRim, LIT.rockRim, e);
    c.beginPath();
    tracePath(c, s.points);
    c.closePath();
    c.fillStyle = rock;
    c.fill();

    const top = s.points.reduce((a, p) => (p.y < a.y ? p : a), s.points[0]);
    c.save();
    c.beginPath();
    tracePath(c, s.points);
    c.closePath();
    c.clip();
    const side = c.createLinearGradient(s.x - s.w, 0, s.x + s.w, 0);
    side.addColorStop(0, rgba([0, 0, 0], 0.32));
    side.addColorStop(0.55, rgba([0, 0, 0], 0));
    side.addColorStop(1, rgba([255, 255, 255], 0.08));
    c.fillStyle = side;
    c.fillRect(s.x - s.w, top.y, s.w * 2, s.w * 2);
    c.restore();

    c.beginPath();
    c.ellipse(s.x, top.y + s.w * 0.04, s.w * 0.34, s.w * 0.1, 0, 0, Math.PI * 2);
    c.fillStyle = lit;
    c.fill();
  }

  function drawLand(e: number, time: number, angle: number) {
    const rock = mix(NIGHT.rock, LIT.rock, e);
    for (const s of L.stacks) drawStack(s, e);

    c.beginPath();
    tracePath(c, L.ridge);
    for (const p of L.shoreline) c.lineTo(p.x, p.y);
    c.closePath();
    c.fillStyle = rock;
    c.fill();

    // Top plane catches sky; the face below falls into shade. Beam gold when it sweeps left.
    c.save();
    c.beginPath();
    tracePath(c, L.ridge);
    for (const p of L.shoreline) c.lineTo(p.x, p.y);
    c.closePath();
    c.clip();
    const face = c.createLinearGradient(0, L.horizon, 0, L.waterY + L.U);
    face.addColorStop(0, mix(NIGHT.rockRim, LIT.rockRim, e, 0.55));
    face.addColorStop(0.22, rgba([0, 0, 0], 0));
    face.addColorStop(1, rgba([0, 0, 0], 0.28));
    c.fillStyle = face;
    c.fillRect(0, L.horizon - L.U, L.W, L.H);
    const sweep = Math.max(0, Math.sin(angle));
    if (sweep > 0.02) {
      c.fillStyle = rgba(BEAM, 0.14 * sweep * (1 - e * 0.45));
      c.fillRect(0, L.horizon - L.U, L.W, L.H);
    }
    c.restore();

    // Sky catches the ridge edge.
    c.beginPath();
    tracePath(c, L.ridge);
    c.strokeStyle = mix(NIGHT.rockRim, LIT.rockRim, e, 0.7);
    c.lineWidth = 1;
    c.stroke();

    // Foam where the sea meets rock.
    const foam = (alpha: number) => mix(NIGHT.foam, LIT.foam, e, alpha);
    const wash = Math.sin(time * 0.9);
    c.save();
    c.lineCap = "round";
    c.beginPath();
    for (let i = 0; i < L.shoreline.length; i++) {
      const p = L.shoreline[i];
      const y = p.y + 1.5 + wash * 1.2 * Math.sin(i * 1.3 + time * 0.6);
      if (i === 0) c.moveTo(p.x, y);
      else c.lineTo(p.x, y);
    }
    c.strokeStyle = foam(0.22 + 0.1 * wash);
    c.lineWidth = 1.4;
    c.stroke();
    for (const s of L.stacks) {
      const base = s.points[0].y;
      c.beginPath();
      c.moveTo(s.x - s.w * 0.62, base + 1);
      c.lineTo(s.x + s.w * 0.62, base + 1);
      c.strokeStyle = foam(0.18 + 0.12 * Math.sin(time * 1.1 + s.x));
      c.lineWidth = 1.2;
      c.stroke();
    }
    c.restore();
  }

  function roundWindow(x: number, y: number, w: number, h: number) {
    c.beginPath();
    c.moveTo(x, y + h);
    c.lineTo(x, y + w * 0.5);
    c.arc(x + w * 0.5, y + w * 0.5, w * 0.5, Math.PI, 0);
    c.lineTo(x + w, y + h);
    c.closePath();
  }

  function drawHouse(e: number, time: number) {
    const { U, towerX: x, towerBase: base } = L;
    const hx = x - 0.7 * U;
    const hw = 0.36 * U;
    const hh = 0.17 * U;
    const depth = 0.09 * U;
    const wall = mix(NIGHT.towerShade, LIT.towerShade, e);
    const side = mix(NIGHT.rock, LIT.towerShade, e);
    const roof = mix(NIGHT.rock, LIT.rock, e);

    c.beginPath();
    c.moveTo(hx + hw, base - hh);
    c.lineTo(hx + hw + depth, base - hh - depth * 0.45);
    c.lineTo(hx + hw + depth, base - depth * 0.45);
    c.lineTo(hx + hw, base);
    c.closePath();
    c.fillStyle = side;
    c.fill();

    c.fillStyle = wall;
    c.fillRect(hx, base - hh, hw, hh);

    c.beginPath();
    c.moveTo(hx - 0.015 * U, base - hh);
    c.lineTo(hx + hw * 0.5, base - hh - 0.09 * U);
    c.lineTo(hx + hw + 0.015 * U, base - hh);
    c.closePath();
    c.fillStyle = roof;
    c.fill();
    c.beginPath();
    c.moveTo(hx + hw, base - hh);
    c.lineTo(hx + hw * 0.5, base - hh - 0.09 * U);
    c.lineTo(hx + hw + depth, base - hh - depth * 0.45 - 0.05 * U);
    c.lineTo(hx + hw + depth, base - hh - depth * 0.45);
    c.closePath();
    c.fillStyle = mix(NIGHT.rockRim, LIT.rock, e);
    c.fill();

    const glow = (0.35 + 0.65 * Math.pow(1 - e, 1.4)) * (0.85 + 0.15 * Math.sin(time * 1.4));
    c.fillStyle = rgba(WINDOW, glow);
    roundWindow(hx + hw * 0.16, base - hh * 0.72, hw * 0.16, hh * 0.38);
    c.fill();
    roundWindow(hx + hw * 0.58, base - hh * 0.72, hw * 0.16, hh * 0.38);
    c.fill();

    c.fillStyle = mix(NIGHT.rock, LIT.rockRim, e);
    c.fillRect(hx + hw * 0.42, base - hh * 0.48, hw * 0.16, hh * 0.48);
    c.beginPath();
    c.arc(hx + hw * 0.5, base - hh * 0.48, hw * 0.08, Math.PI, 0);
    c.fill();
  }

  function drawLighthouse(e: number, time: number) {
    const { U, towerX: x, towerBase: base, towerTop: top } = L;
    const rock = mix(NIGHT.rock, LIT.rock, e);
    drawHouse(e, time);

    const bw = 0.22 * U;
    const tw = 0.132 * U;
    const dark: RGB = [18, 24, 26];
    const lit = mix(NIGHT.towerLit, LIT.towerLit, e);
    const shadeTone = mix(NIGHT.towerShade, LIT.towerShade, e);

    c.beginPath();
    c.ellipse(x + bw * 0.12, base + U * 0.01, bw * 0.72, bw * 0.16, 0, 0, Math.PI * 2);
    c.fillStyle = rgba([0, 0, 0], 0.2);
    c.fill();

    c.beginPath();
    c.ellipse(x, base, bw * 0.58, bw * 0.13, 0, 0, Math.PI * 2);
    c.fillStyle = rock;
    c.fill();

    const shade = c.createLinearGradient(x - bw / 2, 0, x + bw / 2, 0);
    shade.addColorStop(0, shadeTone);
    shade.addColorStop(0.38, lit);
    shade.addColorStop(0.72, shadeTone);
    shade.addColorStop(1, mix(NIGHT.rock, LIT.towerShade, e));
    c.beginPath();
    c.moveTo(x - bw / 2, base);
    c.lineTo(x - tw / 2, top);
    c.lineTo(x + tw / 2, top);
    c.lineTo(x + bw / 2, base);
    c.closePath();
    c.fillStyle = shade;
    c.fill();

    c.beginPath();
    c.ellipse(x, top, tw / 2, tw * 0.16, 0, 0, Math.PI * 2);
    c.fillStyle = lit;
    c.fill();

    const bandY = top + U * 0.4;
    const bandH = U * 0.1;
    const wAt = (y: number) => lerp(tw, bw, (y - top) / (base - top));
    c.beginPath();
    c.moveTo(x - wAt(bandY) / 2, bandY);
    c.lineTo(x + wAt(bandY) / 2, bandY);
    c.lineTo(x + wAt(bandY + bandH) / 2, bandY + bandH);
    c.lineTo(x - wAt(bandY + bandH) / 2, bandY + bandH);
    c.closePath();
    c.fillStyle = rgba(dark, 0.55 + 0.3 * e);
    c.fill();
    c.beginPath();
    c.ellipse(x, bandY, wAt(bandY) / 2, wAt(bandY) * 0.14, 0, 0, Math.PI * 2);
    c.fill();

    for (const t of [0.28, 0.55, 0.78]) {
      const y = lerp(top, base, t);
      const ww = wAt(y) * 0.16;
      c.fillStyle = rgba(dark, 0.55);
      roundWindow(x - ww / 2, y, ww, U * 0.055);
      c.fill();
    }

    const deckY = top - U * 0.008;
    const deckRx = tw * 0.95;
    const deckRy = deckRx * 0.28;
    c.beginPath();
    c.ellipse(x, deckY + U * 0.016, deckRx, deckRy, 0, 0, Math.PI);
    c.fillStyle = mix(NIGHT.rock, LIT.rock, e);
    c.fill();
    c.beginPath();
    c.ellipse(x, deckY, deckRx, deckRy, 0, 0, Math.PI * 2);
    c.fillStyle = rock;
    c.fill();

    const railH = U * 0.038;
    const railRx = deckRx * 0.9;
    const railRy = deckRy * 0.9;
    c.strokeStyle = rock;
    c.lineWidth = Math.max(1, U * 0.008);
    c.beginPath();
    c.ellipse(x, deckY - railH, railRx, railRy, 0, 0, Math.PI * 2);
    c.stroke();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const depth = Math.sin(a);
      if (depth < -0.08) continue;
      const px = x + Math.cos(a) * railRx;
      const py = deckY + Math.sin(a) * railRy;
      c.fillStyle = rock;
      c.fillRect(px - 0.7, py - railH, 1.4, railH);
    }

    const glassBot = deckY - railH;
    const glassTop = glassBot - U * 0.115;
    const lrx = tw * 0.48;
    c.beginPath();
    c.moveTo(x - lrx * 0.72, glassTop);
    c.quadraticCurveTo(x, glassTop - U * 0.085, x + lrx * 0.72, glassTop);
    c.closePath();
    c.fillStyle = rock;
    c.fill();
    c.beginPath();
    c.arc(x, glassTop - U * 0.1, U * 0.012, 0, Math.PI * 2);
    c.fill();
    c.fillRect(x - U * 0.004, glassTop - U * 0.1, U * 0.008, U * 0.028);
  }

  function drawLantern(e: number, angle: number) {
    const { U, towerX: x, towerTop: top, lamp } = L;
    const rock = mix(NIGHT.rock, LIT.rock, e);
    const deckY = top - U * 0.008;
    const railH = U * 0.038;
    const glassBot = deckY - railH;
    const glassTop = glassBot - U * 0.115;
    const lrx = 0.132 * U * 0.48;
    const lry = lrx * 0.22;
    const glow = 0.45 + 0.55 * Math.max(0, Math.cos(angle));

    c.beginPath();
    c.moveTo(x - lrx, glassBot);
    c.lineTo(x - lrx * 0.92, glassTop);
    c.lineTo(x + lrx * 0.92, glassTop);
    c.lineTo(x + lrx, glassBot);
    c.closePath();
    const glass = c.createLinearGradient(x - lrx, 0, x + lrx, 0);
    glass.addColorStop(0, rgba(WINDOW, 0.28 * glow));
    glass.addColorStop(0.48, rgba(FLARE, 0.55 + 0.4 * (1 - e)));
    glass.addColorStop(1, rgba(WINDOW, 0.34 * glow));
    c.fillStyle = glass;
    c.fill();

    c.beginPath();
    c.ellipse(x, glassTop, lrx * 0.92, lry, 0, 0, Math.PI * 2);
    c.fillStyle = rgba(FLARE, 0.75);
    c.fill();
    c.beginPath();
    c.ellipse(x, glassBot, lrx, lry, 0, 0, Math.PI);
    c.fillStyle = rock;
    c.fill();

    for (let i = 0; i < 8; i++) {
      const a = angle + (i / 8) * Math.PI * 2;
      const depth = Math.cos(a);
      if (depth < -0.25) continue;
      const px = x + Math.sin(a) * lrx * 0.96;
      c.strokeStyle = rgba([48, 36, 18], 0.25 + 0.6 * Math.max(0, depth));
      c.lineWidth = 0.7 + 1.5 * Math.max(0, depth);
      c.beginPath();
      c.moveTo(px, glassBot - lry * 0.2);
      c.lineTo(px, glassTop);
      c.stroke();
    }

    c.beginPath();
    c.arc(lamp.x, lamp.y, U * 0.012, 0, Math.PI * 2);
    c.fillStyle = rgba(FLARE, 0.9);
    c.fill();
  }

  function drawBeam(e: number, angle: number) {
    const { lamp, U, W } = L;
    const sx = -Math.sin(angle);
    const cz = Math.cos(angle);
    const facing = Math.max(0, cz);
    const dir = sx >= 0 ? 1 : -1;
    const reach = dir > 0 ? W - lamp.x : lamp.x;
    const len = reach * 1.2 * (0.08 + 0.92 * Math.abs(sx)) + U * 0.2;
    // Behind the lantern when pointing away.
    const eclipse = cz < 0 ? smoothstep(0.04, 0.5, Math.abs(sx)) : 1;
    const halfAngle = ((2.4 + 15 * facing * facing) * Math.PI) / 180;
    const hw = Math.tan(halfAngle) * len + U * 0.02;
    const tipX = lamp.x + dir * len;
    const tipY = lamp.y - len * 0.02;
    const strength = lerp(0.26, 0.36, e) * eclipse * (0.72 + 0.28 * facing);

    c.save();
    c.globalCompositeOperation = "screen";
    const cone = (width: number, alpha: number) => {
      const g = c.createLinearGradient(lamp.x, lamp.y, tipX, tipY);
      g.addColorStop(0, rgba(BEAM, alpha));
      g.addColorStop(0.55, rgba(BEAM, alpha * 0.45));
      g.addColorStop(1, rgba(BEAM, 0));
      c.beginPath();
      c.moveTo(lamp.x, lamp.y - U * 0.025);
      c.lineTo(tipX, tipY - width);
      c.lineTo(tipX, tipY + width);
      c.lineTo(lamp.x, lamp.y + U * 0.025);
      c.closePath();
      c.fillStyle = g;
      c.fill();
    };
    if (strength > 0.005) {
      cone(hw * 1.9, strength * 0.35);
      cone(hw * 0.55, strength);
    }

    const flareR = U * (0.07 + 0.55 * Math.pow(facing, 4));
    const flare = c.createRadialGradient(lamp.x, lamp.y, 0, lamp.x, lamp.y, flareR);
    flare.addColorStop(0, rgba(FLARE, 0.95));
    flare.addColorStop(0.3, rgba(FLARE, 0.35));
    flare.addColorStop(1, rgba(FLARE, 0));
    c.fillStyle = flare;
    c.fillRect(lamp.x - flareR, lamp.y - flareR, flareR * 2, flareR * 2);

    // The instant the beam reaches you: a short pulse, not a long wash.
    const toViewer = Math.atan2(Math.sin(angle), Math.cos(angle));
    const flash = 0.42 * Math.exp(-Math.pow(toViewer / 0.08, 2)) * (1 - e * 0.5);
    if (flash > 0.004) {
      c.fillStyle = rgba(FLARE, flash);
      c.fillRect(0, 0, L.W, L.H);
    }

    const poolX = lamp.x + sx * U * 0.9;
    const poolY = L.waterY + L.U * 0.22;
    const poolR = U * (0.35 + 0.9 * (1 - facing * 0.4));
    const pool = c.createRadialGradient(poolX, poolY, 0, poolX, poolY, poolR);
    pool.addColorStop(0, rgba(BEAM, 0.22 * eclipse * (0.35 + 0.65 * Math.max(facing, Math.abs(sx) * 0.5))));
    pool.addColorStop(1, rgba(BEAM, 0));
    c.fillStyle = pool;
    c.beginPath();
    c.ellipse(poolX, poolY, poolR, poolR * 0.28, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  function drawSpray(e: number) {
    if (!spray.length) return;
    for (const p of spray) {
      const a = Math.pow(1 - p.age / p.life, 1.6) * 0.55;
      c.fillStyle = mix(NIGHT.foam, LIT.foam, e, a);
      c.beginPath();
      c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      c.fill();
    }
  }

  function draw(frame: ShoreFrame, dt: number) {
    const e = clamp01(frame.exposure);
    const facing = Math.max(0, Math.cos(frame.angle));
    updateSpray(frame.time, dt);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawSky(e, frame.time);
    drawSea(e, frame.time, facing, frame.angle);
    drawLand(e, frame.time, frame.angle);
    drawLighthouse(e, frame.time);
    drawSpray(e);
    drawBeam(e, frame.angle);
    drawLantern(e, frame.angle);
  }

  return { resize, draw };
}
