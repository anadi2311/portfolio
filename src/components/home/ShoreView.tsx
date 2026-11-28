"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Bloom, EffectComposer, Noise, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { shoreClock, shoreSmooth } from "./shore-clock";

const NIGHT = {
  // Steady dark night (the look after the old first-swing flash). Ambient never rides the beam.
  skyTop: new THREE.Color("#0a1c38"),
  skyLow: new THREE.Color("#1a4a88"),
  water: new THREE.Color("#1c5c9e"),
  fog: new THREE.Color("#0e2c4c"),
  hemiSky: new THREE.Color("#2a78c8"),
  hemiGround: new THREE.Color("#142838"),
  horizon: new THREE.Color(0.08, 0.22, 0.45),
};
const LIT = {
  skyTop: new THREE.Color("#4a2f62"),
  skyLow: new THREE.Color("#f0a06a"),
  // Sunset sea stays cool blue; warmth lives in the sky and foam crests.
  water: new THREE.Color("#5a8fb8"),
  fog: new THREE.Color("#e8a878"),
  hemiSky: new THREE.Color("#ffb888"),
  hemiGround: new THREE.Color("#8a4a38"),
  horizon: new THREE.Color(1.0, 0.58, 0.36),
};

const ROCK_AT = new THREE.Vector2(2.72, -0.05);
/** Low evening sun: well over the sky so bloom catches the disc and it reads against the haze. */
const SUN_HOT = new THREE.Color(2.6, 1.45, 0.62);
/** Water plane height and half its depth: the sea's far edge is the horizon the sun sits on. */
const SEA_Y = 0.14;
const SEA_HALF_DEPTH = 24;
const FLARE_HOT = new THREE.Color(3, 2.6, 2);

function paintStone() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 1024;
  const g = c.getContext("2d");
  if (!g) return new THREE.CanvasTexture(c);
  g.fillStyle = "#b7a48c";
  g.fillRect(0, 0, 512, 1024);
  const rows = 42;
  const bh = 1024 / rows;
  const bw = 52;
  for (let row = 0; row < rows; row++) {
    const offset = (row % 2) * (bw * 0.5);
    const baseCourse = row < 3;
    for (let col = -1; col < 12; col++) {
      const n = Math.sin(row * 12.9898 + col * 78.233) * 43758.5453;
      const f = n - Math.floor(n);
      const lite = 176 + f * 42;
      let r = lite + 26;
      let gg = lite + 4;
      let b = lite - 28;
      if (baseCourse) {
        r -= 34;
        gg -= 30;
        b -= 18;
      }
      g.fillStyle = `rgb(${Math.max(0, Math.min(255, r))},${Math.max(0, Math.min(255, gg))},${Math.max(0, Math.min(255, b))})`;
      const x = col * bw + offset + 1.6;
      const y = row * bh + 1.2;
      g.fillRect(x, y, bw - 3.2, bh - 2.4);
      g.fillStyle = "rgba(80,62,36,0.07)";
      g.fillRect(x, y + bh - 4, bw - 3.2, 1.4);
    }
  }
  g.globalAlpha = 0.14;
  for (let i = 0; i < 16; i++) {
    const x = (i * 83) % 512;
    g.fillStyle = "rgba(70,54,32,0.55)";
    g.fillRect(x, 0, 3, 1024);
  }
  g.globalAlpha = 1;
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  map.wrapS = THREE.RepeatWrapping;
  return map;
}

function useStone() {
  return useMemo(() => paintStone(), []);
}

function useTower() {
  return useMemo(() => {
    const pts = [
      new THREE.Vector2(0.4, 0),
      new THREE.Vector2(0.44, 0.05),
      new THREE.Vector2(0.36, 0.11),
      new THREE.Vector2(0.34, 0.75),
      new THREE.Vector2(0.31, 1.55),
      new THREE.Vector2(0.29, 1.98),
      new THREE.Vector2(0.33, 2.06),
      new THREE.Vector2(0.4, 2.12),
      new THREE.Vector2(0.42, 2.18),
      new THREE.Vector2(0.4, 2.22),
      new THREE.Vector2(0.3, 2.26),
    ];
    return new THREE.LatheGeometry(pts, 64);
  }, []);
}

