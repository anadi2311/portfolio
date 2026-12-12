"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { ARMOR_STAGES } from "@/data/armor";
import { notifySakugaFrame, sakugaClock } from "./sakuga-clock";
import {
  createAuthorFaceCapGeometry,
  createChestplateGeometry,
  createCompassTicksGeometry,
  createCoreBeltGeometry,
  createCrossGlintGeometry,
  createDorsalSpineRailGeometry,
  createGauntletGeometry,
  createGreavePlateGeometry,
  createGuideLineGeometry,
  createHelmetShellGeometry,
  createHipShieldGeometry,
  createImpactSparksGeometry,
  createPauldronGeometry,
  createSabatonShellGeometry,
  createSlipstreamStreaksGeometry,
  createSmoothFootGeometry,
  createSmoothHeadGeometry,
  createSmoothLimbGeometry,
  createSmoothNeckGeometry,
  createSpotlightConeGeometry,
  createSpotlightPoolGeometry,
  createSproutLeafGeometry,
  createSproutStemGeometry,
  createUnifiedBodyGeometry,
  createVisorBandGeometry,
  createVisorSlitGeometry,
  mirrorGeometryX,
  updateGuideLineGeometry,
} from "./sakuga-geometry";
import {
  applyFaceTexture,
  createCelMaterial,
  createSpotlightConeMaterial,
  createSpotlightPoolMaterial,
  getSakugaPalette,
  loadAuthorFaceTexture,
  setBasicOpacity,
  setLineOpacity,
  setSpotlightOpacity,
  updateCelColors,
  updateSpotlightAppearance,
  type SakugaTheme,
} from "./sakuga-materials";

const TAU = Math.PI * 2;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
const easeInCubic = (t: number) => {
  const c = clamp01(t);
  return c * c * c;
};
const easeOutQuint = (t: number) => 1 - Math.pow(1 - clamp01(t), 5);
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function impactImpulse(u: number, lockFrac: number): number {
  if (u < lockFrac) return 0;
  const s = clamp01((u - lockFrac) / (1 - lockFrac));
  return Math.sin(Math.min(1, s * 2.1) * Math.PI) * Math.exp(-3.4 * s);
}

const _socketWorld = new THREE.Vector3();
const _pieceWorld = new THREE.Vector3();
const _projA = new THREE.Vector3();
const _projB = new THREE.Vector3();
const _lookAtPos = new THREE.Vector3();

function projectToScreen(
  obj: THREE.Object3D,
  camera: THREE.Camera,
  outVec: THREE.Vector3
): { x: number; y: number } {
  obj.getWorldPosition(outVec);
  outVec.project(camera);
  return {
    x: (outVec.x + 1) * 0.5,
    y: (1 - outVec.y) * 0.5,
  };
}

