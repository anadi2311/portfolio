"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type SceneClock = {
  progress: number;
  pointer: { x: number; y: number };
  reduced: boolean;
};

export const sceneClock: SceneClock = {
  progress: 0,
  pointer: { x: 0, y: 0 },
  reduced: false,
};

const SEGMENTS = 120;
const STRANDS = 36;
const RADIAL = 14;

const _p = new THREE.Vector3();
const _prev = new THREE.Vector3();
const _next = new THREE.Vector3();
const _tan = new THREE.Vector3();
const _n = new THREE.Vector3();
const _b = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _from = new THREE.Vector3();

type Family = "warm" | "cool";

const CABLES: {
  color: string;
  metalness: number;
  roughness: number;
  env: number;
  family: Family;
}[] = [
  { color: "#ff2d2d", metalness: 0.0, roughness: 0.28, env: 0.22, family: "warm" },
  { color: "#ff2d2d", metalness: 0.0, roughness: 0.3, env: 0.22, family: "warm" },
  { color: "#f5b400", metalness: 0.02, roughness: 0.26, env: 0.22, family: "warm" },
  { color: "#f5b400", metalness: 0.02, roughness: 0.28, env: 0.22, family: "warm" },
  { color: "#ff6a1a", metalness: 0.0, roughness: 0.28, env: 0.22, family: "warm" },
  { color: "#e7eef3", metalness: 0.35, roughness: 0.22, env: 0.4, family: "cool" },
  { color: "#d5dee6", metalness: 0.4, roughness: 0.2, env: 0.4, family: "cool" },
  { color: "#7ec8ea", metalness: 0.0, roughness: 0.24, env: 0.25, family: "cool" },
  { color: "#7ec8ea", metalness: 0.0, roughness: 0.26, env: 0.25, family: "cool" },
  { color: "#14c4b4", metalness: 0.0, roughness: 0.22, env: 0.25, family: "cool" },
  { color: "#14c4b4", metalness: 0.0, roughness: 0.24, env: 0.25, family: "cool" },
];

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function smooth(t: number, a: number, b: number) {
  if (t <= a) return 0;
  if (t >= b) return 1;
  const x = (t - a) / (b - a);
  return x * x * (3 - 2 * x);
}

function hash(n: number) {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

/** Keep the headline in a clearing. Cables crowd the rim. */
function keepHole(x: number, y: number) {
  const nx = x / 0.78;
  const ny = y / 0.5;
  const rad = Math.hypot(nx, ny);
  if (rad >= 1 || rad < 1e-4) return [x, y] as const;
  const s = 1 / rad;
  return [nx * s * 0.78, ny * s * 0.5] as const;
}

function knotPath(seed: number, n: number, out: Float32Array) {
  const phase = hash(seed) * Math.PI * 2;
  const tilt = (hash(seed + 3) - 0.5) * 1.6;
  const R = 0.72 + hash(seed + 1) * 0.55;
  const cx = (hash(seed + 4) - 0.5) * 0.85;
  const cy = (hash(seed + 5) - 0.5) * 0.4;
  const cz = (hash(seed + 6) - 0.5) * 0.7;
  const turns = seed % 5 === 0 ? 2 : 1;
  const c = Math.cos(tilt);
  const s = Math.sin(tilt);

  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 * turns + phase;
    const wob =
      0.12 * Math.sin(a * 2 + seed) + 0.05 * Math.sin(a * 3 + seed * 1.3);
    let x = cx + Math.cos(a) * (R + wob);
    let y = cy + Math.sin(a) * (R * 0.78 + wob * 0.45);
    const z =
      cz +
      Math.sin(a * 2 + tilt) * (0.38 + hash(seed + 8) * 0.28) +
      Math.cos(a * 5 + seed) * 0.14;
    const xr = x * c - z * s;
    const zr = x * s + z * c;
    [x, y] = keepHole(xr, y);
    const i3 = i * 3;
    out[i3] = x;
    out[i3 + 1] = y;
    out[i3 + 2] = zr;
  }
}