function useSeaStack() {
  return useMemo(() => {
    const fade = (t: number) => t * t * (3 - 2 * t);
    const hash = (ix: number, iy: number, iz: number) => {
      const s = Math.sin(ix * 127.1 + iy * 311.7 + iz * 74.7) * 43758.5453;
      return s - Math.floor(s);
    };
    const noiseAt = (x: number, y: number, z: number) => {
      const ix = Math.floor(x);
      const iy = Math.floor(y);
      const iz = Math.floor(z);
      const fx = fade(x - ix);
      const fy = fade(y - iy);
      const fz = fade(z - iz);
      const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
      const n = (dx: number, dy: number, dz: number) => hash(ix + dx, iy + dy, iz + dz);
      const x00 = lerp(n(0, 0, 0), n(1, 0, 0), fx);
      const x10 = lerp(n(0, 1, 0), n(1, 1, 0), fx);
      const x01 = lerp(n(0, 0, 1), n(1, 0, 1), fx);
      const x11 = lerp(n(0, 1, 1), n(1, 1, 1), fx);
      return lerp(lerp(x00, x10, fy), lerp(x01, x11, fy), fz);
    };
    const fbm = (x: number, y: number, z: number) => {
      let a = 0;
      let amp = 1;
      let f = 1.5;
      let sum = 0;
      for (let o = 0; o < 3; o++) {
        a += amp * (noiseAt(x * f, y * f, z * f) * 2 - 1);
        sum += amp;
        amp *= 0.5;
        f *= 2.1;
      }
      return a / sum;
    };
    const h1 = (n: number) => hash(n, n * 1.7, n * 0.4);

    const makeRock = (seed: number, crown = false, beak: -1 | 0 | 1 = 0) => {
      // Faceted base reads as stone; a sphere always softens into an egg.
      const source = new THREE.IcosahedronGeometry(1, 3);
      const srcPos = source.attributes.position;
      const weldedId = new Map<string, number>();
      const lookup: number[] = [];
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i < srcPos.count; i++) {
        const key = `${srcPos.getX(i).toFixed(4)},${srcPos.getY(i).toFixed(4)},${srcPos.getZ(i).toFixed(4)}`;
        let id = weldedId.get(key);
        if (id === undefined) {
          id = pts.length;
          weldedId.set(key, id);
          pts.push(new THREE.Vector3(srcPos.getX(i), srcPos.getY(i), srcPos.getZ(i)));
        }
        lookup.push(id);
      }
      const corners: number[] = [];
      if (source.index) {
        for (let i = 0; i < source.index.count; i++) corners.push(lookup[source.index.getX(i)]);
      } else {
        for (let i = 0; i < lookup.length; i += 3) {
          corners.push(lookup[i], lookup[i + 1], lookup[i + 2]);
        }
      }
      source.dispose();
      const count = pts.length;
      const adj: number[][] = Array.from({ length: count }, () => []);
      const link = (a: number, b: number) => {
        if (!adj[a].includes(b)) adj[a].push(b);
      };
      for (let i = 0; i < corners.length; i += 3) {
        const a = corners[i];
        const b = corners[i + 1];
        const c = corners[i + 2];
        link(a, b);
        link(b, a);
        link(b, c);
        link(c, b);
        link(c, a);
        link(a, c);
      }
      const nrm = new THREE.Vector3();
      const r0 = new THREE.Vector3();
      const tmp = new THREE.Vector3();
      const scrape = (dir: THREE.Vector3, strength: number, radius: number) => {
        let center = 0;
        let best = -Infinity;
        for (let i = 0; i < count; i++) {
          const d = pts[i].dot(dir);
          if (d > best) {
            best = d;
            center = i;
          }
        }
        nrm.copy(dir).normalize();
        r0.copy(pts[center]).addScaledVector(nrm, -strength);
        const seen = new Uint8Array(count);
        const stack = [center];
        const r2 = radius * radius;
        while (stack.length > 0) {
          const i = stack.pop();
          if (i === undefined || seen[i]) continue;
          seen[i] = 1;
          const dist = nrm.dot(tmp.copy(pts[i]).sub(r0));
          tmp.copy(pts[i]).addScaledVector(nrm, -dist);
          if (tmp.distanceToSquared(r0) > r2) continue;
          pts[i].copy(tmp);
          for (const nb of adj[i]) stack.push(nb);
        }
      };
      // Deeper, wider cuts → cliffs and shelves instead of a polished oval.
      for (let k = 0; k < 8; k++) {
        const ax = h1(seed * 13 + k * 5) * Math.PI * 2;
        const ay = (h1(seed * 9 + k) - 0.5) * 0.95;
        scrape(
          new THREE.Vector3(Math.cos(ax), ay, Math.sin(ax)),
          0.07 + h1(seed + k * 3) * 0.09,
          0.22 + h1(seed * 4 + k) * 0.16,
        );
      }
      // Flat thin crown for the tower pad — a shelf, not a thick egg.
      if (crown) {
        for (let i = 0; i < count; i++) {
          if (pts[i].y > 0.28) {
            const rim = fbm(pts[i].x * 3.4 + seed, pts[i].z * 3.4, seed * 0.7);
            pts[i].y = 0.28 + (pts[i].y - 0.28) * 0.12 + rim * 0.02;
          }
          if (pts[i].y < -0.05) {
            pts[i].y = -0.05 + (pts[i].y + 0.05) * 0.35;
          }
        }
      }
      // Bird-beak spur into the sea: stretch oceanward (+z), taper tip, dip into water.
      if (beak !== 0) {
        for (let i = 0; i < count; i++) {
          const side = beak; // -1 left, +1 right
          const towardSea = Math.max(0, pts[i].z);
          const sideBias = Math.max(0, pts[i].x * side);
          const t = Math.min(1, towardSea * 0.85 + sideBias * 0.35);
          pts[i].z += towardSea * 0.95 + t * 0.55;
          pts[i].x += side * (0.12 + t * 0.38);
          pts[i].y -= t * 0.42;
          // Pinch the tip so it reads as a beak, not a blob.
          const pinch = 1 - t * 0.55;
          pts[i].x = pts[i].x * (0.55 + pinch * 0.45) + side * t * 0.08;
          pts[i].y *= 0.7 + pinch * 0.3;
        }
      }
      for (let i = 0; i < count; i++) {
        const len = pts[i].length();
        if (len > (beak ? 1.65 : 1.42)) pts[i].multiplyScalar((beak ? 1.65 : 1.42) / len);
        const grit = fbm(pts[i].x * 2.4 + seed, pts[i].y * 2.1, pts[i].z * 2.4);
        const outward = pts[i].clone();
        if (outward.lengthSq() > 1e-6) {
          outward.normalize();
          pts[i].addScaledVector(outward, grit * (crown ? 0.04 : beak ? 0.05 : 0.07));
        }
        pts[i].x *= crown ? 1.06 : 1.04;
        pts[i].z *= crown ? 1.04 : beak ? 1.12 : 1.02;
        if (!crown && !beak && pts[i].y > 0.1) pts[i].y *= 0.92;
      }
      return { pts, lookup: corners };
    };

    // Tower on interlocking pile; left/right ocean spurs read as beaks in the water.
    const pile: {
      seed: number;
      sx: number;
      sy: number;
      sz: number;
      x: number;
      y: number;
      z: number;
      crown: boolean;
      beak: -1 | 0 | 1;
    }[] = [
      { seed: 7.1, sx: 1.85, sy: 1.28, sz: 1.58, x: 0.0, y: 0.55, z: 0.04, crown: false, beak: 0 },
      { seed: 5.6, sx: 1.55, sy: 0.72, sz: 1.85, x: -0.95, y: 0.08, z: 0.55, crown: false, beak: -1 },
      { seed: 8.4, sx: 1.48, sy: 0.68, sz: 1.78, x: 0.98, y: 0.06, z: 0.58, crown: false, beak: 1 },
      { seed: 3.8, sx: 1.48, sy: 0.95, sz: 1.45, x: -0.1, y: 0.24, z: 0.55, crown: false, beak: 0 },
      { seed: 11.1, sx: 1.38, sy: 0.88, sz: 1.15, x: 0.2, y: 0.26, z: -0.58, crown: false, beak: 0 },
      { seed: 6.7, sx: 1.15, sy: 0.55, sz: 1.35, x: -0.62, y: -0.05, z: 1.05, crown: false, beak: -1 },
      { seed: 9.3, sx: 1.1, sy: 0.52, sz: 1.28, x: 0.65, y: -0.06, z: 1.0, crown: false, beak: 1 },
      { seed: 4.4, sx: 1.12, sy: 0.7, sz: 0.92, x: -0.9, y: 0.1, z: -0.18, crown: false, beak: 0 },
      { seed: 14.2, sx: 1.15, sy: 0.72, sz: 0.95, x: 0.88, y: 0.08, z: -0.25, crown: false, beak: 0 },
      { seed: 16.5, sx: 0.95, sy: 0.5, sz: 1.05, x: 0.05, y: -0.08, z: 1.15, crown: false, beak: 0 },
    ];

    const positions: number[] = [];
    const indices: number[] = [];
    for (const rock of pile) {
      const { pts, lookup } = makeRock(rock.seed, rock.crown, rock.beak);
      const offset = positions.length / 3;
      for (const pt of pts) {
        positions.push(pt.x * rock.sx + rock.x, pt.y * rock.sy + rock.y, pt.z * rock.sz + rock.z);
      }
      for (let i = 0; i < lookup.length; i += 3) {
        const a = pts[lookup[i]];
        const b = pts[lookup[i + 1]];
        const c = pts[lookup[i + 2]];
        const ab = a.distanceTo(b);
        const bc = b.distanceTo(c);
        const ca = c.distanceTo(a);
        const longest = Math.max(ab, bc, ca);
        const span = (ab + bc + ca) / 2;
        const area2 = span * (span - ab) * (span - bc) * (span - ca);
        if (longest < 1e-4 || area2 <= 0 || Math.sqrt(area2) / (longest * longest) < 0.02) continue;
        indices.push(lookup[i] + offset, lookup[i + 1] + offset, lookup[i + 2] + offset);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    const posAttr = geo.attributes.position;
    let minY = Infinity;
    for (let i = 0; i < posAttr.count; i++) {
      minY = Math.min(minY, posAttr.getY(i));
    }
    // Keep a flat seat under the tower on the boulder tops.
    const targetMin = -0.28;
    const sink = Math.max(0, minY - targetMin);
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const y = posAttr.getY(i) - sink;
      const z = posAttr.getZ(i);
      const nearPad = x * x + z * z < 0.42 * 0.42;
      if (nearPad && y > 1.28) posAttr.setY(i, 1.48);
      else posAttr.setY(i, y);
    }
    geo.computeVertexNormals();
    const norms = geo.attributes.normal;
    const colors = new Float32Array(posAttr.count * 3);
    const tmp = new THREE.Vector3();
    const nrm = new THREE.Vector3();
    for (let i = 0; i < posAttr.count; i++) {
      tmp.fromBufferAttribute(posAttr, i);
      nrm.fromBufferAttribute(norms, i);
      const region = fbm(tmp.x * 0.7, tmp.y * 0.7, tmp.z * 0.7);
      const crack = fbm(tmp.x * 2.6 + 4, tmp.y * 2.6, tmp.z * 2.6);
      let r = 0.58 + region * 0.1;
      let g = 0.55 + region * 0.06;
      let b = 0.5 + region * 0.03;
      if (crack < -0.28) {
        r *= 0.7;
        g *= 0.71;
        b *= 0.74;
      }
      const up = Math.max(0, nrm.y);
      if (up < 0.15) {
        r *= 0.86;
        g *= 0.86;
        b *= 0.88;
      }
      if (tmp.y < 0.2) {
        const wet = Math.min(1, (0.2 - tmp.y) / 0.5);
        r *= 1 - wet * 0.48;
        g *= 1 - wet * 0.44;
        b *= 1 - wet * 0.36;
      }
      colors[i * 3] = r;
      colors[i * 3 + 1] = g;
      colors[i * 3 + 2] = b;
    }
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    return geo;
  }, []);
}

