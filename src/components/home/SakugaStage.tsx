"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { ARMOR_STAGES } from "@/data/armor";
import { notifySakugaFrame, sakugaClock } from "./sakuga-clock";
import {
  createCrossGlintGeometry,
  createFlightSlipstreamGeometry,
  createGuideLineGeometry,
  createJetpackPlumeCoreGeometry,
  createJetpackPlumeOuterGeometry,
  createLegoBaseplateGeometry,
  createLegoBeltGeometry,
  createLegoChestplateGeometry,
  createLegoClickBurstGeometry,
  createLegoGauntletGeometry,
  createLegoGreaveGeometry,
  createLegoHelmetShellGeometry,
  createLegoHipPlateGeometry,
  createLegoJetpackDarkGeometry,
  createLegoJetpackWhiteGeometry,
  createLegoPauldronGeometry,
  createLegoSproutLeafGeometry,
  createLegoSproutStemGeometry,
  createLegoVisorBandGeometry,
  createLegoVisorSlitGeometry,
  createMinifigFaceArcGeometry,
  createMinifigForearmGeometry,
  createMinifigHandGeometry,
  createMinifigHeadGeometry,
  createMinifigHipsGeometry,
  createMinifigLegGeometry,
  createMinifigNeckGeometry,
  createMinifigTorsoGeometry,
  createMinifigUpperArmGeometry,
  createSingleExhaustStudGeometry,
  createSpotlightConeGeometry,
  createSpotlightPoolGeometry,
  createStageRingGeometry,
  mirrorGeometryX,
  updateGuideLineGeometry,
} from "./sakuga-geometry";
import {
  applyFaceTexture,
  createPlasticMaterial,
  createSpotlightConeMaterial,
  createSpotlightPoolMaterial,
  createThrusterPlumeMaterial,
  loadAuthorFaceTexture,
  SAKUGA_PALETTE,
  setBasicOpacity,
  setLineOpacity,
  setPlumeOpacity,
  setSpotlightOpacity,
} from "./sakuga-materials";

const TAU = Math.PI * 2;
const EXHAUST_STUD_COUNT = 6;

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
  return Math.sin(Math.min(1, s * 2.3) * Math.PI) * Math.exp(-3.8 * s);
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