function loopPath(
  cx: number,
  n: number,
  radius: number,
  tilt: number,
  out: Float32Array,
) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const i3 = i * 3;
    out[i3] = cx + Math.cos(a) * radius;
    out[i3 + 1] = Math.sin(a) * radius * 0.9;
    out[i3 + 2] = Math.sin(a * 2 + tilt) * 0.16 + Math.cos(a + tilt) * 0.05;
  }
}

function bridgePath(n: number, out: Float32Array) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const s = 1.55;
    const i3 = i * 3;
    out[i3] = (s * Math.sin(a)) / (1 + 0.22 * Math.sin(a) * Math.sin(a));
    out[i3 + 1] = (s * 0.62 * Math.sin(2 * a)) / 2;
    out[i3 + 2] = Math.sin(a * 3) * 0.16;
  }
}

function fillCalm(index: number, family: Family, out: Float32Array) {
  if (index % 7 === 0) {
    bridgePath(SEGMENTS, out);
    return;
  }
  const side = family === "warm" ? -1.7 : 1.7;
  loopPath(
    side,
    SEGMENTS,
    0.86 + hash(index) * 0.22,
    index * 0.37,
    out,
  );
}

function makeFiberMaps(hex: string) {
  const length = 512;
  const around = 64;
  const base = new THREE.Color(hex);
  const rgb = (color: THREE.Color) =>
    `rgb(${Math.round(color.r * 255)},${Math.round(color.g * 255)},${Math.round(color.b * 255)})`;

  const paint = document.createElement("canvas");
  paint.width = length;
  paint.height = around;
  const ctx = paint.getContext("2d");
  if (!ctx) throw new Error("thread texture");

  ctx.fillStyle = rgb(base.clone().multiplyScalar(0.92));
  ctx.fillRect(0, 0, length, around);

  for (let i = 0; i < 48; i++) {
    const y = ((i + 0.5) / 48) * around;
    const fiber = base.clone().multiplyScalar(0.78 + hash(i * 1.7) * 0.38);
    ctx.strokeStyle = rgb(fiber);
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(length, y + (hash(i + 9) - 0.5) * 1.2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const map = new THREE.CanvasTexture(paint);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(8, 1);
  map.anisotropy = 8;

  return { map };
}

function makeCableMaterial(spec: (typeof CABLES)[number]) {
  const { map } = makeFiberMaps(spec.color);
  return new THREE.MeshStandardMaterial({
    map,
    roughness: 0.78,
    metalness: 0,
    envMapIntensity: 0.12,
  });
}

function makeTubeGeometry() {
  const vertCount = SEGMENTS * RADIAL;
  const positions = new Float32Array(vertCount * 3);
  const normals = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices: number[] = [];

  for (let i = 0; i < SEGMENTS; i++) {
    const u = i / SEGMENTS;
    for (let r = 0; r < RADIAL; r++) {
      const idx = i * RADIAL + r;
      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = r / RADIAL;
    }
  }

  const pushRing = (i: number, j: number) => {
    for (let r = 0; r < RADIAL; r++) {
      const r2 = (r + 1) % RADIAL;
      const a = i * RADIAL + r;
      const b = i * RADIAL + r2;
      const c = j * RADIAL + r;
      const d = j * RADIAL + r2;
      indices.push(a, c, b, b, c, d);
    }
  };
  for (let i = 0; i < SEGMENTS - 1; i++) pushRing(i, i + 1);
  pushRing(SEGMENTS - 1, 0);

  const geom = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(positions, 3);
  const nrmAttr = new THREE.BufferAttribute(normals, 3);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  nrmAttr.setUsage(THREE.DynamicDrawUsage);
  geom.setAttribute("position", posAttr);
  geom.setAttribute("normal", nrmAttr);
  geom.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  return { geom, positions, normals, posAttr, nrmAttr };
}

const _smooth = new Float32Array(SEGMENTS * 3);

function smoothClosed(path: Float32Array) {
  const n = SEGMENTS;
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < n; i++) {
      const p = ((i - 1 + n) % n) * 3;
      const c = i * 3;
      const q = ((i + 1) % n) * 3;
      _smooth[c] = path[p] * 0.2 + path[c] * 0.6 + path[q] * 0.2;
      _smooth[c + 1] = path[p + 1] * 0.2 + path[c + 1] * 0.6 + path[q + 1] * 0.2;
      _smooth[c + 2] = path[p + 2] * 0.2 + path[c + 2] * 0.6 + path[q + 2] * 0.2;
    }
    path.set(_smooth);
  }
}
function writeTube(
  path: Float32Array,
  positions: Float32Array,
  normals: Float32Array,
  radius: number,
) {
  const n = SEGMENTS;
  _prev.fromArray(path, (n - 1) * 3);
  _next.fromArray(path, 3);
  _tan.subVectors(_next, _prev);
  if (_tan.lengthSq() < 1e-8) _tan.set(0, 1, 0);
  else _tan.normalize();
  _n.set(0, 1, 0);
  if (Math.abs(_n.dot(_tan)) > 0.9) _n.set(1, 0, 0);
  _n.crossVectors(_n, _tan).normalize();
  _b.crossVectors(_tan, _n).normalize();

  for (let i = 0; i < n; i++) {
    _p.fromArray(path, i * 3);
    const prevI = (i - 1 + n) % n;
    const nextI = (i + 1) % n;
    _prev.fromArray(path, prevI * 3);
    _next.fromArray(path, nextI * 3);
    _from.copy(_tan);
    _tan.subVectors(_next, _prev);
    if (_tan.lengthSq() < 1e-8) _tan.copy(_from);
    else _tan.normalize();

    const d = _from.dot(_tan);
    if (d < 0.9995 && d > -0.9995) {
      _q.setFromUnitVectors(_from, _tan);
      _n.applyQuaternion(_q);
    } else if (d <= -0.9995) {
      _n.multiplyScalar(-1);
    }
    _b.crossVectors(_tan, _n).normalize();
    _n.crossVectors(_b, _tan).normalize();

    for (let r = 0; r < RADIAL; r++) {
      const ang = (r / RADIAL) * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const idx = (i * RADIAL + r) * 3;
      const nx = _n.x * ca + _b.x * sa;
      const ny = _n.y * ca + _b.y * sa;
      const nz = _n.z * ca + _b.z * sa;
      positions[idx] = _p.x + nx * radius;
      positions[idx + 1] = _p.y + ny * radius;
      positions[idx + 2] = _p.z + nz * radius;
      normals[idx] = nx;
      normals[idx + 1] = ny;
      normals[idx + 2] = nz;
    }
  }
}