function useCone() {
  return useMemo(() => {
    const geo = new THREE.ConeGeometry(0.72, 11, 40, 1, true);
    geo.translate(0, -5.5, 0);
    geo.rotateX(Math.PI / 2);
    return geo;
  }, []);
}

const skyVert = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/**
 * These shaders were graded straight to the screen. The film pass treats output as linear
 * and encodes it, so hand it linear to keep the original grade.
 */
const TO_LINEAR = /* glsl */ `
  vec3 toLinear(vec3 c) { return pow(max(c, vec3(0.0)), vec3(2.2)); }
`;

const skyFrag = /* glsl */ `
  ${TO_LINEAR}
  uniform float uExposure;
  uniform vec3 uSunDir;
  uniform float uSunAmt;
  varying vec3 vDir;
  void main() {
    vec3 dir = normalize(vDir);
    float h = dir.y;
    float up = smoothstep(-0.08, 0.78, h);
    vec3 night = mix(vec3(0.07, 0.22, 0.45), vec3(0.04, 0.1, 0.26), up);
    vec3 day = mix(vec3(0.98, 0.52, 0.28), vec3(0.28, 0.2, 0.42), up);
    vec3 col = mix(night, day, uExposure);
    float horizon = exp(-pow(h * 2.8, 2.0));
    vec3 duskBand = vec3(1.0, 0.42, 0.18);
    vec3 nightBand = vec3(0.08, 0.18, 0.36);
    col += mix(nightBand, duskBand, uExposure) * horizon * mix(0.28, 0.42, uExposure);
    // Soft magenta lift just above the sun line.
    float belt = exp(-pow((h - 0.08) * 5.5, 2.0));
    col += vec3(0.55, 0.18, 0.32) * belt * uExposure * 0.22;
    // Evening sun scattered through haze: a wide amber halo hugging the horizon and a
    // tighter corona. Kept soft — a hot sky core blew out to the disc's brightness and hid it.
    float toSun = max(dot(dir, uSunDir), 0.0);
    float hug = exp(-pow(max(h, 0.0) * 6.0, 2.0));
    // Low green keeps the haze under the bloom threshold: amber glow, not a yellow blowout.
    col += vec3(0.9, 0.22, 0.06) * pow(toSun, 6.0) * hug * 0.14 * uSunAmt;
    col += vec3(1.0, 0.3, 0.08) * pow(toSun, 30.0) * 0.07 * uSunAmt;
    gl_FragColor = vec4(toLinear(col), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const GERSTNER_N = /* glsl */ `
  vec3 gerstnerN(vec2 xz, vec2 dir, float steep, float length, float speed, float t) {
    float k = 6.2831853 / length;
    float c = sqrt(9.8 / k);
    vec2 d = normalize(dir);
    float f = k * (dot(d, xz) - c * speed * t);
    float wa = steep;
    return vec3(-d.x * wa * cos(f), 1.0, -d.y * wa * cos(f));
  }
  // Swell normal per pixel: per-vertex normals showed the mesh grid through the shading.
  vec3 swellNormal(vec2 xz, float t) {
    vec3 n = gerstnerN(xz, vec2(0.9, 0.12), 0.045, 16.0, 0.16, t);
    n += gerstnerN(xz, vec2(-0.25, 0.95), 0.032, 9.1, 0.24, t + 4.2);
    n += gerstnerN(xz, vec2(0.6, -0.75), 0.024, 5.7, 0.37, t + 1.6);
    n += gerstnerN(xz, vec2(-0.85, -0.3), 0.018, 3.4, 0.51, t + 7.1);
    n += gerstnerN(xz, vec2(0.2, 0.35), 0.012, 2.1, 0.68, t + 2.4);
    // Wave space runs along the plane's local xy; world z is local -y.
    return vec3(n.x, 1.0, -n.z);
  }