function SakugaWorld({ theme, reduced }: { theme: SakugaTheme; reduced: boolean }) {
  const { camera, invalidate, size } = useThree();
  const palette = useMemo(() => getSakugaPalette(theme), [theme]);

  useEffect(() => {
    sakugaClock.wake = invalidate;
    invalidate();
    return () => {
      if (sakugaClock.wake === invalidate) {
        sakugaClock.wake = null;
      }
    };
  }, [invalidate]);

  useEffect(() => {
    invalidate();
  }, [theme, reduced, size.width, size.height, invalidate]);

  // Low-power ~22fps idle heartbeat ONLY while resting in opening spotlight or held mid-flight
  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => {
      if (document.hidden || !sakugaClock.inView) return;
      const p = sakugaClock.progress;
      if (p < 0.028 || p > 0.95) {
        invalidate();
      }
    }, 45);
    return () => window.clearInterval(id);
  }, [reduced, invalidate]);

  const materials = useMemo(() => {
    const p = getSakugaPalette("dark");
    return {
      figureMat: createCelMaterial({
        colors: p.figure,
        rimPower: 3.6,
        rimThreshold: 0.72,
        rimStrength: 0.16,
      }),
      figureHeadMat: createCelMaterial({
        colors: p.figureHead,
        rimPower: 2.8,
        rimThreshold: 0.62,
        rimStrength: 0.42,
      }),
      sproutMat: createCelMaterial({
        colors: p.sprout,
        rimPower: 3.0,
        rimThreshold: 0.65,
        rimStrength: 0.3,
      }),
      faceDecalMat: new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        toneMapped: false,
      }),
      armorPrimaryMat: createCelMaterial({
        colors: p.armorPrimary,
        rimPower: 3.2,
        rimThreshold: 0.62,
        rimStrength: 0.38,
      }),
      armorSecondaryMat: createCelMaterial({
        colors: p.armorSecondary,
        rimPower: 3.0,
        rimThreshold: 0.6,
        rimStrength: 0.36,
      }),
      visorBandMat: createCelMaterial({
        colors: p.visorBand,
        rimPower: 3.0,
        rimThreshold: 0.72,
        rimStrength: 0.25,
      }),
      visorSlitMat: new THREE.MeshBasicMaterial({
        color: new THREE.Color(p.visorSlit),
        transparent: true,
        opacity: 0,
        toneMapped: false,
      }),
      ringLineMat: new THREE.LineBasicMaterial({
        color: p.ringColor,
        transparent: true,
        opacity: 0,
      }),
      spotlightConeMat: createSpotlightConeMaterial("dark"),
      spotlightPoolMat: createSpotlightPoolMaterial("dark"),
      flightStreaksMat: new THREE.MeshBasicMaterial({
        color: new THREE.Color(p.guideLine),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false,
      }),
      launchShockMat: new THREE.MeshBasicMaterial({
        color: new THREE.Color(p.guideLine),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false,
      }),
      guideLineMats: ARMOR_STAGES.map(
        () =>
          new THREE.LineBasicMaterial({
            color: p.guideLine,
            transparent: true,
            opacity: 0,
            depthWrite: false,
          })
      ),
      shockInnerMats: ARMOR_STAGES.map(
        () =>
          new THREE.MeshBasicMaterial({
            color: p.guideLine,
            transparent: true,
            opacity: 0,
            depthWrite: false,
            side: THREE.DoubleSide,
            toneMapped: false,
          })
      ),
      shockOuterMats: ARMOR_STAGES.map(
        () =>
          new THREE.MeshBasicMaterial({
            color: p.guideLine,
            transparent: true,
            opacity: 0,
            depthWrite: false,
            side: THREE.DoubleSide,
            toneMapped: false,
          })
      ),
      sparkMats: ARMOR_STAGES.map(
        () =>
          new THREE.MeshBasicMaterial({
            color: p.guideLine,
            transparent: true,
            opacity: 0,
            depthWrite: false,
            side: THREE.DoubleSide,
            toneMapped: false,
          })
      ),
      glintMats: ARMOR_STAGES.map(
        () =>
          new THREE.MeshBasicMaterial({
            color: p.guideLine,
            transparent: true,
            opacity: 0,
            depthWrite: false,
            side: THREE.DoubleSide,
            toneMapped: false,
          })
      ),
    };
  }, []);

  // Load /about/author.png face illustration cleanly once on client
  useEffect(() => {
    let loadedTex: THREE.CanvasTexture | null = null;
    const cancel = loadAuthorFaceTexture((tex) => {
      loadedTex = tex;
      applyFaceTexture(materials.faceDecalMat, tex);
      invalidate();
    });
    return () => {
      cancel();
      loadedTex?.dispose();
    };
  }, [materials.faceDecalMat, invalidate]);

  useEffect(() => {
    updateCelColors(materials.figureMat, palette.figure);
    updateCelColors(materials.figureHeadMat, palette.figureHead);
    updateCelColors(materials.sproutMat, palette.sprout);
    updateCelColors(materials.armorPrimaryMat, palette.armorPrimary);
    updateCelColors(materials.armorSecondaryMat, palette.armorSecondary);
    updateCelColors(materials.visorBandMat, palette.visorBand);

    materials.visorSlitMat.color.set(palette.visorSlit);
    materials.ringLineMat.color.set(palette.ringColor);
    materials.flightStreaksMat.color.set(palette.guideLine);
    materials.launchShockMat.color.set(palette.guideLine);

    updateSpotlightAppearance(materials.spotlightConeMat, materials.spotlightPoolMat, theme);

    for (const m of materials.guideLineMats) m.color.set(palette.guideLine);
    for (const m of materials.shockInnerMats) m.color.set(palette.guideLine);
    for (const m of materials.shockOuterMats) m.color.set(palette.guideLine);
    for (const m of materials.sparkMats) m.color.set(palette.guideLine);
    for (const m of materials.glintMats) m.color.set(palette.guideLine);
  }, [materials, palette, theme]);

  const geo = useMemo(() => {
    const pauldronR = createPauldronGeometry();
    const pauldronL = mirrorGeometryX(pauldronR);

    return {
      // Unified seamless animator silhouette (matched joint radii, zero waist seam)
      body: createUnifiedBodyGeometry(),
      neck: createSmoothNeckGeometry(),
      head: createSmoothHeadGeometry(),
      faceCap: createAuthorFaceCapGeometry(),
      sproutStem: createSproutStemGeometry(),
      sproutLeaf: createSproutLeafGeometry(),
      upperArm: createSmoothLimbGeometry(0.265, 0.036, 0.033, 0.03),
      forearm: createSmoothLimbGeometry(0.255, 0.03, 0.027, 0.022),
      thigh: createSmoothLimbGeometry(0.43, 0.056, 0.05, 0.042),
      shin: createSmoothLimbGeometry(0.43, 0.042, 0.04, 0.028),
      foot: createSmoothFootGeometry(),

      // Smooth contoured aerodynamic armor shells
      greave: createGreavePlateGeometry(),
      sabaton: createSabatonShellGeometry(),
      coreBelt: createCoreBeltGeometry(),
      hipShield: createHipShieldGeometry(),
      chestplate: createChestplateGeometry(),
      dorsalRail: createDorsalSpineRailGeometry(),
      gauntlet: createGauntletGeometry(),
      pauldronR,
      pauldronL,
      helmet: createHelmetShellGeometry(),
      visorBand: createVisorBandGeometry(),
      visorSlit: createVisorSlitGeometry(),

      // Stage, Spotlight, Anime Impact Shards & Flight Streaks
      spotlightCone: createSpotlightConeGeometry(),
      spotlightPool: createSpotlightPoolGeometry(),
      floorRingInner: new THREE.RingGeometry(0.88, 0.887, 64),
      floorRingOuter: new THREE.RingGeometry(1.44, 1.449, 72),
      compassTicks: createCompassTicksGeometry(1.44, 24),
      shockRingInner: new THREE.RingGeometry(0.14, 0.154, 48),
      shockRingOuter: new THREE.RingGeometry(0.18, 0.186, 48),
      impactSparks: createImpactSparksGeometry(8),
      crossGlint: createCrossGlintGeometry(),
      flightStreaks: createSlipstreamStreaksGeometry(),
      guideLines: ARMOR_STAGES.map(() => createGuideLineGeometry()),
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geo).forEach((item) => {
        if (Array.isArray(item)) {
          item.forEach((g) => g.dispose());
        } else {
          item.dispose();
        }
      });
      Object.values(materials).forEach((item) => {
        if (Array.isArray(item)) {
          item.forEach((m) => m.dispose());
        } else {
          item.dispose();
        }
      });
    };
  }, [geo, materials]);

  // Articulated skeleton hierarchy refs
  const figureRootRef = useRef<THREE.Group>(null);
  const pelvisGroupRef = useRef<THREE.Group>(null);
  const spineGroupRef = useRef<THREE.Group>(null);
  const chestSocketRef = useRef<THREE.Group>(null);
  const headSocketRef = useRef<THREE.Group>(null);
  const bareFaceGroupRef = useRef<THREE.Group>(null);
  const pauldronLSocketRef = useRef<THREE.Group>(null);
  const pauldronRSocketRef = useRef<THREE.Group>(null);
  const forearmLSocketRef = useRef<THREE.Group>(null);
  const forearmRSocketRef = useRef<THREE.Group>(null);
  const thighLSocketRef = useRef<THREE.Group>(null);
  const thighRSocketRef = useRef<THREE.Group>(null);
  const shinLSocketRef = useRef<THREE.Group>(null);
  const shinRSocketRef = useRef<THREE.Group>(null);
  const footRRef = useRef<THREE.Mesh>(null);

  // Armor attachment refs
  const greaveLRef = useRef<THREE.Group>(null);
  const greaveRRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Group>(null);
  const chestArmorRef = useRef<THREE.Group>(null);
  const gauntletLRef = useRef<THREE.Group>(null);
  const gauntletRRef = useRef<THREE.Group>(null);
  const pauldronLRef = useRef<THREE.Group>(null);
  const pauldronRRef = useRef<THREE.Group>(null);
  const visorArmorRef = useRef<THREE.Group>(null);

  // Spotlight, Floor, Impacts, Flight Streaks
  const spotlightConeRef = useRef<THREE.Mesh>(null);
  const spotlightPoolRef = useRef<THREE.Mesh>(null);
  const floorGroupRef = useRef<THREE.Group>(null);
  const launchShockRef = useRef<THREE.Mesh>(null);
  const flightStreaksRef = useRef<THREE.Mesh>(null);
  const guideLineRefs = useRef<Array<THREE.LineSegments | null>>([]);
  const impactClusterRefs = useRef<Array<THREE.Group | null>>([]);
  const shockInnerRefs = useRef<Array<THREE.Mesh | null>>([]);
  const shockOuterRefs = useRef<Array<THREE.Mesh | null>>([]);
  const sparkRefs = useRef<Array<THREE.Mesh | null>>([]);
  const glintRefs = useRef<Array<THREE.Mesh | null>>([]);

  // Callout anchors
  const anchorGreaveLRef = useRef<THREE.Object3D>(null);
  const anchorGreaveRRef = useRef<THREE.Object3D>(null);
  const anchorCoreLRef = useRef<THREE.Object3D>(null);
  const anchorCoreRRef = useRef<THREE.Object3D>(null);
  const anchorChestLRef = useRef<THREE.Object3D>(null);
  const anchorChestRRef = useRef<THREE.Object3D>(null);
  const anchorGauntletLRef = useRef<THREE.Object3D>(null);
  const anchorGauntletRRef = useRef<THREE.Object3D>(null);
  const anchorPauldronLRef = useRef<THREE.Object3D>(null);
  const anchorPauldronRRef = useRef<THREE.Object3D>(null);
  const anchorVisorRef = useRef<THREE.Object3D>(null);

  const pointerSmoothRef = useRef({ x: 0, y: 0 });
  const prevLockedRef = useRef([false, false, false, false, false, false]);
  const cameraPunchRef = useRef(0);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const t = state.clock.elapsedTime;

    pointerSmoothRef.current.x = THREE.MathUtils.damp(
      pointerSmoothRef.current.x,
      sakugaClock.pointerX,
      6.5,
      dt
    );
    pointerSmoothRef.current.y = THREE.MathUtils.damp(
      pointerSmoothRef.current.y,
      sakugaClock.pointerY,
      6.5,
      dt
    );

    if (sakugaClock.reduced) {
      sakugaClock.progress = 1;
      sakugaClock.velocity = 0;
    } else {
      const prev = sakugaClock.progress;
      sakugaClock.progress = THREE.MathUtils.damp(
        sakugaClock.progress,
        sakugaClock.targetProgress,
        9.5,
        dt
      );
      const instantVel = Math.abs(sakugaClock.progress - prev) / Math.max(0.004, dt);
      sakugaClock.velocity = THREE.MathUtils.damp(sakugaClock.velocity, instantVel, 10, dt);
    }

    const p = clamp01(sakugaClock.progress);
    sakugaClock.impactFlash = Math.max(0, sakugaClock.impactFlash - dt * 3.4);
    cameraPunchRef.current = Math.max(0, cameraPunchRef.current - dt * 5.0);

    let currentStage = -1;
    for (let i = ARMOR_STAGES.length - 1; i >= 0; i--) {
      if (p >= ARMOR_STAGES[i].start) {
        currentStage = i;
        break;
      }
    }
    sakugaClock.activeStage = currentStage;

    // 1. STAGE IMPULSES & PHYSICS ATTACHMENT
    const lockFrac = 0.68;
    const imp: number[] = [];
    const attachConfig: Array<{
      refs: Array<THREE.Group | null>;
      socket: THREE.Object3D | null;
      entryVectors: Array<[number, number, number]>;
      ringY: number;
    }> = [
      {
        refs: [greaveLRef.current, greaveRRef.current],
        socket: shinLSocketRef.current,
        entryVectors: [
          [-1.25, -0.05, 0.75],
          [1.25, -0.05, -0.75],
        ],
        ringY: 0.28,
      },
      {
        refs: [coreRef.current],
        socket: pelvisGroupRef.current,
        entryVectors: [[0, -0.22, 1.35]],
        ringY: 0.92,
      },
      {
        refs: [chestArmorRef.current],
        socket: chestSocketRef.current,
        entryVectors: [[0, 0.22, -1.35]],
        ringY: 1.28,
      },
      {
        refs: [gauntletLRef.current, gauntletRRef.current],
        socket: forearmRSocketRef.current,
        entryVectors: [
          [-1.45, 0.08, 0.45],
          [1.45, 0.08, -0.45],
        ],
        ringY: 1.04,
      },
      {
        refs: [pauldronLRef.current, pauldronRRef.current],
        socket: pauldronRSocketRef.current,
        entryVectors: [
          [-1.15, 0.85, 0],
          [1.15, 0.85, 0],
        ],
        ringY: 1.44,
      },
      {
        refs: [visorArmorRef.current],
        socket: headSocketRef.current,
        entryVectors: [[0, 1.05, 0.5]],
        ringY: 1.66,
      },
    ];

    let visorLocked = false;
    ARMOR_STAGES.forEach((stage, idx) => {
      const u = clamp01((p - stage.start) / (stage.end - stage.start));
      const lockedNow = u >= lockFrac;
      if (idx === ARMOR_STAGES.length - 1) visorLocked = lockedNow;
      const impulse = sakugaClock.reduced ? 0 : impactImpulse(u, lockFrac);
      imp.push(impulse);

      if (lockedNow && !prevLockedRef.current[idx] && !sakugaClock.reduced) {
        sakugaClock.impactFlash = 0.92;
        cameraPunchRef.current = 1.0;
        prevLockedRef.current[idx] = true;
      } else if (u < 0.25) {
        prevLockedRef.current[idx] = false;
      }

      const cfg = attachConfig[idx];
      const approachT = easeInCubic(Math.min(1, u / lockFrac));
      const snapS = clamp01((u - lockFrac) / (1 - lockFrac));
      const springScale = 1 + Math.sin(snapS * Math.PI * 2.2) * Math.exp(-3.8 * snapS) * 0.068;
      const visible = u > 0.005;

      cfg.refs.forEach((grp, subIdx) => {
        if (!grp) return;
        grp.visible = visible;
        if (!visible) return;

        const dir = cfg.entryVectors[subIdx] ?? cfg.entryVectors[0];
        if (u < lockFrac) {
          const remain = 1 - approachT;
          grp.position.set(dir[0] * remain, dir[1] * remain, dir[2] * remain);
          grp.scale.setScalar(1);
        } else {
          grp.position.set(0, 0, 0);
          grp.scale.setScalar(springScale);
        }
      });

      const guideMat = materials.guideLineMats[idx];
      const guideObj = guideLineRefs.current[idx];
      const leadGrp = cfg.refs[0];
      const showGuide = visible && !lockedNow && Boolean(cfg.socket) && Boolean(leadGrp);
      if (guideObj) guideObj.visible = showGuide;
      if (showGuide && cfg.socket && leadGrp) {
        cfg.socket.getWorldPosition(_socketWorld);
        leadGrp.getWorldPosition(_pieceWorld);
        updateGuideLineGeometry(geo.guideLines[idx], _pieceWorld, _socketWorld);
        setLineOpacity(guideMat, Math.sin(clamp01(u / lockFrac) * Math.PI) * 0.58);
      } else {
        setLineOpacity(guideMat, 0);
      }

      const cluster = impactClusterRefs.current[idx];
      const sInner = shockInnerRefs.current[idx];
      const sOuter = shockOuterRefs.current[idx];
      const sparkMesh = sparkRefs.current[idx];
      const glintMesh = glintRefs.current[idx];

      if (cluster && !sakugaClock.reduced) {
        const ringT = clamp01((u - lockFrac) / (1 - lockFrac));
        const activeBurst = ringT > 0.002 && ringT < 0.96;
        cluster.visible = activeBurst;
        if (activeBurst) {
          cluster.position.set(0, cfg.ringY, 0);
          const fadeOut = 1 - easeOutQuint(ringT);

          if (sInner) {
            sInner.scale.setScalar(0.6 + easeOutQuint(ringT) * 3.2);
            setBasicOpacity(materials.shockInnerMats[idx], fadeOut * 0.7);
          }
          if (sOuter) {
            const lagT = clamp01(ringT * 1.15 - 0.12);
            sOuter.scale.setScalar(0.5 + easeOutQuint(lagT) * 4.5);
            setBasicOpacity(materials.shockOuterMats[idx], (1 - lagT) * 0.34);
          }
          if (sparkMesh) {
            sparkMesh.lookAt(camera.position);
            sparkMesh.rotateZ(idx * 0.7);
            sparkMesh.scale.setScalar(0.55 + easeOutQuint(ringT) * 2.0);
            setBasicOpacity(materials.sparkMats[idx], (1 - ringT) * 0.84);
          }
          if (glintMesh) {
            glintMesh.lookAt(camera.position);
            const glintT = clamp01(ringT / 0.45);
            const gPulse = Math.sin(glintT * Math.PI);
            glintMesh.visible = glintT < 0.99;
            glintMesh.rotation.z += 0.25;
            glintMesh.scale.setScalar(0.4 + gPulse * 1.5);
            setBasicOpacity(materials.glintMats[idx], gPulse * 0.92);
          }
        }
      } else if (cluster) {
        cluster.visible = false;
      }
    });

    // Bare illustrated face & sprout tuck cleanly away once helmet snaps on
    if (bareFaceGroupRef.current) {
      bareFaceGroupRef.current.visible = !visorLocked && !sakugaClock.reduced;
    }

    // 2. SPOTLIGHT INTRO (0% -> 12%) + IDLE MOTION AT 0%
    const spotFade = sakugaClock.reduced ? 0 : 1 - smoothstep(0.015, 0.115, p);
    sakugaClock.spotlight = spotFade;

    if (spotlightConeRef.current && spotlightPoolRef.current) {
      const spotActive = spotFade > 0.01;
      spotlightConeRef.current.visible = spotActive;
      spotlightPoolRef.current.visible = spotActive;
      if (spotActive) {
        const beamW = 0.2 + 0.8 * spotFade;
        spotlightConeRef.current.scale.set(beamW, 1, beamW);
        spotlightPoolRef.current.scale.setScalar(0.35 + 0.65 * spotFade);
        setSpotlightOpacity(materials.spotlightConeMat, materials.spotlightPoolMat, spotFade);
      }
    }

    // Multi-beat ~11.5s curious & self-aware + impatient / deadpan spotlight idle
    const idleFactor = sakugaClock.reduced ? 0 : 1 - smoothstep(0.005, 0.045, p);
    const cycle = (t % 11.5) / 11.5;
    const idleBreath = Math.sin(t * 1.9) * 0.006 * idleFactor;

    // Gentle pointer awareness even while waiting in the spotlight
    const idlePointerYaw = THREE.MathUtils.clamp(pointerSmoothRef.current.x * 0.24, -0.26, 0.26) * idleFactor;
    const idlePointerPitch = THREE.MathUtils.clamp(pointerSmoothRef.current.y * 0.14, -0.14, 0.16) * idleFactor;

    // Beat 1 (0.02-0.28): Curious & self-aware — raises forearms slightly to inspect bare hands ("no armor yet")
    const inspectEnv =
      smoothstep(0.02, 0.09, cycle) * (1 - smoothstep(0.21, 0.28, cycle)) * idleFactor;
    const inspectScan = Math.sin(clamp01((cycle - 0.07) / 0.16) * Math.PI * 2) * 0.18 * inspectEnv;

    // Beat 2 (0.31-0.48): Self-aware — glances down toward the SCROLL cue, then back up at visitor
    const scrollGlanceEnv =
      smoothstep(0.31, 0.36, cycle) * (1 - smoothstep(0.43, 0.48, cycle)) * idleFactor;

    // Beat 3 (0.52-0.93): Impatient / deadpan — weight shift onto one hip, hands on hips,
    // glance up at overhead spotlight, double foot tap, subtle shoulder-drop sigh
    const impatientEnv =
      smoothstep(0.52, 0.59, cycle) * (1 - smoothstep(0.86, 0.93, cycle)) * idleFactor;
    const spotLookEnv =
      smoothstep(0.58, 0.62, cycle) * (1 - smoothstep(0.67, 0.71, cycle)) * idleFactor;
    const tapEnv =
      smoothstep(0.7, 0.72, cycle) * (1 - smoothstep(0.83, 0.85, cycle)) * idleFactor;
    const tapWave = Math.max(0, Math.sin(clamp01((cycle - 0.71) / 0.12) * Math.PI * 2));
    const footTap = Math.pow(tapWave, 1.4) * 0.34 * tapEnv;
    const sighEnv =
      smoothstep(0.84, 0.88, cycle) * (1 - smoothstep(0.9, 0.96, cycle)) * idleFactor;

    const idleLookY = inspectScan + idlePointerYaw * (1 - spotLookEnv * 0.6);
    const idleLookX =
      0.24 * inspectEnv +
      0.34 * scrollGlanceEnv -
      0.28 * spotLookEnv +
      0.08 * sighEnv +
      idlePointerPitch * (1 - scrollGlanceEnv * 0.7 - spotLookEnv * 0.7);
    const idleHeadTilt =
      -0.06 * inspectEnv +
      0.05 * scrollGlanceEnv +
      0.08 * spotLookEnv +
      0.04 * impatientEnv;

    // 3. FINALE LAUNCH CROUCH -> LIFTOFF -> TOP-BAND MID-FLIGHT HOLD (86% -> 100%)
    const crouch = sakugaClock.reduced
      ? 0
      : Math.sin(smoothstep(0.855, 0.915, p) * Math.PI);
    const fly = sakugaClock.reduced ? 1 : smoothstep(0.90, 0.968, p);
    sakugaClock.flight = fly;

    const hoverOsc = sakugaClock.reduced ? 0 : Math.sin(t * 2.2) * 0.022 * fly;

    if (floorGroupRef.current) {
      const floorRise = smoothstep(0.04, 0.14, p) * (1 - smoothstep(0.89, 0.94, p));
      floorGroupRef.current.visible = floorRise > 0.01;
      floorGroupRef.current.position.y = 0.002 - fly * 1.3;
      setLineOpacity(materials.ringLineMat, palette.ringOpacity * floorRise);
    }

    if (launchShockRef.current) {
      const launchT = sakugaClock.reduced ? 0 : clamp01((p - 0.90) / 0.06);
      const activeLaunch = launchT > 0.005 && launchT < 0.98;
      launchShockRef.current.visible = activeLaunch;
      if (activeLaunch) {
        launchShockRef.current.scale.setScalar(0.8 + easeOutQuint(launchT) * 6.0);
        setBasicOpacity(materials.launchShockMat, (1 - launchT) * 0.6);
      }
    }

    if (flightStreaksRef.current) {
      flightStreaksRef.current.visible = fly > 0.12;
      const streakJitter = sakugaClock.reduced ? 1 : 0.92 + Math.sin(t * 8.5) * 0.08;
      flightStreaksRef.current.scale.set(1, 1, streakJitter);
      setBasicOpacity(materials.flightStreaksMat, smoothstep(0.15, 0.75, fly) * 0.56);
    }

    // 4. SENSIBLE METAMASK-STYLE POINTER GAZE DURING FLIGHT (NEVER TWISTS BACKWARDS)
    // Hero flies in the upper sky band (screen NDC x ~ 0.06, y ~ -0.46 where +y is down).
    const dx = pointerSmoothRef.current.x - 0.06;
    const dy = pointerSmoothRef.current.y - -0.46;

    // Soft-clamped horizontal yaw: glancing forward/right up to +0.36 rad;
    // glancing toward viewer/left track card up to -0.52 rad; softly attenuates
    // when pointer moves far behind the boots (dx < -0.65) so neck never twists awkwardly.
    const behindAtten = 1 - smoothstep(0.65, 1.15, -dx) * 0.35;
    const targetYaw =
      dx >= 0
        ? Math.tanh(dx * 1.15) * 0.36
        : Math.tanh(dx * 1.05) * 0.52 * behindAtten;
    const targetPitch = THREE.MathUtils.clamp(dy * 0.42, -0.22, 0.44);
    const gazeWeight = smoothstep(0.35, 0.92, fly);

    // Subtle whole-body banking follow like a hovering mascot
    const bankRoll = -Math.tanh(dx * 0.9) * 0.075 * gazeWeight;
    const bankPitch = THREE.MathUtils.clamp(dy * 0.045, -0.04, 0.06) * gazeWeight;

    // 5. APPLY COMBINED PHYSICS RECOIL + IDLE + FLIGHT + GAZE KINEMATICS
    const [impGreave = 0, impCore = 0, impChest = 0, impGaunt = 0, impPauldron = 0, impVisor = 0] =
      imp;

    if (figureRootRef.current) {
      const crouchDrop = -0.22 * crouch;
      const recoilDrop = -0.05 * impGreave - 0.025 * impPauldron;
      const flightLift = 0.24 * fly + hoverOsc;
      figureRootRef.current.position.set(
        0.032 * impatientEnv,
        0.92 + crouchDrop + recoilDrop + flightLift + idleBreath - 0.018 * sighEnv,
        -0.04 * impCore
      );
      figureRootRef.current.rotation.set(
        fly * 1.36 + crouch * 0.14 + bankPitch,
        0,
        -fly * 0.04 + bankRoll - 0.04 * impatientEnv
      );
    }

    if (spineGroupRef.current) {
      spineGroupRef.current.rotation.set(
        impCore * 0.09 + crouch * 0.22 - fly * 0.04 + 0.04 * inspectEnv + 0.03 * sighEnv,
        0,
        0.055 * impatientEnv
      );
    }

    if (chestSocketRef.current) {
      chestSocketRef.current.rotation.set(
        -impChest * 0.2 + impPauldron * 0.07 + crouch * 0.16 - fly * 0.08 + 0.03 * sighEnv,
        0,
        0
      );
    }

    if (headSocketRef.current) {
      headSocketRef.current.rotation.set(
        -impVisor * 0.22 - fly * 0.9 + targetPitch * gazeWeight - crouch * 0.16 + idleLookX,
        idleLookY + targetYaw * gazeWeight,
        idleHeadTilt - targetYaw * 0.18 * gazeWeight
      );
    }

    if (pauldronLSocketRef.current && pauldronRSocketRef.current) {
      const armOut = (0.09 + (impChest + impGaunt + impPauldron) * 0.12) * (1 - fly * 0.55);
      const flightArmR = -3.02 * fly + crouch * 0.52;
      const flightArmL = 0.16 * fly + crouch * 0.52;
      pauldronLSocketRef.current.rotation.set(
        flightArmL + impGaunt * 0.15 - 0.22 * inspectEnv + 0.12 * impatientEnv,
        0,
        -armOut - 0.08 * inspectEnv - 0.52 * impatientEnv
      );
      pauldronRSocketRef.current.rotation.set(
        flightArmR + impGaunt * 0.15 - 0.22 * inspectEnv + 0.12 * impatientEnv,
        0,
        armOut + 0.08 * inspectEnv + 0.52 * impatientEnv
      );
    }

    if (forearmLSocketRef.current && forearmRSocketRef.current) {
      forearmLSocketRef.current.rotation.set(
        -impGaunt * 0.32 - crouch * 0.42 - fly * 0.22 - 0.92 * inspectEnv - 0.18 * impatientEnv,
        0,
        0.16 * inspectEnv + 0.96 * impatientEnv
      );
      forearmRSocketRef.current.rotation.set(
        -impGaunt * 0.32 - crouch * 0.42 - 0.92 * inspectEnv - 0.18 * impatientEnv,
        0,
        -0.16 * inspectEnv - 0.96 * impatientEnv
      );
    }

    if (footRRef.current) {
      footRRef.current.rotation.set(-footTap, 0, 0);
    }

    if (
      thighLSocketRef.current &&
      thighRSocketRef.current &&
      shinLSocketRef.current &&
      shinRSocketRef.current
    ) {
      const thighPitch = -0.2 * impGreave - 0.56 * crouch + 0.05 * fly;
      const kneeBend = 0.4 * impGreave + 1.02 * crouch + 0.04 * fly;
      thighLSocketRef.current.rotation.set(thighPitch, 0, 0);
      thighRSocketRef.current.rotation.set(thighPitch + 0.06 * fly, 0, 0);
      shinLSocketRef.current.rotation.set(kneeBend, 0, 0);
      shinRSocketRef.current.rotation.set(kneeBend, 0, 0);
    }

    const visorStage = ARMOR_STAGES[ARMOR_STAGES.length - 1];
    const visorU = clamp01((p - visorStage.start) / (visorStage.end - visorStage.start));
    setBasicOpacity(materials.visorSlitMat, sakugaClock.reduced ? 1 : smoothstep(0.64, 0.94, visorU));

    // 6. CAMERA: SMALLER REFINED SCALE + UPPER-SKY FLIGHT BAND ABOVE COMPACT TRACKS
    const aspect = size.width / Math.max(1, size.height);
    const isPortrait = aspect < 0.78;
    const portraitScale = isPortrait
      ? Math.min(1.76, (1.04 / Math.max(0.42, aspect)) * 0.66 + 0.56)
      : 1;

    const orbitEnter = smoothstep(0.01, 0.14, p);
    const orbitSweep = easeInOutCubic(smoothstep(0.11, 0.80, p));
    const flightProfile = easeInOutCubic(smoothstep(0.88, 0.975, p));

    // Start dead-center front (0 rad), sweep full 360° back to dead front (TAU), then 3/4 flight profile!
    const orbitAz = orbitSweep * TAU;
    const azimuth =
      THREE.MathUtils.lerp(orbitAz, TAU - 0.84, flightProfile) +
      pointerSmoothRef.current.x * (0.04 * (1 - flightProfile) + 0.03 * flightProfile);

    const backLift = Math.sin(smoothstep(0.32, 0.66, p) * Math.PI) * 0.16;
    const camYStand = THREE.MathUtils.lerp(1.24 + backLift, 0.96, smoothstep(0.68, 0.82, p));
    const camY =
      THREE.MathUtils.lerp(camYStand, 1.04, flightProfile) + pointerSmoothRef.current.y * 0.03;

    // Lower lookY during flight so the flying hero sits optically centered between SiteHeader and Tracks
    const flightLookY = isPortrait ? 0.22 : 0.36;
    const lookY = THREE.MathUtils.lerp(0.96, flightLookY, flightProfile);

    // Smaller figure across all phases for gallery-grade breathing room; slightly tighter on portrait flight
    const startRadius = THREE.MathUtils.lerp(9.4, 7.45, orbitEnter);
    const armorRadius = THREE.MathUtils.lerp(startRadius, 6.95, smoothstep(0.68, 0.82, p));
    const flightPortraitScale = isPortrait
      ? THREE.MathUtils.lerp(portraitScale, Math.min(1.52, portraitScale), flightProfile)
      : 1;
    const finalRadius = THREE.MathUtils.lerp(armorRadius, 6.85, flightProfile) * flightPortraitScale;

    const punchOffset = Math.sin(cameraPunchRef.current * Math.PI) * 0.04;
    camera.position.set(
      Math.sin(azimuth) * (finalRadius - punchOffset),
      camY,
      Math.cos(azimuth) * (finalRadius - punchOffset)
    );
    // Offset lookAt Z slightly toward the outstretched torso/arm centroid during flight so boots-to-fist stays dead center
    _lookAtPos.set(0, lookY, 0.22 * flightProfile);
    camera.lookAt(_lookAtPos);
    camera.updateMatrixWorld();

    // 7. PROJECT 3D CALLOUT ANCHORS (hide cleanly on fast upward rewind back to spotlight!)
    const flightFadeOut = sakugaClock.reduced ? 0 : 1 - smoothstep(0.84, 0.90, p);
    const rewindingToTop =
      sakugaClock.targetProgress < 0.11 || sakugaClock.progress - sakugaClock.targetProgress > 0.09;
    const allowCallouts = !sakugaClock.reduced && !rewindingToTop && p >= 0.12 && flightFadeOut > 0.02;
    const stageLock = (idx: number) => {
      if (!allowCallouts) {
        return { visible: false, lock: 0, active: false };
      }
      const st = ARMOR_STAGES[idx];
      const u = clamp01((p - st.start) / (st.end - st.start));
      const baseLock = smoothstep(0.48, 0.86, u);
      return {
        visible: u >= 0.48,
        lock: baseLock * flightFadeOut,
        active: idx === currentStage && flightFadeOut > 0.5,
      };
    };

    if (anchorGreaveLRef.current && anchorGreaveRRef.current) {
      const a = projectToScreen(anchorGreaveLRef.current, camera, _projA);
      const b = projectToScreen(anchorGreaveRRef.current, camera, _projB);
      Object.assign(sakugaClock.anchors.greaves, a.x <= b.x ? a : b, stageLock(0));
    }
    if (anchorCoreLRef.current && anchorCoreRRef.current) {
      const a = projectToScreen(anchorCoreLRef.current, camera, _projA);
      const b = projectToScreen(anchorCoreRRef.current, camera, _projB);
      Object.assign(sakugaClock.anchors.core, a.x >= b.x ? a : b, stageLock(1));
    }
    if (anchorChestLRef.current && anchorChestRRef.current) {
      const a = projectToScreen(anchorChestLRef.current, camera, _projA);
      const b = projectToScreen(anchorChestRRef.current, camera, _projB);
      Object.assign(sakugaClock.anchors.chest, a.x >= b.x ? a : b, stageLock(2));
    }
    if (anchorGauntletLRef.current && anchorGauntletRRef.current) {
      const a = projectToScreen(anchorGauntletLRef.current, camera, _projA);
      const b = projectToScreen(anchorGauntletRRef.current, camera, _projB);
      Object.assign(sakugaClock.anchors.gauntlets, a.x <= b.x ? a : b, stageLock(3));
    }
    if (anchorPauldronLRef.current && anchorPauldronRRef.current) {
      const a = projectToScreen(anchorPauldronLRef.current, camera, _projA);
      const b = projectToScreen(anchorPauldronRRef.current, camera, _projB);
      Object.assign(sakugaClock.anchors.pauldrons, a.x <= b.x ? a : b, stageLock(4));
    }
    if (anchorVisorRef.current) {
      const pt = projectToScreen(anchorVisorRef.current, camera, _projA);
      Object.assign(sakugaClock.anchors.visor, pt, stageLock(5));
    }

    notifySakugaFrame();

    const pointerDelta =
      Math.abs(pointerSmoothRef.current.x - sakugaClock.pointerX) +
      Math.abs(pointerSmoothRef.current.y - sakugaClock.pointerY);
    const settling =
      Math.abs(sakugaClock.targetProgress - sakugaClock.progress) > 0.0004 ||
      sakugaClock.velocity > 0.004 ||
      sakugaClock.impactFlash > 0.008 ||
      cameraPunchRef.current > 0.008 ||
      pointerDelta > 0.003;

    if (settling && sakugaClock.inView) {
      invalidate();
    }
  });

  return (
    <>
      <color attach="background" args={[palette.bg]} />

      {/* Opening Overhead Spotlight Cone & Circular Floor Pool */}
      <mesh
        ref={spotlightConeRef}
        geometry={geo.spotlightCone}
        material={materials.spotlightConeMat}
      />
      <mesh
        ref={spotlightPoolRef}
        geometry={geo.spotlightPool}
        material={materials.spotlightPoolMat}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.001, 0]}
      />

      {/* Architectural Floor Datum Ring */}
      <group ref={floorGroupRef} position={[0, 0.002, 0]}>
        <mesh
          geometry={geo.floorRingInner}
          rotation={[-Math.PI / 2, 0, 0]}
          material={materials.ringLineMat}
        />
        <mesh
          geometry={geo.floorRingOuter}
          rotation={[-Math.PI / 2, 0, 0]}
          material={materials.ringLineMat}
        />
        <lineSegments geometry={geo.compassTicks} material={materials.ringLineMat} />
      </group>

      {/* Ground Launch Shockwave Ring */}
      <mesh
        ref={launchShockRef}
        geometry={geo.shockRingOuter}
        material={materials.launchShockMat}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.01, 0]}
        visible={false}
      />

      {/* Attach-only Guide Lines & 3-Layer Monochrome Anime Impact Clusters */}
      {ARMOR_STAGES.map((stage, idx) => (
        <group key={stage.id}>
          <lineSegments
            ref={(el) => {
              guideLineRefs.current[idx] = el;
            }}
            geometry={geo.guideLines[idx]}
            material={materials.guideLineMats[idx]}
            visible={false}
            frustumCulled={false}
          />
          <group
            ref={(el) => {
              impactClusterRefs.current[idx] = el;
            }}
            visible={false}
          >
            <mesh
              ref={(el) => {
                shockInnerRefs.current[idx] = el;
              }}
              geometry={geo.shockRingInner}
              material={materials.shockInnerMats[idx]}
              rotation={[-Math.PI / 2, 0, 0]}
            />
            <mesh
              ref={(el) => {
                shockOuterRefs.current[idx] = el;
              }}
              geometry={geo.shockRingOuter}
              material={materials.shockOuterMats[idx]}
              rotation={[-Math.PI / 2, 0, 0]}
            />
            <mesh
              ref={(el) => {
                sparkRefs.current[idx] = el;
              }}
              geometry={geo.impactSparks}
              material={materials.sparkMats[idx]}
            />
            <mesh
              ref={(el) => {
                glintRefs.current[idx] = el;
              }}
              geometry={geo.crossGlint}
              material={materials.glintMats[idx]}
            />
          </group>
        </group>
      ))}

      {/* =====================================================================
          SMOOTH SCULPTURAL MINIMALIST FIGURE + AUTHOR FACE + CONTOURED ARMOR
         ===================================================================== */}
      <group ref={figureRootRef} position={[0, 0.92, 0]}>
        <mesh
          ref={flightStreaksRef}
          geometry={geo.flightStreaks}
          material={materials.flightStreaksMat}
          position={[0, -0.35, 0]}
          rotation={[-1.38, 0, 0]}
          visible={false}
        />

        <group ref={pelvisGroupRef}>
          {/* Single unbroken torso-to-hip animator silhouette (zero waist seam) */}
          <mesh geometry={geo.body} material={materials.figureMat} />

          {/* STAGE 02 · Contoured Core Waist Harness & Curved Hip Guards */}
          <group ref={coreRef} visible={false}>
            <mesh geometry={geo.coreBelt} material={materials.armorSecondaryMat} />
            <mesh
              geometry={geo.hipShield}
              material={materials.armorPrimaryMat}
              position={[-0.132, 0.0, 0]}
              rotation={[0, 0, -0.14]}
            />
            <mesh
              geometry={geo.hipShield}
              material={materials.armorPrimaryMat}
              position={[0.132, 0.0, 0]}
              rotation={[0, 0, 0.14]}
            />
            <object3D ref={anchorCoreLRef} position={[-0.13, 0, 0]} />
            <object3D ref={anchorCoreRRef} position={[0.13, 0, 0]} />
          </group>

          {/* Upper Chest Armor, Head & Seamless Sloped Shoulder Arms */}
          <group ref={spineGroupRef} position={[0, 0.18, 0]}>
            <group ref={chestSocketRef}>
              {/* STAGE 03 · Smooth Contoured Chestplate + Aero Dorsal Cowling */}
              <group ref={chestArmorRef} visible={false}>
                <mesh geometry={geo.chestplate} material={materials.armorPrimaryMat} />
                <mesh geometry={geo.dorsalRail} material={materials.armorSecondaryMat} />
                <object3D ref={anchorChestLRef} position={[-0.15, 0.18, 0]} />
                <object3D ref={anchorChestRRef} position={[0.15, 0.18, 0]} />
              </group>

              {/* Smooth Neck, Head, Author Face Decal & Sprout */}
              <group position={[0, 0.32, 0]}>
                <mesh geometry={geo.neck} material={materials.figureMat} />

                <group ref={headSocketRef} position={[0, 0.095, 0]}>
                  {/* Bare head, author portrait illustration & curved leaf sprout (hidden once helmet locks) */}
                  <group ref={bareFaceGroupRef}>
                    <mesh geometry={geo.head} material={materials.figureHeadMat} />
                    <mesh geometry={geo.faceCap} material={materials.faceDecalMat} />
                    <mesh geometry={geo.sproutStem} material={materials.sproutMat} />
                    <mesh geometry={geo.sproutLeaf} material={materials.sproutMat} />
                  </group>

                  {/* STAGE 06 · Smooth Aerodynamic Visor Helmet */}
                  <group ref={visorArmorRef} visible={false}>
                    <mesh geometry={geo.helmet} material={materials.armorPrimaryMat} />
                    <mesh geometry={geo.visorBand} material={materials.visorBandMat} />
                    <mesh geometry={geo.visorSlit} material={materials.visorSlitMat} />
                    <object3D ref={anchorVisorRef} position={[0, 0.125, 0]} />
                  </group>
                </group>

                {/* Left Seamless Arm seated inside natural shoulder slope */}
                <group ref={pauldronLSocketRef} position={[-0.145, -0.055, 0]} rotation={[0, 0, -0.09]}>
                  <mesh geometry={geo.upperArm} material={materials.figureMat} />

                  <group ref={pauldronLRef} visible={false} position={[0.02, 0.015, 0]}>
                    <mesh geometry={geo.pauldronL} material={materials.armorPrimaryMat} />
                    <object3D ref={anchorPauldronLRef} position={[-0.135, 0.015, 0]} />
                  </group>

                  <group ref={forearmLSocketRef} position={[0, -0.265, 0]}>
                    <mesh geometry={geo.forearm} material={materials.figureMat} />

                    <group ref={gauntletLRef} visible={false}>
                      <mesh geometry={geo.gauntlet} material={materials.armorPrimaryMat} />
                      <object3D ref={anchorGauntletLRef} position={[-0.048, -0.12, 0]} />
                    </group>
                  </group>
                </group>

                {/* Right Seamless Arm seated inside natural shoulder slope */}
                <group ref={pauldronRSocketRef} position={[0.145, -0.055, 0]} rotation={[0, 0, 0.09]}>
                  <mesh geometry={geo.upperArm} material={materials.figureMat} />

                  <group ref={pauldronRRef} visible={false} position={[-0.02, 0.015, 0]}>
                    <mesh geometry={geo.pauldronR} material={materials.armorPrimaryMat} />
                    <object3D ref={anchorPauldronRRef} position={[0.135, 0.015, 0]} />
                  </group>

                  <group ref={forearmRSocketRef} position={[0, -0.265, 0]}>
                    <mesh geometry={geo.forearm} material={materials.figureMat} />

                    <group ref={gauntletRRef} visible={false}>
                      <mesh geometry={geo.gauntlet} material={materials.armorPrimaryMat} />
                      <object3D ref={anchorGauntletRRef} position={[0.048, -0.12, 0]} />
                    </group>
                  </group>
                </group>
              </group>
            </group>
          </group>

          {/* Left Seamless Leg */}
          <group ref={thighLSocketRef} position={[-0.068, -0.045, 0]}>
            <mesh geometry={geo.thigh} material={materials.figureMat} />

            <group ref={shinLSocketRef} position={[0, -0.43, 0]}>
              <mesh geometry={geo.shin} material={materials.figureMat} />
              <mesh
                geometry={geo.foot}
                material={materials.figureMat}
                position={[0, -0.43, 0.006]}
              />

              <group ref={greaveLRef} visible={false}>
                <mesh geometry={geo.greave} material={materials.armorPrimaryMat} />
                <mesh geometry={geo.sabaton} material={materials.armorSecondaryMat} />
                <object3D ref={anchorGreaveLRef} position={[-0.056, -0.2, 0]} />
              </group>
            </group>
          </group>

          {/* Right Seamless Leg */}
          <group ref={thighRSocketRef} position={[0.068, -0.045, 0]}>
            <mesh geometry={geo.thigh} material={materials.figureMat} />

            <group ref={shinRSocketRef} position={[0, -0.43, 0]}>
              <mesh geometry={geo.shin} material={materials.figureMat} />
              <mesh
                ref={footRRef}
                geometry={geo.foot}
                material={materials.figureMat}
                position={[0, -0.43, 0.006]}
              />

              <group ref={greaveRRef} visible={false}>
                <mesh geometry={geo.greave} material={materials.armorPrimaryMat} />
                <mesh geometry={geo.sabaton} material={materials.armorSecondaryMat} />
                <object3D ref={anchorGreaveRRef} position={[0.056, -0.2, 0]} />
              </group>
            </group>
          </group>
        </group>
      </group>
    </>
  );
}

export function SakugaStage({
  theme,
  reduced,
}: {
  theme: SakugaTheme;
  reduced: boolean;
}) {
  useEffect(() => {
    sakugaClock.theme = theme;
  }, [theme]);

  useEffect(() => {
    sakugaClock.reduced = reduced;
    if (reduced) {
      sakugaClock.targetProgress = 1;
      sakugaClock.progress = 1;
    }
  }, [reduced]);

  return (
    <Canvas
      className="h-full w-full"
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ position: [0, 1.24, 9.4], fov: 28, near: 0.1, far: 60 }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: "default",
        toneMapping: THREE.NoToneMapping,
      }}
    >
      <SakugaWorld theme={theme} reduced={reduced} />
    </Canvas>
  );
}