type Strand = {
  mesh: THREE.Mesh;
  family: Family;
  knot: Float32Array;
  calm: Float32Array;
  live: Float32Array;
  positions: Float32Array;
  normals: Float32Array;
  posAttr: THREE.BufferAttribute;
  nrmAttr: THREE.BufferAttribute;
  mat: THREE.MeshStandardMaterial;
  phase: number;
  amp: number;
  radius: number;
};

function Studio() {
  const get = useThree((s) => s.get);
  useLayoutEffect(() => {
    const { gl, scene } = get();
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.55;
    return () => {
      env.dispose();
      pmrem.dispose();
      scene.environment = null;
    };
  }, [get]);

  return (
    <>
      <ambientLight intensity={0.55} color="#f7f3ec" />
      <hemisphereLight args={["#fff6ee", "#2a3340", 0.35]} />
      <directionalLight position={[4, 6, 5]} intensity={1.15} color="#fff8f2" />
      <directionalLight position={[-5, 1, 4]} intensity={0.55} color="#e7f0ff" />
    </>
  );
}

function createStrands(): Strand[] {
  const list: Strand[] = [];
  for (let s = 0; s < STRANDS; s++) {
    const spec = CABLES[s % CABLES.length];
    const live = new Float32Array(SEGMENTS * 3);
    knotPath(s, SEGMENTS, live);
    const knot = live.slice();
    const calm = new Float32Array(SEGMENTS * 3);
    fillCalm(s, spec.family, calm);
    const { geom, positions, normals, posAttr, nrmAttr } = makeTubeGeometry();
    const mat = makeCableMaterial(spec);
    const mesh = new THREE.Mesh(geom, mat);
    mesh.frustumCulled = false;
    mesh.castShadow = false;
    list.push({
      mesh,
      family: spec.family,
      knot,
      calm,
      live,
      positions,
      normals,
      posAttr,
      nrmAttr,
      mat,
      phase: hash(s) * Math.PI * 2,
      amp: 0.035 + hash(s + 4) * 0.03,
      radius: 0.034 + hash(s + 2) * 0.012,
    });
  }
  return list;
}