`;

const waterVert = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorld;
  varying float vHeight;
  varying vec2 vWave;

  vec3 gerstner(vec2 xz, vec2 dir, float steep, float length, float speed, float t) {
    float k = 6.2831853 / length;
    float c = sqrt(9.8 / k);
    vec2 d = normalize(dir);
    float f = k * (dot(d, xz) - c * speed * t);
    float a = steep / k;
    return vec3(d.x * (a * cos(f)), a * sin(f), d.y * (a * cos(f)));
  }

  void main() {
    vec3 p = position;
    vec2 xz = p.xy;
    float t = uTime;
    vec3 g = gerstner(xz, vec2(0.9, 0.12), 0.045, 16.0, 0.16, t);
    g += gerstner(xz, vec2(-0.25, 0.95), 0.032, 9.1, 0.24, t + 4.2);
    g += gerstner(xz, vec2(0.6, -0.75), 0.024, 5.7, 0.37, t + 1.6);
    g += gerstner(xz, vec2(-0.85, -0.3), 0.018, 3.4, 0.51, t + 7.1);
    g += gerstner(xz, vec2(0.2, 0.35), 0.012, 2.1, 0.68, t + 2.4);
    vWave = xz;
    p.x += g.x;
    p.y += g.z;
    p.z += g.y;
    vHeight = g.y;
    vec4 world = modelMatrix * vec4(p, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const waterFrag = /* glsl */ `
  ${TO_LINEAR}
  ${GERSTNER_N}
  uniform float uTime;
  uniform float uExposure;
  uniform vec3 uNight;
  uniform vec3 uLit;
  uniform vec2 uRock;
  uniform vec3 uSky;
  uniform vec3 uSun;
  uniform float uSunAmt;
  uniform vec3 uMoon;
  uniform float uMoonAmt;
  uniform vec3 uLamp;
  uniform vec2 uBeam;
  uniform float uBeamAmt;
  varying vec3 vWorld;
  varying float vHeight;
  varying vec2 vWave;

  // Fine chop the big swells can't carry: it breaks the sun into glitter.
  // Directions sit off-axis and never parallel, so crossings don't line up into a lattice.
  vec2 chop(vec2 p, vec2 d, float f, float s, float t) {
    return d * cos(dot(d, p) * f + t * s);
  }
  vec3 ripple(vec2 p, float t) {
    vec2 g = chop(p, vec2(0.956, 0.292), 6.3, 1.3, t) * 0.05;
    g += chop(p, vec2(0.326, 0.946), 8.9, -1.7, t) * 0.04;
    g += chop(p, vec2(-0.391, 0.921), 11.7, 2.1, t) * 0.035;
    g += chop(p, vec2(-0.857, 0.515), 14.9, -2.4, t) * 0.028;
    g += chop(p, vec2(0.799, 0.602), 19.3, 2.9, t) * 0.022;
    g += chop(p, vec2(-0.656, 0.755), 7.7, -1.1, t) * 0.045;
    return vec3(g.x, 0.0, g.y);
  }

  void main() {
    vec3 deep = mix(uNight, uLit, uExposure);
    float crest = smoothstep(-0.03, 0.04, vHeight);
    // Night keeps more of the base blue so the sea is readable; day still deepens troughs.
    float trough = mix(0.78, 0.62, uExposure);
    vec3 col = mix(deep * trough, deep * 1.12, crest);
    // Soft gold kiss on wave tops under sunset — not a red wash on the whole sea.
    vec3 duskGlint = vec3(1.0, 0.72, 0.48);
    col = mix(col, mix(col, duskGlint, 0.35), crest * uExposure * 0.28);
    float d = length(vWorld.xz - uRock);
    float shore = smoothstep(1.35, 0.72, d);
    float fleck = sin(vWorld.x * 2.4 + uTime * 0.6) * sin(vWorld.z * 1.8 - uTime * 0.45);
    col = mix(col, deep * 1.35, shore * smoothstep(0.2, 0.85, fleck * 0.5 + 0.5) * 0.22);

    vec3 V = normalize(cameraPosition - vWorld);
    // Chop thins out with distance: far ripples go sub-pixel and shimmer into moire.
    float chopFade = mix(1.0, 0.3, smoothstep(10.0, 34.0, length(cameraPosition - vWorld)));
    vec3 N = normalize(normalize(swellNormal(vWave, uTime)) + ripple(vWorld.xz, uTime) * chopFade);
    // The far sea mirrors the horizon; the near sea stays deep.
    float fres = pow(1.0 - max(dot(N, V), 0.0), 4.0);
    col = mix(col, uSky, clamp(fres * 0.6, 0.0, 0.42));

    vec3 Ls = normalize(uSun - vWorld);
    float sun = pow(max(dot(N, normalize(Ls + V)), 0.0), 900.0);
    float sunPath = pow(max(dot(N, normalize(Ls + V)), 0.0), 60.0);
    col += vec3(1.0, 0.82, 0.52) * (sun * 5.0 + sunPath * 0.16) * uSunAmt;

    vec3 Lm = normalize(uMoon - vWorld);
    float moon = pow(max(dot(N, normalize(Lm + V)), 0.0), 700.0);
    float moonPath = pow(max(dot(N, normalize(Lm + V)), 0.0), 50.0);
    col += vec3(0.78, 0.84, 0.95) * (moon * 3.2 + moonPath * 0.12) * uMoonAmt;

    // Where the beam lies on the sea.
    vec2 w = vWorld.xz - uLamp.xz;
    float along = dot(w, uBeam);
    float across = length(w - along * uBeam);
    float pool = smoothstep(0.35 + along * 0.075, 0.0, across) * smoothstep(0.0, 1.2, along) * exp(-along * 0.09);
    vec3 Ll = normalize(uLamp - vWorld);
    float lampSpec = pow(max(dot(N, normalize(Ll + V)), 0.0), 220.0);
    col += vec3(1.0, 0.86, 0.62) * (pool * 0.32 + lampSpec * pool * 3.0) * uBeamAmt;

    gl_FragColor = vec4(toLinear(col), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const beamVert = /* glsl */ `
  varying float vAlong;
  varying float vRad;
  void main() {
    vAlong = clamp(-position.z / 11.0, 0.0, 1.0);
    vRad = length(position.xy) / max(0.04, vAlong * 0.72);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const starVert = /* glsl */ `
  attribute float aSeed;
  uniform float uTime;
  uniform float uExposure;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (1.4 + aSeed * 2.0) * (260.0 / max(1.0, -mv.z));
    float n = fract(sin(aSeed * 127.1) * 43758.5453);
    float rate = mix(0.35, 3.4, fract(sin(aSeed * 91.7) * 23421.6));
    float phase = aSeed * 47.3 + n * 12.0;
    float cycle = fract(uTime * rate * 0.35 + phase);
    float flash = smoothstep(0.0, 0.04, cycle) * smoothstep(0.14, 0.06, cycle);
    float base = 0.22 + n * 0.35;
    float slow = 0.55 + 0.45 * sin(uTime * (0.18 + n * 0.55) + phase);
    float tw = n > 0.42 ? mix(base, 1.0, flash) : mix(0.5, 1.0, slow);
    vAlpha = tw * (1.0 - uExposure);
  }
`;

const starFrag = /* glsl */ `
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.12, d) * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(0.97, 0.95, 0.9, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const moonVert = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vN;
  void main() {
    vUv = uv;
    vN = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const moonFrag = /* glsl */ `
  ${TO_LINEAR}
  uniform sampler2D uMap;
  varying vec2 vUv;
  varying vec3 vN;
  void main() {
    vec3 tex = texture2D(uMap, vUv).rgb;
    float l = dot(tex, vec3(0.299, 0.587, 0.114));
    float lifted = smoothstep(0.0, 0.75, pow(max(l, 0.0), 0.62));
    vec3 col = mix(vec3(0.7, 0.72, 0.76), vec3(1.0, 0.985, 0.94), lifted);
    float facing = clamp(vN.z, 0.0, 1.0);
    col *= mix(0.94, 1.0, pow(facing, 0.22));
    gl_FragColor = vec4(toLinear(col), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const beamFrag = /* glsl */ `
  uniform float uStrength;
  varying float vAlong;
  varying float vRad;
  void main() {
    float soft = smoothstep(1.15, 0.05, vRad);
    float core = smoothstep(0.42, 0.0, vRad);
    float fade = exp(-vAlong * 1.7);
    float a = (soft * 0.28 + core * 0.55) * fade * uStrength;
    gl_FragColor = vec4(0.95, 0.9, 0.78, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function ShoreWorld() {
  const stack = useSeaStack();
  const tower = useTower();
  const stone = useStone();
  const cone = useCone();
  const beamRig = useRef<THREE.Group>(null);
  const spot = useRef<THREE.SpotLight>(null);
  const target = useRef<THREE.Object3D>(null);
  const stoneMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#ffffff",
        roughness: 0.96,
        metalness: 0.02,
        vertexColors: true,
      }),
    [],
  );
  const key = useRef<THREE.DirectionalLight>(null);
  const towerMat = useRef<THREE.MeshStandardMaterial>(null);
  const skyMat = useRef<THREE.ShaderMaterial>(null);
  const waterMat = useRef<THREE.ShaderMaterial>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const fill = useRef<THREE.DirectionalLight>(null);
  const stars = useRef<THREE.ShaderMaterial>(null);
  const landRef = useRef<THREE.Group>(null);
  const moonRig = useRef<THREE.Group>(null);
  const sunRig = useRef<THREE.Group>(null);
  const sunGlow = useRef<THREE.Sprite>(null);
  const lanternMat = useRef<THREE.MeshStandardMaterial>(null);
  const lanternLight = useRef<THREE.PointLight>(null);
  const beamMat = useRef<THREE.ShaderMaterial>(null);
  const beamMesh = useRef<THREE.Mesh>(null);
  const scratchRef = useRef<{
    keyColor: THREE.Color;
    fillColor: THREE.Color;
    leftDir: THREE.Vector3;
    coneDir: THREE.Vector3;
    toCam: THREE.Vector3;
    lampWorld: THREE.Vector3;
    skyLow: THREE.Color;
    fogColor: THREE.Color;
    beamDir: THREE.Vector3;
    origin: THREE.Vector3;
    hemiSky: THREE.Color;
    hemiGround: THREE.Color;
    viewDir: THREE.Vector3;
    toSun: THREE.Vector3;
  } | null>(null);

  const starGeo = useMemo(() => {
    const count = 320;
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const seeded = (n: number) => {
      const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
      return x - Math.floor(x);
    };
    for (let i = 0; i < count; i++) {
      const theta = seeded(i * 3 + 1) * Math.PI * 2;
      const y = 0.18 + seeded(i * 3 + 2) * 0.82;
      const ring = Math.sqrt(Math.max(0, 1 - y * y));
      const radius = 42;
      positions[i * 3] = Math.cos(theta) * ring * radius;
      positions[i * 3 + 1] = y * radius * 0.72;
      positions[i * 3 + 2] = Math.sin(theta) * ring * radius;
      seeds[i] = seeded(i * 3 + 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    return geo;
  }, []);

  const moonMap = useMemo(() => {
    const tex = new THREE.TextureLoader().load("/cinematic/moon.jpg");
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }, []);

  const glowMap = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d");
    if (!g) return new THREE.CanvasTexture(c);
    const grd = g.createRadialGradient(128, 128, 18, 128, 128, 128);
    grd.addColorStop(0, "rgba(255,250,236,0.5)");
    grd.addColorStop(0.42, "rgba(255,246,226,0.12)");
    grd.addColorStop(1, "rgba(255,246,226,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  const sunGlowMap = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d");
    if (!g) return new THREE.CanvasTexture(c);
    // Soft haze, not a hard ball: most energy is a thin horizon smear.
    const grd = g.createRadialGradient(128, 128, 4, 128, 128, 128);
    grd.addColorStop(0, "rgba(255,190,120,0.55)");
    grd.addColorStop(0.18, "rgba(255,130,60,0.22)");
    grd.addColorStop(0.5, "rgba(255,100,40,0.06)");
    grd.addColorStop(1, "rgba(255,60,20,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  const sunDiscMap = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d");
    if (!g) return new THREE.CanvasTexture(c);
    // Hot pale core, warmer limb, a soft (not cut-out) edge.
    const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grd.addColorStop(0, "rgba(255,248,226,1)");
    grd.addColorStop(0.55, "rgba(255,226,170,1)");
    grd.addColorStop(0.86, "rgba(255,170,96,1)");
    grd.addColorStop(0.95, "rgba(255,140,70,0.55)");
    grd.addColorStop(1, "rgba(255,120,60,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  // Night defaults (0): a day init flashed a bright sky for a frame before useFrame ran.
  const skyUniforms = useMemo(
    () => ({
      uExposure: { value: 0 },
      uSunDir: { value: new THREE.Vector3(0, 0.02, -1) },
      uSunAmt: { value: 0 },
    }),
    [],
  );
  const starUniforms = useMemo(() => ({ uTime: { value: 0 }, uExposure: { value: 0 } }), []);
  const moonUniforms = useMemo(() => ({ uMap: { value: moonMap } }), [moonMap]);
  const waterUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uExposure: { value: 0 },
      uNight: { value: NIGHT.water },
      uLit: { value: LIT.water },
      uRock: { value: ROCK_AT },
      uSky: { value: NIGHT.horizon.clone() },
      uSun: { value: new THREE.Vector3(0, 1, -30) },
      uSunAmt: { value: 0 },
      uMoon: { value: new THREE.Vector3(0, 4, -30) },
      uMoonAmt: { value: 0 },
      uLamp: { value: new THREE.Vector3() },
      uBeam: { value: new THREE.Vector2(-1, 0) },
      uBeamAmt: { value: 0 },
    }),
    [],
  );
  const flare = useRef<THREE.Sprite>(null);
  const streak = useRef<THREE.Sprite>(null);
  const flareMap = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d");
    if (!g) return new THREE.CanvasTexture(c);
    const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grd.addColorStop(0, "rgba(255,248,230,1)");
    grd.addColorStop(0.12, "rgba(255,226,170,0.7)");
    grd.addColorStop(0.4, "rgba(255,190,110,0.16)");
    grd.addColorStop(1, "rgba(255,170,90,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);
  const beamUniforms = useMemo(() => ({ uStrength: { value: 0.35 } }), []);

  useFrame((state) => {
    if (!scratchRef.current) {
      scratchRef.current = {
        keyColor: new THREE.Color(),
        fillColor: new THREE.Color(),
        leftDir: new THREE.Vector3(),
        coneDir: new THREE.Vector3(),
        toCam: new THREE.Vector3(),
        lampWorld: new THREE.Vector3(),
        skyLow: new THREE.Color(),
        fogColor: new THREE.Color(),
        beamDir: new THREE.Vector3(),
        origin: new THREE.Vector3(),
        hemiSky: new THREE.Color(),
        hemiGround: new THREE.Color(),
        viewDir: new THREE.Vector3(),
        toSun: new THREE.Vector3(),
      };
    }
    const {
      keyColor,
      fillColor,
      leftDir,
      coneDir,
      toCam,
      lampWorld,
      skyLow,
      fogColor,
      beamDir,
      origin,
      hemiSky,
      hemiGround,
      viewDir,
      toSun,
    } = scratchRef.current;

    const { time, angle, exposure, reduced, journey } = shoreClock;
    const t = reduced ? 0 : time;
    const j = reduced ? 0 : journey;
    const e = exposure * (1 - shoreSmooth(0.16, 0.48, j));
    // The lamp follows the theme alone: on at night, dark in daylight (scroll dusk doesn't light it).
    const lamp = 1 - exposure;
    // Steady yaw only: pitching toward the lede read as the beam nodding back and forth.
    beamDir.set(-Math.sin(angle), -0.02, -Math.cos(angle)).normalize();
    const waterLive = waterMat.current?.uniforms;
    if (waterLive) {
      waterLive.uTime.value = t;
      waterLive.uExposure.value = e;
    }
    if (skyMat.current) skyMat.current.uniforms.uExposure.value = e;
    // Cone stops at the lede: shorten along its length so letters block the far wash;
    // strength stays up near the lamp so the approach still reads as a beam.
    const onWords = shoreClock.onWords || 0;
    const coneStr = 0.48 * lamp * (1 - 0.35 * onWords);
    // R3F clones uniforms into the material; write the live copy or the cone never dims.
    if (beamMat.current) beamMat.current.uniforms.uStrength.value = coneStr;
    if (beamMesh.current) {
      beamMesh.current.visible = lamp > 0.005;
      // Full length out to sea; ~55% length when square on the words (ends at the type).
      const reach = 1 - 0.45 * onWords;
      beamMesh.current.scale.set(1, 1, reach);
    }

    if (beamRig.current && target.current && spot.current) {
      beamRig.current.rotation.set(0, angle, 0);
      beamRig.current.getWorldPosition(origin);
      target.current.position.copy(origin).addScaledVector(beamDir, 16 * (1 - 0.4 * onWords));
      spot.current.target = target.current;
      spot.current.intensity = 40 * lamp * (1 - 0.55 * onWords);
      spot.current.distance = 28 * (1 - 0.4 * onWords);
    }
    if (lanternMat.current) lanternMat.current.emissiveIntensity = 0.25 + 2.95 * lamp;
    if (lanternLight.current) lanternLight.current.intensity = 4 * lamp;
    {
      const shade = 0.48 + 0.52 * e;
      stoneMat.color.setRGB(shade, shade * (0.94 + 0.06 * (1 - e)), shade * (0.88 + 0.12 * (1 - e)));
    }
    if (towerMat.current) towerMat.current.emissiveIntensity = 0.03 + 0.1 * (1 - e);
    if (key.current) {
      key.current.intensity = 0.55 + 0.95 * e;
      key.current.color.copy(keyColor.setRGB(1, 0.72, 0.48).lerp(new THREE.Color("#f4f0e6"), 1 - e));
      const sunDrop = 1 - e;
      key.current.position.set(-8 - sunDrop * 2, 10 - sunDrop * 7, 2 + sunDrop * 4);
    }
    if (hemi.current) {
      hemi.current.intensity = 0.3 + 0.35 * e;
      hemi.current.color.copy(hemiSky.copy(NIGHT.hemiSky).lerp(LIT.hemiSky, e));
      hemi.current.groundColor.copy(hemiGround.copy(NIGHT.hemiGround).lerp(LIT.hemiGround, e));
    }
    if (fill.current) {
      fill.current.intensity = 0.18 + 0.2 * e;
      fill.current.color.copy(fillColor.set("#c5d4e0").lerp(new THREE.Color("#ff9a6a"), e));
    }
    if (stars.current) {
      stars.current.uniforms.uTime.value = t;
      stars.current.uniforms.uExposure.value = e;
    }
    if (state.scene.fog instanceof THREE.Fog) {
      fogColor.copy(NIGHT.fog).lerp(LIT.fog, e);
      state.scene.fog.color.copy(fogColor);
    }
    state.gl.setClearColor(fogColor, 1);
    state.gl.toneMappingExposure = 0.92 + 0.22 * e;
    const aspect = state.size.width / Math.max(1, state.size.height);
    const portrait = aspect < 0.9;
    const pan = shoreSmooth(0.12, 0.5, j);
    // Portrait stands further back and looks higher: the lede gets the sky, the tower the lower half.
    const camX = (portrait ? -0.6 : -2.4) + ((portrait ? 0.1 : -0.6) - (portrait ? -0.6 : -2.4)) * pan * 0.45;
    const lookX = (portrait ? 0.95 : 0.55) + ((portrait ? 0.2 : 0.05) - (portrait ? 0.95 : 0.55)) * pan;
    // A slow breath on the camera keeps the frame alive even when nothing is scrolling.
    const sway = reduced ? 0 : Math.sin(t * 0.21) * 0.12;
    const bob = reduced ? 0 : Math.sin(t * 0.33 + 1.3) * 0.04;
    state.camera.position.set(camX + sway, (portrait ? 1.35 : 1.15) + bob, portrait ? 19.5 : 12.2);
    state.camera.lookAt(lookX + sway * 0.4, portrait ? 3.05 : 1.55, 0);
    state.camera.updateMatrixWorld();

    if (landRef.current) {
      const exit = shoreSmooth(0.02, 0.38, j);
      landRef.current.position.set(ROCK_AT.x - exit * 20, 0, ROCK_AT.y);
    }

    // Day: sun sits on the horizon. Night (or the scroll's dusk): it sinks behind the sea.
    const sunUp = reduced ? (e > 0.5 ? 1 : 0) : shoreSmooth(0.15, 0.85, e);
    const rise = reduced ? 0 : shoreSmooth(0.22, 0.68, j);

    const cam = state.camera;
    cam.getWorldDirection(viewDir);
    viewDir.y = 0;
    if (viewDir.lengthSq() < 1e-6) viewDir.set(0, 0, -1);
    viewDir.normalize();
    leftDir.set(-viewDir.z, 0, viewDir.x).normalize();
    const dist = portrait ? 30 : 28;

    if (sunRig.current) {
      // A low sun on the sea's far edge. The water plane hides its lower part, so it sits
      // on the horizon instead of floating; it sinks fully behind it for night.
      const far = 50;
      const radius = far * (portrait ? 0.026 : 0.022);
      const seaEdge = Math.max(8, cam.position.z + SEA_HALF_DEPTH);
      const horizonDrop = ((cam.position.y - SEA_Y) / seaEdge) * far;
      const horizonY = cam.position.y - horizonDrop;
      // Most of the disc clears the swell line; the water still clips its lower edge.
      const yUp = horizonY + radius * 0.85;
      const yDown = horizonY - radius * 1.4;
      const halfW = Math.tan(THREE.MathUtils.degToRad(15)) * far * aspect;
      sunRig.current.position.copy(cam.position).addScaledVector(viewDir, far);
      sunRig.current.position.addScaledVector(leftDir, -halfW * (portrait ? 0.42 : 0.34));
      sunRig.current.position.y = yDown + (yUp - yDown) * sunUp;
      sunRig.current.scale.setScalar(radius);
      sunRig.current.visible = sunUp > 0.01;
      if (sunGlow.current) {
        const mat = sunGlow.current.material as THREE.SpriteMaterial;
        mat.opacity = 0.3 * sunUp;
      }
      // Aim the sky's halo where the camera actually sees the disc on the sky dome.
      toSun.copy(sunRig.current.position).sub(cam.position).normalize();
      const sky = skyMat.current?.uniforms;
      if (sky) {
        sky.uSunDir.value.copy(cam.position).addScaledVector(toSun, 66).normalize();
        sky.uSunAmt.value = sunUp;
      }
    }

    if (moonRig.current) {
      // No moon on the shore: it climbs out of the sea only once the camera pans off toward the interlude.
      const radius = dist * (portrait ? 0.075 : 0.11);
      const yStart = -radius * 1.2;
      const yEnd = portrait ? 5.4 : 4.85;
      moonRig.current.position.copy(cam.position).addScaledVector(viewDir, dist);
      moonRig.current.position.addScaledVector(leftDir, portrait ? 0.9 : 3.2);
      moonRig.current.position.y = yStart + (yEnd - yStart) * rise;
      moonRig.current.scale.setScalar(radius);
      moonRig.current.visible = rise > 0.02;
    }

    // Reflections follow whatever is in the sky this frame.
    const wu = waterMat.current?.uniforms as typeof waterUniforms | undefined;
    if (beamRig.current) beamRig.current.getWorldPosition(lampWorld);
    coneDir.set(beamDir.x, 0, beamDir.z).normalize();
    const landed = 1 - shoreSmooth(0.02, 0.3, j);
    if (wu) {
      skyLow.copy(NIGHT.horizon).lerp(LIT.horizon, e);
      wu.uSky.value.copy(skyLow);
      if (sunRig.current) wu.uSun.value.copy(sunRig.current.position);
      wu.uSunAmt.value = sunUp;
      if (moonRig.current) wu.uMoon.value.copy(moonRig.current.position);
      wu.uMoonAmt.value = rise * (1 - e * 0.8);
      // Cone on the water only — keep wash/glare low so the vault does not brighten with the swing.
      wu.uLamp.value.copy(lampWorld);
      wu.uBeam.value.set(coneDir.x, coneDir.z);
      wu.uBeamAmt.value = 0.35 * lamp * landed * (1 - 0.75 * shoreClock.onWords);
    }
    toCam.copy(cam.position).sub(lampWorld).setY(0).normalize();
    const facing = Math.max(0, coneDir.dot(toCam));
    const glare = Math.pow(facing, 22) * landed * lamp * (1 - 0.9 * shoreClock.onWords) * 0.2;
    if (flare.current) {
      const mat = flare.current.material as THREE.SpriteMaterial;
      mat.opacity = 0.08 * lamp + 0.35 * glare;
      const s = 0.4 + 1.4 * glare;
      flare.current.scale.set(s, s, 1);
    }
    if (streak.current) {
      const mat = streak.current.material as THREE.SpriteMaterial;
      mat.opacity = 0.35 * glare;
      streak.current.scale.set(0.3 + 4 * glare, 0.04 + 0.05 * glare, 1);
    }
  });

  const rail = Array.from({ length: 22 }, (_, i) => {
    const a = (i / 22) * Math.PI * 2;
    return [Math.sin(a) * 0.37, Math.cos(a) * 0.37] as const;
  });
  const mullions = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    return [Math.sin(a) * 0.225, Math.cos(a) * 0.225] as const;
  });
  return (
    <>
      <fog attach="fog" args={["#0e2c4c", 20, 46]} />
      <object3D ref={target} />
      <hemisphereLight ref={hemi} args={["#2a78c8", "#142838", 0.3]} />
      <directionalLight ref={key} position={[-8, 10, 2]} intensity={0.55} color="#f4f0e6" />
      <directionalLight ref={fill} position={[3, 2.5, 9]} intensity={0.18} color="#c5d4e0" />

      <mesh scale={70}>
        <sphereGeometry args={[1, 32, 20]} />
        <shaderMaterial
          ref={skyMat}
          uniforms={skyUniforms}
          vertexShader={skyVert}
          fragmentShader={skyFrag}
          side={THREE.BackSide}
          depthWrite={false}
          fog={false}
        />
      </mesh>
      <points geometry={starGeo} frustumCulled={false}>
        <shaderMaterial
          ref={stars}
          uniforms={starUniforms}
          vertexShader={starVert}
          fragmentShader={starFrag}
          transparent
          depthWrite={false}
          fog={false}
        />
      </points>

      <group ref={sunRig} visible={false}>
        {/* No fog: the sun sits past the fog's far plane and would render as a flat haze disc. */}
        <sprite scale={[2, 2, 1]}>
          <spriteMaterial
            map={sunDiscMap}
            color={SUN_HOT}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            fog={false}
          />
        </sprite>
        {/* Thin warm smear along the horizon line the disc sits on. */}
        <sprite scale={[10, 1.4, 1]} position={[0, -0.45, -0.4]}>
          <spriteMaterial
            map={sunGlowMap}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            opacity={0.45}
            toneMapped={false}
            fog={false}
          />
        </sprite>
        <sprite ref={sunGlow} scale={[5, 5, 1]} position={[0, 0, -0.2]}>
          <spriteMaterial
            map={sunGlowMap}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            opacity={0.5}
            toneMapped={false}
            fog={false}
          />
        </sprite>
      </group>

      <group ref={moonRig} visible={false}>
        <mesh rotation={[0, 1.15, 0]}>
          <sphereGeometry args={[1, 64, 48]} />
          <shaderMaterial
            uniforms={moonUniforms}
            vertexShader={moonVert}
            fragmentShader={moonFrag}
            toneMapped={false}
            fog={false}
          />
        </mesh>
        <sprite scale={[3.6, 3.6, 1]} position={[0, 0.15, -0.2]}>
          <spriteMaterial
            map={glowMap}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            opacity={0.55}
            toneMapped={false}
            fog={false}
          />
        </sprite>
      </group>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.14, 0]}>
        <planeGeometry args={[70, 48, 150, 96]} />
        <shaderMaterial
          ref={waterMat}
          uniforms={waterUniforms}
          vertexShader={waterVert}
          fragmentShader={waterFrag}
        />
      </mesh>

      <group ref={landRef} position={[ROCK_AT.x, 0, ROCK_AT.y]}>
        <mesh geometry={stack} material={stoneMat} />

        <group position={[0, 1.52, 0]}>
          <mesh geometry={tower}>
            <meshStandardMaterial
              ref={towerMat}
              map={stone}
              emissiveMap={stone}
              emissive={"#ffffff"}
              emissiveIntensity={0.2}
              roughness={0.78}
              metalness={0.02}
            />
          </mesh>
          <mesh position={[0, 0.48, 0.34]}>
            <boxGeometry args={[0.13, 0.32, 0.05]} />
            <meshBasicMaterial color={"#14110e"} />
          </mesh>

          {rail.map(([x, z], i) => (
            <mesh key={i} position={[x, 2.28, z]}>
              <cylinderGeometry args={[0.007, 0.007, 0.12, 6]} />
              <meshStandardMaterial color={"#2a3034"} metalness={0.65} roughness={0.32} />
            </mesh>
          ))}
          <mesh position={[0, 2.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.37, 0.01, 8, 48]} />
            <meshStandardMaterial color={"#2a3034"} metalness={0.65} roughness={0.32} />
          </mesh>

          <mesh position={[0, 2.46, 0]}>
            <cylinderGeometry args={[0.19, 0.22, 0.34, 8]} />
            <meshStandardMaterial
              ref={lanternMat}
              color={"#fff3dc"}
              emissive={"#ffd39a"}
              emissiveIntensity={3.2}
              roughness={0.18}
              metalness={0}
            />
          </mesh>
          {mullions.map(([x, z], i) => (
            <mesh key={i} position={[x, 2.46, z]}>
              <boxGeometry args={[0.018, 0.34, 0.018]} />
              <meshStandardMaterial color={"#1c2124"} metalness={0.4} roughness={0.4} />
            </mesh>
          ))}
          <mesh position={[0, 2.68, 0]}>
            <cylinderGeometry args={[0.03, 0.26, 0.14, 8]} />
            <meshStandardMaterial color={"#f3efe6"} roughness={0.4} metalness={0.12} />
          </mesh>
          <mesh position={[0, 2.78, 0]}>
            <sphereGeometry args={[0.028, 12, 10]} />
            <meshStandardMaterial color={"#22272b"} metalness={0.7} roughness={0.28} />
          </mesh>
          <mesh position={[0, 2.85, 0]}>
            <cylinderGeometry args={[0.006, 0.006, 0.1, 6]} />
            <meshStandardMaterial color={"#22272b"} metalness={0.7} roughness={0.28} />
          </mesh>
          <pointLight ref={lanternLight} position={[0, 2.46, 0]} color={"#ffd7a4"} intensity={4} distance={6} decay={2} />
          <sprite ref={flare} position={[0, 2.46, 0]} scale={[0.5, 0.5, 1]} renderOrder={10}>
            <spriteMaterial
              map={flareMap}
              color={FLARE_HOT}
              transparent
              depthTest={false}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              opacity={0.18}
              toneMapped={false}
              fog={false}
            />
          </sprite>
          <sprite ref={streak} position={[0, 2.46, 0]} scale={[0.4, 0.05, 1]} renderOrder={11}>
            <spriteMaterial
              map={flareMap}
              color={"#ffd9a0"}
              transparent
              depthTest={false}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              opacity={0}
              toneMapped={false}
              fog={false}
            />
          </sprite>

          <group ref={beamRig} position={[0, 2.46, 0]}>
            <spotLight
              ref={spot}
              intensity={24}
              angle={0.22}
              penumbra={1}
              distance={28}
              decay={1.4}
              color={"#ffe6c2"}
            />
            <mesh ref={beamMesh} geometry={cone}>
              <shaderMaterial
                ref={beamMat}
                uniforms={beamUniforms}
                vertexShader={beamVert}
                fragmentShader={beamFrag}
                transparent
                depthWrite={false}
                blending={THREE.AdditiveBlending}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        </group>
      </group>

    </>
  );
}