function SakugaWorld({ reduced }: { reduced: boolean }) {
  const { camera, invalidate, size } = useThree();
  const palette = SAKUGA_PALETTE;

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
  }, [reduced, size.width, size.height, invalidate]);

  // Smooth ~33fps heartbeat ONLY while resting in opening spotlight or held mid-flight (0% GPU elsewhere)
  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => {
      if (document.hidden || !sakugaClock.inView) return;
      const p = sakugaClock.progress;
      if (p < 0.028 || p > 0.95) {
        invalidate();
      }
    }, 30);
    return () => window.clearInterval(id);
  }, [reduced, invalidate]);

  const materials = useMemo(() => {
    const p = SAKUGA_PALETTE;
    return {
      figureMat: createPlasticMaterial({
        colors: p.figure,
        shininess: 84,
        specStrength: 0.28,
        rimPower: 3.1,
        rimThreshold: 0.62,
        rimStrength: 0.3,
      }),
      figureHeadMat: createPlasticMaterial({
        colors: p.figureHead,
        shininess: 92,
        specStrength: 0.3,
        rimPower: 2.9,
        rimThreshold: 0.6,
        rimStrength: 0.36,
      }),
      figureDarkMat: createPlasticMaterial({
        colors: p.figureDark,
        shininess: 96,
        specStrength: 0.34,
        rimPower: 2.8,
        rimThreshold: 0.56,
        rimStrength: 0.44,
      }),
      sproutMat: createPlasticMaterial({
        colors: p.sprout,
        shininess: 76,
        specStrength: 0.24,
        rimPower: 3.0,
        rimThreshold: 0.64,
        rimStrength: 0.3,
      }),
      faceDecalMat: new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        toneMapped: false,
      }),
      armorPrimaryMat: createPlasticMaterial({
        colors: p.armorPrimary,
        shininess: 98,
        specStrength: 0.32,
        rimPower: 3.0,
        rimThreshold: 0.6,
        rimStrength: 0.38,
      }),
      armorSecondaryMat: createPlasticMaterial({
        colors: p.armorSecondary,
        shininess: 90,
        specStrength: 0.36,
        rimPower: 2.8,
        rimThreshold: 0.56,
        rimStrength: 0.45,
      }),
      visorBandMat: createPlasticMaterial({
        colors: p.visorBand,
        shininess: 120,
        specStrength: 0.55,
        rimPower: 2.6,
        rimThreshold: 0.58,
        rimStrength: 0.42,
      }),
      baseplateMat: createPlasticMaterial({
        colors: p.baseplate,
        shininess: 74,
        specStrength: 0.24,
        rimPower: 3.2,
        rimThreshold: 0.62,
        rimStrength: 0.32,
      }),
      visorSlitMat: new THREE.MeshBasicMaterial({
        color: new THREE.Color(p.visorSlit),
        transparent: true,
        opacity: 0,
        toneMapped: false,
      }),
      plumeCoreMat: createThrusterPlumeMaterial(),
      plumeOuterMat: createThrusterPlumeMaterial(),
      ringLineMat: new THREE.LineBasicMaterial({
        color: p.ringColor,
        transparent: true,
        opacity: 0,
      }),
      spotlightConeMat: createSpotlightConeMaterial(),
      spotlightPoolMat: createSpotlightPoolMaterial(),
      slipstreamMat: new THREE.MeshBasicMaterial({
        color: new THREE.Color(p.guideLine),
        transparent: true,
        opacity: 0,
        depthWrite: false,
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

  // Load /about/author.png pad-printed face once on client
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

  const geo = useMemo(() => {
    const pauldronR = createLegoPauldronGeometry();
    const pauldronL = mirrorGeometryX(pauldronR);
    const hipPlateR = createLegoHipPlateGeometry();
    const hipPlateL = mirrorGeometryX(hipPlateR);
    const gauntletR = createLegoGauntletGeometry();
    const gauntletL = mirrorGeometryX(gauntletR);
    const handR = createMinifigHandGeometry();
    const handL = mirrorGeometryX(handR);

    return {
      // Authentic LEGO Minifigure parts
      hips: createMinifigHipsGeometry(),
      torso: createMinifigTorsoGeometry(),
      neck: createMinifigNeckGeometry(),
      head: createMinifigHeadGeometry(),
      faceArc: createMinifigFaceArcGeometry(),
      sproutStem: createLegoSproutStemGeometry(),
      sproutLeaf: createLegoSproutLeafGeometry(),
      upperArm: createMinifigUpperArmGeometry(),
      forearm: createMinifigForearmGeometry(),
      handR,
      handL,
      leg: createMinifigLegGeometry(),

      // 6 Brick-Built LEGO Armor Modules + Brick Jetpack
      greave: createLegoGreaveGeometry(),
      coreBelt: createLegoBeltGeometry(),
      hipPlateR,
      hipPlateL,
      chestplate: createLegoChestplateGeometry(),
      jetpackWhite: createLegoJetpackWhiteGeometry(),
      jetpackDark: createLegoJetpackDarkGeometry(),
      plumeCore: createJetpackPlumeCoreGeometry(),
      plumeOuter: createJetpackPlumeOuterGeometry(),
      exhaustStud: createSingleExhaustStudGeometry(),
      gauntletR,
      gauntletL,
      pauldronR,
      pauldronL,
      helmet: createLegoHelmetShellGeometry(),
      visorBand: createLegoVisorBandGeometry(),
      visorSlit: createLegoVisorSlitGeometry(),

      // Studded LEGO Baseplate, Spotlight, Brick Stud Bursts & Sleek Slipstreams
      baseplate: createLegoBaseplateGeometry(),
      stageRing: createStageRingGeometry(),
      spotlightCone: createSpotlightConeGeometry(),
      spotlightPool: createSpotlightPoolGeometry(),
      shockRing: new THREE.RingGeometry(0.18, 0.215, 48),
      shockOuterRing: new THREE.RingGeometry(0.18, 0.195, 48),
      clickBurst: createLegoClickBurstGeometry(),
      crossGlint: createCrossGlintGeometry(),
      slipstream: createFlightSlipstreamGeometry(),
      guideLines: ARMOR_STAGES.map(() => createGuideLineGeometry()),
    };
  }, []);

  const lineObjects = useMemo(
    () => ({
      stageRing: new THREE.Line(geo.stageRing, materials.ringLineMat),
      guides: geo.guideLines.map((g, i) => new THREE.Line(g, materials.guideLineMats[i])),
    }),
    [geo, materials]
  );

  useEffect(() => {
    return () => {
      materials.figureMat.dispose();
      materials.figureHeadMat.dispose();
      materials.figureDarkMat.dispose();
      materials.sproutMat.dispose();
      materials.faceDecalMat.dispose();
      materials.armorPrimaryMat.dispose();
      materials.armorSecondaryMat.dispose();
      materials.visorBandMat.dispose();
      materials.baseplateMat.dispose();
      materials.visorSlitMat.dispose();
      materials.plumeCoreMat.dispose();
      materials.plumeOuterMat.dispose();
      materials.ringLineMat.dispose();
      materials.spotlightConeMat.dispose();
      materials.spotlightPoolMat.dispose();
      materials.slipstreamMat.dispose();
      materials.launchShockMat.dispose();
      for (const m of materials.guideLineMats) m.dispose();
      for (const m of materials.shockInnerMats) m.dispose();
      for (const m of materials.shockOuterMats) m.dispose();
      for (const m of materials.sparkMats) m.dispose();
      for (const m of materials.glintMats) m.dispose();
      Object.values(geo).forEach((item) => {
        if (Array.isArray(item)) item.forEach((g) => g.dispose());
        else item.dispose();
      });
    };
  }, [geo, materials]);

  // Skeleton & Stage Refs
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
  const legLSocketRef = useRef<THREE.Group>(null);
  const legRSocketRef = useRef<THREE.Group>(null);

  const floorGroupRef = useRef<THREE.Group>(null);
  const baseplateRef = useRef<THREE.Mesh>(null);
  const spotlightConeRef = useRef<THREE.Mesh>(null);
  const spotlightPoolRef = useRef<THREE.Mesh>(null);
  const jetpackPlumesRef = useRef<THREE.Group>(null);
  const exhaustStudRefs = useRef<Array<THREE.Mesh | null>>([]);
  const slipstreamRef = useRef<THREE.Mesh>(null);
  const launchShockRef = useRef<THREE.Mesh>(null);

  // Armor Module Refs
  const greaveLRef = useRef<THREE.Group>(null);
  const greaveRRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Group>(null);
  const chestArmorRef = useRef<THREE.Group>(null);
  const gauntletLRef = useRef<THREE.Group>(null);
  const gauntletRRef = useRef<THREE.Group>(null);
  const pauldronLRef = useRef<THREE.Group>(null);
  const pauldronRRef = useRef<THREE.Group>(null);
  const visorArmorRef = useRef<THREE.Group>(null);

  // 3D Anchor Points for Clickable Callout Labels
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

  // Impact & Guide Refs
  const impactClusterRefs = useRef<Array<THREE.Group | null>>([]);
  const shockInnerRefs = useRef<Array<THREE.Mesh | null>>([]);
  const shockOuterRefs = useRef<Array<THREE.Mesh | null>>([]);
  const sparkRefs = useRef<Array<THREE.Mesh | null>>([]);
  const glintRefs = useRef<Array<THREE.Mesh | null>>([]);
  const guideLineRefs = useRef<Array<THREE.Line | null>>([]);

  const prevLockedRef = useRef<boolean[]>(ARMOR_STAGES.map(() => false));
  const pointerSmoothRef = useRef({ x: 0, y: 0 });
  const cameraPunchRef = useRef(0);
  const prevTimestampRef = useRef<number | null>(null);
  const idleElapsedRef = useRef(0);

  useFrame(() => {
    const now = performance.now();
    const dt =
      prevTimestampRef.current === null
        ? 0.016
        : Math.min(0.08, Math.max(0.001, (now - prevTimestampRef.current) / 1000));
    prevTimestampRef.current = now;
    idleElapsedRef.current += dt;
    const t = idleElapsedRef.current;

    let needsMoreFrames = false;

    const target = sakugaClock.reduced ? 1 : sakugaClock.targetProgress;
    const diff = target - sakugaClock.progress;
    const isRewinding = diff < -0.006 || target < 0.11;
    if (sakugaClock.reduced || Math.abs(diff) < 0.0005) {
      sakugaClock.progress = target;
    } else {
      const k = 1 - Math.exp(-dt * 11.5);
      sakugaClock.progress += diff * k;
      needsMoreFrames = true;
    }

    const pxDiff = sakugaClock.pointerX - pointerSmoothRef.current.x;
    const pyDiff = sakugaClock.pointerY - pointerSmoothRef.current.y;
    if (Math.abs(pxDiff) > 0.002 || Math.abs(pyDiff) > 0.002) {
      const pk = 1 - Math.exp(-dt * 10);
      pointerSmoothRef.current.x += pxDiff * pk;
      pointerSmoothRef.current.y += pyDiff * pk;
      needsMoreFrames = true;
    } else {
      pointerSmoothRef.current.x = sakugaClock.pointerX;
      pointerSmoothRef.current.y = sakugaClock.pointerY;
    }

    if (sakugaClock.impactFlash > 0.005) {
      sakugaClock.impactFlash = Math.max(0, sakugaClock.impactFlash - dt * 5.2);
      needsMoreFrames = true;
    } else {
      sakugaClock.impactFlash = 0;
    }

    if (cameraPunchRef.current > 0.005) {
      cameraPunchRef.current = Math.max(0, cameraPunchRef.current - dt * 6.0);
      needsMoreFrames = true;
    } else {
      cameraPunchRef.current = 0;
    }

    const p = clamp01(sakugaClock.progress);

    let currentStage = -1;
    for (let i = ARMOR_STAGES.length - 1; i >= 0; i--) {
      if (p >= ARMOR_STAGES[i].start) {
        currentStage = i;
        break;
      }
    }
    sakugaClock.activeStage = currentStage;

    // 1. STAGE IMPULSES & STOP-MOTION LEGO BRICK CLICK-SNAP ATTACHMENT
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
        socket: legLSocketRef.current,
        entryVectors: [
          [-1.3, 0.05, 0.72],
          [1.3, 0.05, -0.72],
        ],
        ringY: 0.28,
      },
      {
        refs: [coreRef.current],
        socket: pelvisGroupRef.current,
        entryVectors: [[0, -0.25, 1.4]],
        ringY: 0.74,
      },
      {
        refs: [chestArmorRef.current],
        socket: chestSocketRef.current,
        entryVectors: [[0, 0.28, -1.45]],
        ringY: 1.04,
      },
      {
        refs: [gauntletLRef.current, gauntletRRef.current],
        socket: forearmRSocketRef.current,
        entryVectors: [
          [-1.45, 0.1, 0.45],
          [1.45, 0.1, -0.45],
        ],
        ringY: 0.96,
      },
      {
        refs: [pauldronLRef.current, pauldronRRef.current],
        socket: pauldronRSocketRef.current,
        entryVectors: [
          [-1.15, 0.9, 0],
          [1.15, 0.9, 0],
        ],
        ringY: 1.24,
      },
      {
        refs: [visorArmorRef.current],
        socket: headSocketRef.current,
        entryVectors: [[0, 1.15, 0.35]],
        ringY: 1.52,
      },
    ];

    let visorLocked = false;
    let chestLocked = false;

    ARMOR_STAGES.forEach((stage, idx) => {
      const u = clamp01((p - stage.start) / (stage.end - stage.start));
      const lockedNow = u >= lockFrac;
      if (idx === 2) chestLocked = lockedNow;
      if (idx === ARMOR_STAGES.length - 1) visorLocked = lockedNow;

      const impulse = sakugaClock.reduced ? 0 : impactImpulse(u, lockFrac);
      imp.push(impulse);

      if (lockedNow && !prevLockedRef.current[idx] && !sakugaClock.reduced) {
        sakugaClock.impactFlash = 0.9;
        cameraPunchRef.current = 1.0;
        prevLockedRef.current[idx] = true;
      } else if (u < 0.25) {
        prevLockedRef.current[idx] = false;
      }

      const cfg = attachConfig[idx];
      const approachT = easeInCubic(Math.min(1, u / lockFrac));
      const snapS = clamp01((u - lockFrac) / (1 - lockFrac));
      // Crisp smooth LEGO plastic "click" spring pop on stud lock
      const clickScale = 1 + Math.sin(snapS * Math.PI * 2.0) * Math.exp(-4.2 * snapS) * 0.08;
      const visible = u > 0.005;

      cfg.refs.forEach((grp, subIdx) => {
        if (!grp) return;
        grp.visible = visible;
        if (!visible) return;

        const dir = cfg.entryVectors[subIdx] ?? cfg.entryVectors[0];
        if (!lockedNow) {
          const remain = 1 - approachT;
          grp.position.set(dir[0] * remain, dir[1] * remain, dir[2] * remain);
          // Slight LEGO brick tumble as it streaks in before snapping upright on its stud!
          grp.rotation.set(remain * 0.45, remain * 0.65 * (subIdx === 0 ? 1 : -1), 0);
          grp.scale.setScalar(1);
        } else {
          grp.position.set(0, 0, 0);
          grp.rotation.set(0, 0, 0);
          grp.scale.setScalar(clickScale);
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
        setLineOpacity(guideMat, Math.sin(clamp01(u / lockFrac) * Math.PI) * 0.55);
      } else {
        setLineOpacity(guideMat, 0);
      }

      // Brick-built LEGO Click-Snap Stud Burst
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
            sInner.scale.setScalar(0.65 + easeOutQuint(ringT) * 3.1);
            setBasicOpacity(materials.shockInnerMats[idx], fadeOut * 0.62);
          }
          if (sOuter) {
            const lagT = clamp01(ringT * 1.15 - 0.12);
            sOuter.scale.setScalar(0.55 + easeOutQuint(lagT) * 4.2);
            setBasicOpacity(materials.shockOuterMats[idx], (1 - lagT) * 0.3);
          }
          if (sparkMesh) {
            sparkMesh.lookAt(camera.position);
            sparkMesh.rotateZ(idx * 0.8 + ringT * 0.55);
            sparkMesh.scale.setScalar(0.6 + easeOutQuint(ringT) * 2.1);
            setBasicOpacity(materials.sparkMats[idx], (1 - ringT) * 0.9);
          }
          if (glintMesh) {
            glintMesh.lookAt(camera.position);
            const glintT = clamp01(ringT / 0.45);
            const gPulse = Math.sin(glintT * Math.PI);
            glintMesh.visible = glintT < 0.99;
            glintMesh.rotation.z = idx * 0.4 + ringT * 1.4;
            glintMesh.scale.setScalar(0.42 + gPulse * 1.45);
            setBasicOpacity(materials.glintMats[idx], gPulse * 0.92);
          }
        }
      } else if (cluster) {
        cluster.visible = false;
      }
    });

    // Bare cylindrical head, printed author face & sprout hide cleanly once full LEGO helmet snaps on
    if (bareFaceGroupRef.current) {
      bareFaceGroupRef.current.visible = !visorLocked && !sakugaClock.reduced;
    }

    // 2. SPOTLIGHT INTRO (0% -> 12%) + LEGO MOVIE "ON TWOS" IDLE CHOREOGRAPHY AT 0%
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

    // Smooth multi-beat ~11.5s LEGO idle: Curious & Self-Aware + Impatient / Deadpan
    const idleFactor = sakugaClock.reduced ? 0 : 1 - smoothstep(0.005, 0.045, p);
    const cycle = (t % 11.5) / 11.5;

    // Gentle pointer awareness stepped on twos
    const idlePointerYaw =
      THREE.MathUtils.clamp(pointerSmoothRef.current.x * 0.28, -0.3, 0.3) * idleFactor;
    const idlePointerPitch =
      THREE.MathUtils.clamp(pointerSmoothRef.current.y * 0.12, -0.12, 0.14) * idleFactor;

    // Beat 1 (0.02-0.28): Curious — raises both LEGO C-claw arms to inspect empty hands
    const inspectEnv =
      smoothstep(0.02, 0.08, cycle) * (1 - smoothstep(0.22, 0.28, cycle)) * idleFactor;
    const inspectScan = Math.sin(clamp01((cycle - 0.07) / 0.16) * Math.PI * 2) * 0.26 * inspectEnv;

    // Beat 2 (0.31-0.48): Self-aware — looks down toward SCROLL cue, snaps back up deadpan
    const scrollGlanceEnv =
      smoothstep(0.31, 0.35, cycle) * (1 - smoothstep(0.43, 0.48, cycle)) * idleFactor;

    // Beat 3 (0.52-0.93): Impatient / deadpan — snappy minifig body twist, arms akimbo,
    // glance up at overhead spotlight, double chunky LEGO leg tap!
    const impatientEnv =
      smoothstep(0.52, 0.58, cycle) * (1 - smoothstep(0.86, 0.92, cycle)) * idleFactor;
    const spotLookEnv =
      smoothstep(0.58, 0.62, cycle) * (1 - smoothstep(0.68, 0.72, cycle)) * idleFactor;
    const tapEnv =
      smoothstep(0.7, 0.72, cycle) * (1 - smoothstep(0.83, 0.85, cycle)) * idleFactor;
    const tapWave = Math.max(0, Math.sin(clamp01((cycle - 0.71) / 0.12) * Math.PI * 2));
    const legTap = Math.pow(tapWave, 1.3) * 0.26 * tapEnv;
    const sighEnv =
      smoothstep(0.84, 0.88, cycle) * (1 - smoothstep(0.9, 0.95, cycle)) * idleFactor;

    const idleLookY = inspectScan + idlePointerYaw * (1 - spotLookEnv * 0.6);
    const idleLookX =
      0.2 * inspectEnv +
      0.3 * scrollGlanceEnv -
      0.26 * spotLookEnv +
      0.08 * sighEnv +
      idlePointerPitch * (1 - scrollGlanceEnv * 0.7 - spotLookEnv * 0.7);
    const idleHeadTilt =
      -0.06 * inspectEnv + 0.06 * spotLookEnv + 0.05 * impatientEnv;

    // 3. FINALE JETPACK IGNITION -> LIFTOFF -> UPPER-SKY MID-FLIGHT HOLD (86% -> 100%)
    const crouch = sakugaClock.reduced
      ? 0
      : Math.sin(smoothstep(0.855, 0.915, p) * Math.PI);
    const fly = sakugaClock.reduced ? 1 : smoothstep(0.9, 0.968, p);
    sakugaClock.flight = fly;

    // Smooth continuous hover bob & thruster plume shimmer
    const hoverOsc = sakugaClock.reduced ? 0 : Math.sin(t * 2.4) * 0.024 * fly;
    const plumeBreath = sakugaClock.reduced ? 1 : 0.92 + Math.sin(t * 11.0) * 0.08;

    // Studded LEGO Baseplate stays solid under the minifigure until jetpack liftoff!
    if (baseplateRef.current) {
      const baseDrop = smoothstep(0.895, 0.955, p);
      baseplateRef.current.visible = baseDrop < 0.98;
      baseplateRef.current.position.y = -baseDrop * 1.5;
    }

    if (floorGroupRef.current) {
      const floorRise = smoothstep(0.04, 0.14, p) * (1 - smoothstep(0.89, 0.94, p));
      floorGroupRef.current.visible = floorRise > 0.01;
      floorGroupRef.current.position.y = 0.002 - fly * 1.3;
      setLineOpacity(materials.ringLineMat, palette.ringOpacity * floorRise);
    }

    // Twin smooth volumetric thruster plumes anchored inside both jetpack nozzles
    if (jetpackPlumesRef.current) {
      const flamePower = clamp01(crouch * 0.65 + fly);
      const flamesActive = (chestLocked || sakugaClock.reduced) && flamePower > 0.05;
      jetpackPlumesRef.current.visible = flamesActive;
      if (flamesActive) {
        jetpackPlumesRef.current.scale.set(
          0.9 + flamePower * 0.12,
          (0.42 + flamePower * 0.72) * plumeBreath,
          0.9 + flamePower * 0.12
        );
        setPlumeOpacity(materials.plumeCoreMat, flamePower * 0.92);
        setPlumeOpacity(materials.plumeOuterMat, flamePower * 0.34);
      }
    }

    if (launchShockRef.current) {
      const launchT = sakugaClock.reduced ? 0 : clamp01((p - 0.9) / 0.06);
      const activeLaunch = launchT > 0.005 && launchT < 0.98;
      launchShockRef.current.visible = activeLaunch;
      if (activeLaunch) {
        launchShockRef.current.scale.setScalar(0.85 + easeOutQuint(launchT) * 5.8);
        setBasicOpacity(materials.launchShockMat, (1 - launchT) * 0.65);
      }
    }

    // 6 individually flowing glossy ABS-shaded 3D LEGO 1x1 exhaust studs (zero teleporting!)
    const showExhaust = fly > 0.14;
    for (let i = 0; i < EXHAUST_STUD_COUNT; i++) {
      const mesh = exhaustStudRefs.current[i];
      if (!mesh) continue;
      mesh.visible = showExhaust;
      if (!showExhaust) continue;
      // Continuous per-stud phase 0 -> 1: smoothly emerges from alternating nozzles & shrinks to 0 at tail
      const phase = sakugaClock.reduced
        ? (i + 0.3) / EXHAUST_STUD_COUNT
        : ((t * 1.15 + i / EXHAUST_STUD_COUNT) % 1);
      const side = i % 2 === 0 ? -1 : 1;
      const nozzleX = side * 0.095 + Math.sin(phase * 4.5 + i) * 0.032;
      const trailY = 0.02 - phase * 1.42; // flows cleanly along -Y in torso/jetpack space -> backward in flight!
      const trailZ = -0.175 - phase * 0.04;
      // Smooth grow-in at nozzle (0 -> 0.14) and smooth shrink-out to 0 at tail (0.35 -> 1.0)
      const s = smoothstep(0.0, 0.14, phase) * (1 - smoothstep(0.32, 1.0, phase)) * fly;
      mesh.position.set(nozzleX, trailY, trailZ);
      mesh.rotation.set(phase * 2.6, side * phase * 2.1, phase * 1.8);
      mesh.scale.setScalar(Math.max(0.001, s * 0.92));
    }

    // Subtle tapered monochrome slipstream hairlines flanking flight path
    if (slipstreamRef.current) {
      slipstreamRef.current.visible = fly > 0.16;
      const streamBreath = sakugaClock.reduced ? 1 : 0.94 + Math.sin(t * 5.5) * 0.06;
      slipstreamRef.current.scale.set(1, 1, streamBreath);
      setBasicOpacity(materials.slipstreamMat, smoothstep(0.2, 0.85, fly) * 0.28);
    }

    // 4. SENSIBLE METAMASK-STYLE POINTER GAZE DURING FLIGHT (NEVER TWISTS BACKWARDS)
    const dx = pointerSmoothRef.current.x - 0.06;
    const dy = pointerSmoothRef.current.y - -0.46;

    const behindAtten = 1 - smoothstep(0.65, 1.15, -dx) * 0.35;
    const targetYaw =
      dx >= 0
        ? Math.tanh(dx * 1.15) * 0.38
        : Math.tanh(dx * 1.05) * 0.54 * behindAtten;
    const targetPitch = THREE.MathUtils.clamp(dy * 0.42, -0.22, 0.44);
    const gazeWeight = smoothstep(0.35, 0.92, fly);

    const bankRoll = -Math.tanh(dx * 0.9) * 0.08 * gazeWeight;
    const bankPitch = THREE.MathUtils.clamp(dy * 0.045, -0.04, 0.06) * gazeWeight;

    // 5. APPLY LEGO MINIFIGURE STOP-MOTION KINEMATICS + CLICK-SNAP PHYSICS RECOIL
    const [impGreave = 0, impCore = 0, impChest = 0, impGaunt = 0, impPauldron = 0, impVisor = 0] =
      imp;

    if (figureRootRef.current) {
      const crouchDrop = -0.12 * crouch;
      const recoilDrop = -0.04 * impGreave - 0.025 * impPauldron;
      const flightLift = 0.22 * fly + hoverOsc;
      figureRootRef.current.position.set(
        0.025 * impatientEnv,
        0.5 + crouchDrop + recoilDrop + flightLift - 0.015 * sighEnv,
        -0.035 * impCore
      );
      // Minifigure pitches horizontal into jetpack Superman flight!
      figureRootRef.current.rotation.set(
        fly * 1.38 + crouch * 0.16 + bankPitch,
        0.14 * impatientEnv,
        -fly * 0.04 + bankRoll - 0.04 * impatientEnv
      );
    }

    if (spineGroupRef.current) {
      spineGroupRef.current.rotation.set(
        impCore * 0.08 + crouch * 0.2 - fly * 0.04 + 0.05 * inspectEnv + 0.03 * sighEnv,
        0,
        0.04 * impatientEnv
      );
    }

    if (chestSocketRef.current) {
      chestSocketRef.current.rotation.set(
        -impChest * 0.18 + impPauldron * 0.06 + crouch * 0.12 - fly * 0.06,
        0,
        0
      );
    }

    if (headSocketRef.current) {
      headSocketRef.current.rotation.set(
        -impVisor * 0.2 - fly * 0.92 + targetPitch * gazeWeight - crouch * 0.18 + idleLookX,
        idleLookY + targetYaw * gazeWeight,
        idleHeadTilt - targetYaw * 0.18 * gazeWeight
      );
    }

    if (pauldronLSocketRef.current && pauldronRSocketRef.current) {
      const armOut = (0.11 + (impChest + impGaunt + impPauldron) * 0.12) * (1 - fly * 0.55);
      // Iconic minifigure flight pose: Right C-claw arm thrust forward, Left arm swept back alongside jetpack!
      const flightArmR = -2.98 * fly + crouch * 0.48;
      const flightArmL = 0.24 * fly + crouch * 0.48;
      pauldronLSocketRef.current.rotation.set(
        flightArmL + impGaunt * 0.14 - 0.52 * inspectEnv + 0.08 * impatientEnv,
        0,
        -armOut - 0.08 * inspectEnv - 0.48 * impatientEnv
      );
      pauldronRSocketRef.current.rotation.set(
        flightArmR + impGaunt * 0.14 - 0.52 * inspectEnv + 0.08 * impatientEnv,
        0,
        armOut + 0.08 * inspectEnv + 0.48 * impatientEnv
      );
    }

    if (forearmLSocketRef.current && forearmRSocketRef.current) {
      // Classic subtle LEGO curved elbow articulation
      forearmLSocketRef.current.rotation.set(
        -0.14 - impGaunt * 0.28 - crouch * 0.36 - fly * 0.14 - 0.65 * inspectEnv - 0.14 * impatientEnv,
        0,
        0.18 * inspectEnv + 0.72 * impatientEnv
      );
      forearmRSocketRef.current.rotation.set(
        -0.14 - impGaunt * 0.28 - crouch * 0.36 - 0.65 * inspectEnv - 0.14 * impatientEnv,
        0,
        -0.18 * inspectEnv - 0.72 * impatientEnv
      );
    }

    // Classic hinged blocky LEGO minifigure legs (pivot cleanly at hip drum!)
    if (legLSocketRef.current && legRSocketRef.current) {
      const crouchLeg = -0.34 * crouch;
      legLSocketRef.current.rotation.set(
        crouchLeg - 0.12 * impGreave + 0.06 * fly,
        0,
        0
      );
      legRSocketRef.current.rotation.set(
        crouchLeg - 0.12 * impGreave + 0.12 * fly - legTap,
        0,
        0
      );
    }

    const visorStage = ARMOR_STAGES[ARMOR_STAGES.length - 1];
    const visorU = clamp01((p - visorStage.start) / (visorStage.end - visorStage.start));
    setBasicOpacity(materials.visorSlitMat, sakugaClock.reduced ? 1 : smoothstep(0.64, 0.94, visorU));

    // 6. CAMERA: REFINED SCALE + DEAD-CENTER FLIGHT BAND ABOVE COMPACT TRACKS (DESKTOP & MOBILE)
    const aspect = size.width / Math.max(1, size.height);
    const isPortrait = aspect < 0.78;
    const portraitScale = isPortrait
      ? Math.min(1.76, (1.04 / Math.max(0.42, aspect)) * 0.66 + 0.56)
      : 1;

    const orbitEnter = smoothstep(0.01, 0.14, p);
    const orbitSweep = easeInOutCubic(smoothstep(0.11, 0.8, p));
    const flightProfile = easeInOutCubic(smoothstep(0.88, 0.975, p));

    // Dead-center front at 0% (0 rad), full 360° orbit to TAU, then crisp 3/4 jetpack flight profile!
    const orbitAz = orbitSweep * TAU;
    const azimuth =
      THREE.MathUtils.lerp(orbitAz, TAU - 0.84, flightProfile) +
      pointerSmoothRef.current.x * (0.04 * (1 - flightProfile) + 0.03 * flightProfile);

    const backLift = Math.sin(smoothstep(0.32, 0.66, p) * Math.PI) * 0.16;
    const camYStand = THREE.MathUtils.lerp(1.08 + backLift, 0.86, smoothstep(0.68, 0.82, p));
    const camY =
      THREE.MathUtils.lerp(camYStand, 0.92, flightProfile) + pointerSmoothRef.current.y * 0.03;

    // Frame flying LEGO minifigure + full jetpack dead-center in upper sky band on both desktop & phone
    const flightLookY = isPortrait ? -0.18 : 0.42;
    const lookY = THREE.MathUtils.lerp(0.76, flightLookY, flightProfile);

    const startRadius = THREE.MathUtils.lerp(8.6, 6.95, orbitEnter);
    const armorRadius = THREE.MathUtils.lerp(startRadius, 6.6, smoothstep(0.68, 0.82, p));
    const flightPortraitScale = isPortrait
      ? THREE.MathUtils.lerp(portraitScale, Math.min(1.64, portraitScale), flightProfile)
      : 1;
    const finalRadius = THREE.MathUtils.lerp(armorRadius, 7.65, flightProfile) * flightPortraitScale;

    const punchOffset = Math.sin(cameraPunchRef.current * Math.PI) * 0.05;
    camera.position.set(
      Math.sin(azimuth) * (finalRadius - punchOffset),
      camY,
      Math.cos(azimuth) * (finalRadius - punchOffset)
    );
    // Center lookAt Z on the true flying centroid (midpoint between boots -0.50 and outstretched C-claw +1.15)
    _lookAtPos.set(0, lookY, 0.34 * flightProfile);
    camera.lookAt(_lookAtPos);
    camera.updateMatrixWorld();

    // Project flying minifigure's torso directly so radial sunburst lines lock pixel-for-pixel to it on every device
    if (fly > 0.04 && chestSocketRef.current) {
      const center = projectToScreen(chestSocketRef.current, camera, _projA);
      sakugaClock.flightCenterX = center.x;
      sakugaClock.flightCenterY = center.y;
    }

    // 7. PROJECT 3D CALLOUT ANCHORS (hide cleanly on fast upward rewind back to spotlight!)
    const calloutVisibility = sakugaClock.reduced
      ? 0
      : isRewinding
        ? 0
        : 1 - smoothstep(0.845, 0.89, p);

    const anchorSpecs: Array<{
      left: THREE.Object3D | null;
      right: THREE.Object3D | null;
      side: "left" | "right";
    }> = [
      { left: anchorGreaveLRef.current, right: anchorGreaveRRef.current, side: "left" },
      { left: anchorCoreLRef.current, right: anchorCoreRRef.current, side: "right" },
      { left: anchorChestLRef.current, right: anchorChestRRef.current, side: "left" },
      { left: anchorGauntletLRef.current, right: anchorGauntletRRef.current, side: "right" },
      { left: anchorPauldronLRef.current, right: anchorPauldronRRef.current, side: "left" },
      { left: anchorVisorRef.current, right: anchorVisorRef.current, side: "right" },
    ];

    anchorSpecs.forEach((spec, i) => {
      const st = ARMOR_STAGES[i];
      const u = clamp01((p - st.start) / (st.end - st.start));
      const appear = smoothstep(lockFrac, lockFrac + 0.22, u);
      const lock = appear * calloutVisibility;
      const out = sakugaClock.anchors[st.id];
      out.lock = lock;
      out.visible = lock > 0.03;
      out.active = currentStage === i && out.visible;

      if (out.visible && spec.left && spec.right) {
        const pL = projectToScreen(spec.left, camera, _projA);
        const pR = projectToScreen(spec.right, camera, _projB);
        const pick = spec.side === "left" ? (pL.x <= pR.x ? pL : pR) : pL.x >= pR.x ? pL : pR;
        out.x = pick.x;
        out.y = pick.y;
      }
    });

    notifySakugaFrame();

    if (needsMoreFrames) {
      invalidate();
    }
  });

  return (
    <>
      <color attach="background" args={[palette.bg]} />

      {/* Opening Overhead Spotlight Cone + Floor Glow Pool */}
      <mesh
        ref={spotlightConeRef}
        geometry={geo.spotlightCone}
        material={materials.spotlightConeMat}
        position={[0, 0.004, 0]}
        renderOrder={1}
      />
      <mesh
        ref={spotlightPoolRef}
        geometry={geo.spotlightPool}
        material={materials.spotlightPoolMat}
        position={[0, -0.072, 0]}
      />

      {/* Studded Round LEGO Baseplate under the Minifigure */}
      <mesh
        ref={baseplateRef}
        geometry={geo.baseplate}
        material={materials.baseplateMat}
        position={[0, 0, 0]}
      />

      {/* Minimal Monochrome Circular Datum Floor (Orbit Phase) */}
      <group ref={floorGroupRef} position={[0, 0.002, 0]}>
        <primitive object={lineObjects.stageRing} />
      </group>

      {/* Launch Shockwave */}
      <mesh
        ref={launchShockRef}
        geometry={geo.shockRing}
        material={materials.launchShockMat}
        position={[0, 0.03, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        visible={false}
      />

      {/* Tether Guide Lines & 3D Brick-Stud Click-Snap Bursts */}
      {ARMOR_STAGES.map((stage, idx) => (
        <group key={stage.id}>
          <primitive
            ref={(el: THREE.Line | null) => {
              guideLineRefs.current[idx] = el;
            }}
            object={lineObjects.guides[idx]}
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
              geometry={geo.shockRing}
              material={materials.shockInnerMats[idx]}
              rotation={[-Math.PI / 2, 0, 0]}
            />
            <mesh
              ref={(el) => {
                shockOuterRefs.current[idx] = el;
              }}
              geometry={geo.shockOuterRing}
              material={materials.shockOuterMats[idx]}
              rotation={[-Math.PI / 2, 0, 0]}
            />
            <mesh
              ref={(el) => {
                sparkRefs.current[idx] = el;
              }}
              geometry={geo.clickBurst}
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
          MONOCHROME LEGO MINIFIGURE + PRINTED FACE + BRICK ARMOR + JETPACK
         ===================================================================== */}
      <group ref={figureRootRef} position={[0, 0.5, 0]}>
        {/* Subtle tapered monochrome slipstream hairlines flanking flight path */}
        <mesh
          ref={slipstreamRef}
          geometry={geo.slipstream}
          material={materials.slipstreamMat}
          position={[0, -0.04, 0]}
          rotation={[-1.38, 0, 0]}
          visible={false}
        />

        <group ref={pelvisGroupRef}>
          {/* Classic LEGO Hip Waist Bar + Center T-Divider */}
          <mesh geometry={geo.hips} material={materials.figureDarkMat} />

          {/* STAGE 02 · LEGO Utility Belt Brick & Studded Side Hip Plates */}
          <group ref={coreRef} visible={false}>
            <mesh geometry={geo.coreBelt} material={materials.armorSecondaryMat} />
            <mesh
              geometry={geo.hipPlateL}
              material={materials.armorPrimaryMat}
              position={[-0.22, 0.045, 0]}
            />
            <mesh
              geometry={geo.hipPlateR}
              material={materials.armorPrimaryMat}
              position={[0.22, 0.045, 0]}
            />
            <object3D ref={anchorCoreLRef} position={[-0.22, 0.09, 0]} />
            <object3D ref={anchorCoreRRef} position={[0.22, 0.09, 0]} />
          </group>

          {/* Trapezoidal LEGO Torso, Head, C-Claw Arms & Brick Jetpack */}
          <group ref={spineGroupRef} position={[0, 0.132, 0]}>
            <group ref={chestSocketRef}>
              <mesh geometry={geo.torso} material={materials.figureMat} />

              {/* STAGE 03 · Studded LEGO Chestplate + Brick-Built LEGO Jetpack */}
              <group ref={chestArmorRef} visible={false}>
                <mesh geometry={geo.chestplate} material={materials.armorPrimaryMat} />
                <mesh geometry={geo.jetpackWhite} material={materials.armorPrimaryMat} />
                <mesh geometry={geo.jetpackDark} material={materials.armorSecondaryMat} />
                {/* Twin smooth tapered volumetric jetpack plumes */}
                <group ref={jetpackPlumesRef} visible={false}>
                  <mesh geometry={geo.plumeCore} material={materials.plumeCoreMat} />
                  <mesh geometry={geo.plumeOuter} material={materials.plumeOuterMat} />
                </group>
                {/* 6 individually flowing glossy ABS 3D LEGO 1x1 exhaust studs */}
                {Array.from({ length: EXHAUST_STUD_COUNT }).map((_, i) => (
                  <mesh
                    key={i}
                    ref={(el) => {
                      exhaustStudRefs.current[i] = el;
                    }}
                    geometry={geo.exhaustStud}
                    material={materials.armorPrimaryMat}
                    visible={false}
                  />
                ))}
                <object3D ref={anchorChestLRef} position={[-0.19, 0.28, 0]} />
                <object3D ref={anchorChestRRef} position={[0.19, 0.28, 0]} />
              </group>

              {/* Neck Collar, Cylindrical Minifig Head, Printed Face & Full 360° LEGO Helmet */}
              <group position={[0, 0.45, 0]}>
                <mesh geometry={geo.neck} material={materials.figureDarkMat} />

                <group ref={headSocketRef} position={[0, 0.085, 0]}>
                  {/* Bare cylindrical head + top stud + pad-printed author face + LEGO leaf sprout */}
                  <group ref={bareFaceGroupRef}>
                    <mesh geometry={geo.head} material={materials.figureHeadMat} />
                    <mesh geometry={geo.faceArc} material={materials.faceDecalMat} />
                    <mesh geometry={geo.sproutStem} material={materials.sproutMat} />
                    <mesh geometry={geo.sproutLeaf} material={materials.sproutMat} />
                  </group>

                  {/* STAGE 06 · Full-Enclosure 360° LEGO Space/Knight Visor Helmet */}
                  <group ref={visorArmorRef} visible={false}>
                    <mesh geometry={geo.helmet} material={materials.armorPrimaryMat} />
                    <mesh geometry={geo.visorBand} material={materials.visorBandMat} />
                    <mesh geometry={geo.visorSlit} material={materials.visorSlitMat} />
                    <object3D ref={anchorVisorRef} position={[0, 0.22, 0]} />
                  </group>
                </group>

                {/* Left Minifigure Arm + Iconic LEGO C-Claw Hand */}
                <group ref={pauldronLSocketRef} position={[-0.172, -0.06, 0]} rotation={[0, 0, -0.11]}>
                  <mesh geometry={geo.upperArm} material={materials.figureMat} />

                  {/* STAGE 05 · Studded LEGO Left Shoulder Pauldron */}
                  <group ref={pauldronLRef} visible={false} position={[-0.01, 0.02, 0]}>
                    <mesh geometry={geo.pauldronL} material={materials.armorPrimaryMat} />
                    <object3D ref={anchorPauldronLRef} position={[-0.15, 0.04, 0]} />
                  </group>

                  <group ref={forearmLSocketRef} position={[0, -0.21, 0]}>
                    <mesh geometry={geo.forearm} material={materials.figureMat} />
                    <mesh
                      geometry={geo.handL}
                      material={materials.figureDarkMat}
                      position={[0, -0.18, 0]}
                    />

                    {/* STAGE 04 · Brick-Built LEGO Left Wrist Gauntlet */}
                    <group ref={gauntletLRef} visible={false}>
                      <mesh geometry={geo.gauntletL} material={materials.armorPrimaryMat} />
                      <object3D ref={anchorGauntletLRef} position={[-0.08, -0.1, 0]} />
                    </group>
                  </group>
                </group>

                {/* Right Minifigure Arm + Iconic LEGO C-Claw Hand */}
                <group ref={pauldronRSocketRef} position={[0.172, -0.06, 0]} rotation={[0, 0, 0.11]}>
                  <mesh geometry={geo.upperArm} material={materials.figureMat} />

                  {/* STAGE 05 · Studded LEGO Right Shoulder Pauldron */}
                  <group ref={pauldronRRef} visible={false} position={[0.01, 0.02, 0]}>
                    <mesh geometry={geo.pauldronR} material={materials.armorPrimaryMat} />
                    <object3D ref={anchorPauldronRRef} position={[0.15, 0.04, 0]} />
                  </group>

                  <group ref={forearmRSocketRef} position={[0, -0.21, 0]}>
                    <mesh geometry={geo.forearm} material={materials.figureMat} />
                    <mesh
                      geometry={geo.handR}
                      material={materials.figureDarkMat}
                      position={[0, -0.18, 0]}
                    />

                    {/* STAGE 04 · Brick-Built LEGO Right Wrist Gauntlet */}
                    <group ref={gauntletRRef} visible={false}>
                      <mesh geometry={geo.gauntletR} material={materials.armorPrimaryMat} />
                      <object3D ref={anchorGauntletRRef} position={[0.08, -0.1, 0]} />
                    </group>
                  </group>
                </group>
              </group>
            </group>
          </group>

          {/* Left Hinged Blocky LEGO Leg + STAGE 01 Studded Greave */}
          <group ref={legLSocketRef} position={[-0.102, 0, 0]}>
            <mesh geometry={geo.leg} material={materials.figureMat} />

            <group ref={greaveLRef} visible={false}>
              <mesh geometry={geo.greave} material={materials.armorPrimaryMat} />
              <object3D ref={anchorGreaveLRef} position={[-0.1, -0.26, 0]} />
            </group>
          </group>

          {/* Right Hinged Blocky LEGO Leg + STAGE 01 Studded Greave */}
          <group ref={legRSocketRef} position={[0.102, 0, 0]}>
            <mesh geometry={geo.leg} material={materials.figureMat} />

            <group ref={greaveRRef} visible={false}>
              <mesh geometry={geo.greave} material={materials.armorPrimaryMat} />
              <object3D ref={anchorGreaveRRef} position={[0.1, -0.26, 0]} />
            </group>
          </group>
        </group>
      </group>
    </>
  );
}

export function SakugaStage({ reduced }: { reduced: boolean }) {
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
      camera={{ position: [0, 1.08, 8.6], fov: 28, near: 0.1, far: 60 }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: "default",
        toneMapping: THREE.NoToneMapping,
      }}
    >
      <SakugaWorld reduced={reduced} />
    </Canvas>
  );
}