function stepStrands(
  strands: Strand[],
  time: number,
  resolve: number,
  life: number,
  pointer: { x: number; y: number },
) {
  for (const strand of strands) {
    const arr = strand.live;
    const wiggle = strand.amp * (1.05 - 0.55 * resolve) * life;
    const t = time * 0.85 + strand.phase;
    for (let i = 0; i < SEGMENTS; i++) {
      const i3 = i * 3;
      const u = i / SEGMENTS;
      const x = lerp(strand.knot[i3], strand.calm[i3], resolve);
      const y = lerp(strand.knot[i3 + 1], strand.calm[i3 + 1], resolve);
      const z = lerp(strand.knot[i3 + 2], strand.calm[i3 + 2], resolve);
      arr[i3] =
        x +
        Math.sin(t * 1.15 + y * 1.6 + u * 8) * wiggle +
        pointer.x * 0.12 * (1 - resolve);
      arr[i3 + 1] =
        y +
        Math.sin(t * 0.9 + z * 1.4 + u * 6) * wiggle * 0.85 -
        pointer.y * 0.07 * (1 - resolve);
      arr[i3 + 2] = z + Math.cos(t * 1.05 + x * 1.2 + u * 7) * wiggle;
    }

    smoothClosed(arr);
    writeTube(arr, strand.positions, strand.normals, strand.radius);
    strand.posAttr.needsUpdate = true;
    strand.nrmAttr.needsUpdate = true;
  }
}

function ThreadField() {
  const groupRef = useRef<THREE.Group>(null);
  const strandsRef = useRef<Strand[] | null>(null);

  useLayoutEffect(() => {
    const group = groupRef.current;
    if (!group) return;
    const strands = createStrands();
    strandsRef.current = strands;
    for (const strand of strands) group.add(strand.mesh);
    return () => {
      strandsRef.current = null;
      for (const strand of strands) {
        group.remove(strand.mesh);
        strand.mesh.geometry.dispose();
        strand.mat.map?.dispose();
        strand.mat.dispose();
      }
    };
  }, []);

  useFrame(({ clock, scene }) => {
    const group = groupRef.current;
    const strands = strandsRef.current;
    if (!group || !strands) return;
    if (!group.parent) scene.add(group);

    const { progress, pointer, reduced } = sceneClock;
    const time = clock.elapsedTime;
    const resolve = reduced ? 1 : smooth(progress, 0.16, 0.62);
    const life = reduced ? 0.15 : 1;

    stepStrands(strands, time, resolve, life, pointer);

    if (!reduced) {
      group.rotation.y = Math.sin(time * 0.12) * 0.08 * (1 - resolve * 0.6);
      group.rotation.x = Math.sin(time * 0.09) * 0.03;
    }
  });

  return <group ref={groupRef} />;
}

function CameraRig() {
  useFrame(({ camera }) => {
    const { progress, pointer, reduced } = sceneClock;
    const resolve = reduced ? 1 : smooth(progress, 0, 0.7);
    const z = lerp(5.35, 6.5, resolve);
    const y = lerp(0.02, 0.12, resolve);
    const tx = reduced ? 0 : pointer.x * 0.16;
    const ty = reduced ? 0 : -pointer.y * 0.08;
    camera.position.x = lerp(camera.position.x, tx, 0.06);
    camera.position.y = lerp(camera.position.y, y + ty, 0.06);
    camera.position.z = lerp(camera.position.z, z, 0.06);
    camera.lookAt(0, 0, 0);
  });
  return null;
}

export function IntentScene() {
  return (
    <>
      <color attach="background" args={["#141618"]} />
      <Studio />
      <ThreadField />
      <CameraRig />
    </>
  );
}