/** Film pass: bloom lets the sun, lamp and glitter actually glow; grain and vignette frame it. */
function ShoreFilm() {
  return (
    <EffectComposer multisampling={4}>
      {/* Threshold sits above the sky so only HDR sources (sun, lamp, glitter) bloom. */}
      <Bloom mipmapBlur luminanceThreshold={1.15} luminanceSmoothing={0.25} intensity={0.55} radius={0.5} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette offset={0.28} darkness={0.32} />
      <Noise premultiply opacity={0.14} />
    </EffectComposer>
  );
}

export function ShoreView() {
  // Weak GPUs drop resolution before they drop frames. The film pass stays: it owns tone
  // mapping and MSAA, so dropping it recoloured the lamp and aliased the horizon.
  const [dpr, setDpr] = useState(1.5);
  return (
    <Canvas
      className="pointer-events-none absolute inset-0 -z-10"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
      }}
      dpr={dpr}
      camera={{ position: [-1.7, 1.62, 13.4], fov: 30, near: 0.1, far: 90 }}
      gl={{
        antialias: false,
        alpha: false,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 0.92,
      }}
      onCreated={({ gl, scene }) => {
        gl.setClearColor(NIGHT.fog, 1);
        scene.fog = new THREE.Fog(NIGHT.fog.getHex(), 20, 46);
      }}
    >
      <PerformanceMonitor
        onDecline={() => setDpr((d) => Math.max(1, d - 0.25))}
        flipflops={2}
        onFallback={() => setDpr(1)}
      >
        <ShoreWorld />
        <ShoreFilm />
      </PerformanceMonitor>
    </Canvas>
  );
}
