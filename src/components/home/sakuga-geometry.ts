import * as THREE from "three";

/**
 * Mirrors a BufferGeometry across X while flipping triangle winding so
 * FrontSide shading remains exact.
 */
export function mirrorGeometryX(source: THREE.BufferGeometry): THREE.BufferGeometry {
  const geo = source.clone();
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    pos.setX(i, -pos.getX(i));
  }
  const index = geo.getIndex();
  if (index) {
    for (let i = 0; i < index.count; i += 3) {
      const b = index.getX(i + 1);
      const c = index.getX(i + 2);
      index.setX(i + 1, c);
      index.setX(i + 2, b);
    }
    index.needsUpdate = true;
  } else {
    for (let i = 0; i < pos.count; i += 3) {
      const x1 = pos.getX(i + 1);
      const y1 = pos.getY(i + 1);
      const z1 = pos.getZ(i + 1);
      pos.setXYZ(i + 1, pos.getX(i + 2), pos.getY(i + 2), pos.getZ(i + 2));
      pos.setXYZ(i + 2, x1, y1, z1);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Smooth rounded-cap organic limb extending downward from y = 0 to y = -length.
 * Built with hemispherical caps at BOTH ends (bottom-to-top winding for outward normals)
 * so bending elbows/knees/hips look completely seamless with zero exposed ball joints.
 */
export function createSmoothLimbGeometry(
  length: number,
  rTop: number,
  rMid: number,
  rBot: number,
  radialSegments = 24
): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [];
  const capSteps = 6;

  // Bottom hemisphere cap (y = -length - rBot -> -length)
  for (let i = 0; i <= capSteps; i++) {
    const a = (i / capSteps) * (Math.PI / 2);
    const r = Math.max(0.0005, Math.sin(a) * rBot);
    const y = -length - Math.cos(a) * rBot;
    pts.push(new THREE.Vector2(r, y));
  }

  // Smooth anatomical shaft (y = -length -> 0)
  const shaftSteps = 10;
  for (let i = 1; i < shaftSteps; i++) {
    const t = i / shaftSteps; // 0 bottom -> 1 top
    const y = -length * (1 - t);
    // Smooth quadratic Bezier radius interpolation rBot -> rMid -> rTop
    const omt = 1 - t;
    const r = omt * omt * rBot + 2 * omt * t * rMid + t * t * rTop;
    pts.push(new THREE.Vector2(r, y));
  }

  // Top hemisphere cap (y = 0 -> +rTop)
  for (let i = 0; i <= capSteps; i++) {
    const a = (i / capSteps) * (Math.PI / 2);
    const r = Math.max(0.0005, Math.cos(a) * rTop);
    const y = Math.sin(a) * rTop;
    pts.push(new THREE.Vector2(r, y));
  }

  const geo = new THREE.LatheGeometry(pts, radialSegments);
  geo.computeVertexNormals();
  return geo;
}

/* ============================================================================
 * UNIFIED ANIMATOR SILHOUETTE (SINGLE UNBROKEN TORSO-TO-HIP, MATCHED JOINTS)
 * ========================================================================== */

/**
 * Single unbroken sculpted torso + waist + hips with softly sloped natural shoulders.
 * Spans y = -0.075 (base of hips) smoothly up to y = 0.515 (base of neck) with ZERO waist seam.
 */
export function createUnifiedBodyGeometry(): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0005, -0.075),
    new THREE.Vector2(0.068, -0.064),
    new THREE.Vector2(0.106, -0.02),
    new THREE.Vector2(0.108, 0.04),
    new THREE.Vector2(0.094, 0.13),
    new THREE.Vector2(0.092, 0.21),
    new THREE.Vector2(0.114, 0.31),
    new THREE.Vector2(0.144, 0.4),
    new THREE.Vector2(0.142, 0.455), // soft rounded natural shoulder slope
    new THREE.Vector2(0.105, 0.492),
    new THREE.Vector2(0.052, 0.515),
    new THREE.Vector2(0.0005, 0.52),
  ];
  const geo = new THREE.LatheGeometry(pts, 36);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);
    const t = THREE.MathUtils.clamp((y + 0.075) / 0.595, 0, 1);
    const xScale = THREE.MathUtils.lerp(1.04, 1.12, Math.sin(t * Math.PI));
    const zScale = THREE.MathUtils.lerp(0.7, 0.62, t);
    z *= zScale;
    if (z > 0) {
      z += Math.sin(t * Math.PI) * 0.012;
    }
    pos.setXYZ(i, x * xScale, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

export function createSmoothNeckGeometry(): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0005, -0.02),
    new THREE.Vector2(0.044, 0.0),
    new THREE.Vector2(0.036, 0.055),
    new THREE.Vector2(0.038, 0.11),
    new THREE.Vector2(0.0005, 0.12),
  ];
  const geo = new THREE.LatheGeometry(pts, 24);
  geo.computeVertexNormals();
  return geo;
}

/** Smooth minimalist ovoid head (origin at skull base, crown ~0.22) */
export function createSmoothHeadGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.102, 32, 24);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    x *= 0.88;
    y *= 1.14;
    z *= 0.94;
    if (y < 0) {
      const low = Math.min(1, -y / 0.12);
      x *= 1 - low * 0.22;
      z *= 1 - low * 0.1;
    }
    pos.setXYZ(i, x, y + 0.114, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Curved front face patch matching the exact smooth head curvature (+0.003 proud)
 * with clean planar front UVs [0..1] for mapping /about/author.png crisply.
 */
export function createAuthorFaceCapGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(
    0.1045,
    28,
    20,
    Math.PI * 0.14,
    Math.PI * 0.72,
    Math.PI * 0.16,
    Math.PI * 0.68
  );
  // Rotate so patch center faces +Z (SphereGeometry phi = pi/2 faces +Z)
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    // Remap x,y cleanly into planar portrait UVs before scaling to head oval
    const u = THREE.MathUtils.clamp(0.5 + x / 0.175, 0, 1);
    const v = THREE.MathUtils.clamp(0.5 + y / 0.185, 0, 1);
    uv.setXY(i, u, v);

    x *= 0.88;
    y *= 1.14;
    z *= 0.94;
    if (y < 0) {
      const low = Math.min(1, -y / 0.12);
      x *= 1 - low * 0.22;
      z *= 1 - low * 0.1;
    }
    pos.setXYZ(i, x, y + 0.114, z);
  }
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/** Cute miniature curved leaf sprout on top of bare head echoing /about/author.png */
export function createSproutStemGeometry(): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.215, 0),
    new THREE.Vector3(0.004, 0.255, 0.003),
    new THREE.Vector3(0.012, 0.292, 0.004),
  ]);
  return new THREE.TubeGeometry(curve, 12, 0.0055, 8, false);
}

export function createSproutLeafGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(0.036, 0.032, 0.088, 0.016);
  shape.quadraticCurveTo(0.044, -0.022, 0, 0);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.004,
    bevelEnabled: true,
    bevelSize: 0.002,
    bevelThickness: 0.002,
    bevelSegments: 2,
    curveSegments: 16,
  });
  geo.translate(0.008, 0.285, 0);
  geo.computeVertexNormals();
  return geo;
}

/** Smooth minimalist foot/boot anchored at ankle y = 0 */
export function createSmoothFootGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.048, 22, 16);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    x *= 0.72;
    y *= 0.52;
    z *= 1.9;
    if (z > 0) {
      x *= Math.max(0.48, 1 - (z / 0.1) * 0.35);
      y *= Math.max(0.62, 1 - (z / 0.1) * 0.2);
    }
    if (y < -0.008) y = -0.008;
    pos.setXYZ(i, x, y + 0.008, z + 0.032);
  }
  geo.computeVertexNormals();
  return geo;
}

/* ============================================================================
 * 6 SMOOTH CONTOURED AERODYNAMIC ARMOR SHELLS (ZERO HARSH WIREFRAME BOXES)
 * ========================================================================== */

/** 01 · Smooth contoured tapered Greave shin shell */
export function createGreavePlateGeometry(): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0005, -0.39),
    new THREE.Vector2(0.042, -0.37),
    new THREE.Vector2(0.046, -0.25),
    new THREE.Vector2(0.056, -0.1),
    new THREE.Vector2(0.059, -0.03),
    new THREE.Vector2(0.048, 0.015),
    new THREE.Vector2(0.0005, 0.025),
  ];
  const geo = new THREE.LatheGeometry(pts, 28);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    // Sleek sculpted forward shin spine & raised rounded knee cop
    if (z > 0) {
      const center = Math.max(0, 1 - Math.abs(x) / 0.055);
      z += center * 0.018;
      if (y > -0.07) {
        y += center * 0.028;
      }
    }
    pos.setXYZ(i, x * 0.96, y - 0.02, z * 1.04);
  }
  geo.computeVertexNormals();
  return geo;
}

/** 01 · Sleek rounded armored boot shell */
export function createSabatonShellGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.056, 24, 16);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    x *= 0.78;
    y *= 0.56;
    z *= 1.95;
    if (z > 0) {
      x *= Math.max(0.45, 1 - (z / 0.12) * 0.35);
    }
    if (y < -0.012) y = -0.012;
    pos.setXYZ(i, x, y - 0.422, z + 0.036);
  }
  geo.computeVertexNormals();
  return geo;
}

/** 02 · Smooth contoured waist harness belt */
export function createCoreBeltGeometry(): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0005, -0.042),
    new THREE.Vector2(0.118, -0.038),
    new THREE.Vector2(0.126, 0.0),
    new THREE.Vector2(0.116, 0.048),
    new THREE.Vector2(0.0005, 0.054),
  ];
  const geo = new THREE.LatheGeometry(pts, 32);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    z *= 0.78;
    if (z > 0.04 && Math.abs(x) < 0.055) {
      z += (1 - Math.abs(x) / 0.055) * 0.015;
      y -= (1 - Math.abs(x) / 0.055) * 0.01;
    }
    pos.setXYZ(i, x * 1.08, y + 0.01, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/** 02 · Smooth curved lateral hip stabilizer fin */
export function createHipShieldGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.078, 22, 16);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    x *= 0.24;
    y *= 1.45;
    z *= 0.75;
    if (y < 0) {
      z *= Math.max(0.35, 1 + (y / 0.12) * 0.55);
    }
    pos.setXYZ(i, x, y - 0.08, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/** 03 · Smooth aerodynamic contoured Chestplate cuirass */
export function createChestplateGeometry(): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0005, 0.02),
    new THREE.Vector2(0.108, 0.035),
    new THREE.Vector2(0.145, 0.14),
    new THREE.Vector2(0.168, 0.235),
    new THREE.Vector2(0.148, 0.285),
    new THREE.Vector2(0.072, 0.305),
    new THREE.Vector2(0.0005, 0.31),
  ];
  const geo = new THREE.LatheGeometry(pts, 36);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const t = THREE.MathUtils.clamp((y - 0.02) / 0.29, 0, 1);
    z *= 0.74;
    if (z > 0) {
      // Smooth proud pectoral crest & soft neckline dip
      const center = Math.max(0, 1 - Math.abs(x) / 0.15);
      z += Math.sin(t * Math.PI) * center * 0.032;
      if (t > 0.8 && Math.abs(x) < 0.065) {
        y -= (1 - Math.abs(x) / 0.065) * 0.022;
      }
    } else {
      // Sleek high collar curve behind nape
      if (t > 0.78 && Math.abs(x) < 0.09) {
        y += (t - 0.78) * 0.12;
      }
    }
    pos.setXYZ(i, x * 1.12, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/** 03 · Sleek curved dorsal aero spine cowling */
export function createDorsalSpineRailGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.055, 22, 16);
  geo.scale(0.55, 1.95, 0.48);
  geo.translate(0, 0.175, -0.095);
  return geo;
}

/** 04 · Smooth contoured tapered forearm gauntlet sleeve */
export function createGauntletGeometry(): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0005, -0.235),
    new THREE.Vector2(0.036, -0.225),
    new THREE.Vector2(0.044, -0.12),
    new THREE.Vector2(0.048, -0.035),
    new THREE.Vector2(0.04, 0.01),
    new THREE.Vector2(0.0005, 0.02),
  ];
  const geo = new THREE.LatheGeometry(pts, 26);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);
    if (z > 0) {
      z += Math.max(0, 1 - Math.abs(x) / 0.045) * 0.012;
    }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/** 05 · Sleek sculpted aerodynamic shoulder pauldron cap */
export function createPauldronGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.105, 26, 18);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    x *= 1.24;
    z *= 0.82;
    if (y < -0.01) {
      y = -0.01 + (y + 0.01) * 0.42;
    } else {
      const out = THREE.MathUtils.clamp((x + 0.04) / 0.18, 0, 1);
      y = y * 0.68 + out * 0.024;
      z *= THREE.MathUtils.lerp(1.0, 0.72, out);
    }
    pos.setXYZ(i, x + 0.042, y + 0.012, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/** 06 · Smooth full-enclosure 360° aerodynamic minimalist helmet shell (Daft-Punk / racing contour) */
export function createHelmetShellGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.124, 36, 26);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    x *= 0.92;
    y *= 1.14;
    z *= 1.06;
    // Continuous, seam-free aero occiput taper toward rear (-Z)
    const rear = THREE.MathUtils.clamp(-z / 0.12, 0, 1);
    const up = THREE.MathUtils.clamp((y + 0.03) / 0.15, 0, 1);
    const aeroRear = rear * rear * up;
    z -= aeroRear * 0.036;
    x *= 1 - aeroRear * 0.1;

    // Continuous smooth tapered chin guard (+Z lower)
    const low = THREE.MathUtils.clamp(-y / 0.14, 0, 1);
    const front = THREE.MathUtils.clamp(z / 0.12, 0, 1);
    x *= 1 - low * 0.24;
    z += low * front * 0.018;

    pos.setXYZ(i, x, y + 0.116, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/** 06 · Smooth curved jet-black recessed visor band */
export function createVisorBandGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(
    0.127,
    32,
    14,
    Math.PI * 0.16,
    Math.PI * 0.68,
    Math.PI * 0.37,
    Math.PI * 0.22
  );
  geo.scale(0.92, 1.14, 1.06);
  geo.translate(0, 0.116, 0.002);
  geo.computeVertexNormals();
  return geo;
}

/** 06 · Sleek continuous pure-white visor light bar */
export function createVisorSlitGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(
    0.129,
    32,
    8,
    Math.PI * 0.22,
    Math.PI * 0.56,
    Math.PI * 0.455,
    Math.PI * 0.05
  );
  geo.scale(0.92, 1.14, 1.06);
  geo.translate(0, 0.116, 0.003);
  return geo;
}

/* ============================================================================
 * STAGE DATUM, SPOTLIGHT INTRO, ANIME IMPACTS & FLIGHT SLIPSTREAMS
 * ========================================================================== */

export function createCompassTicksGeometry(radius = 1.44, count = 24): THREE.BufferGeometry {
  const pts: number[] = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const inner = i % 6 === 0 ? radius - 0.1 : radius - 0.045;
    pts.push(Math.cos(a) * inner, 0.003, Math.sin(a) * inner);
    pts.push(Math.cos(a) * radius, 0.003, Math.sin(a) * radius);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  return geo;
}

export function createGuideLineGeometry(): THREE.BufferGeometry {
  const positions = new Float32Array(6);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  return geo;
}

export function updateGuideLineGeometry(
  geo: THREE.BufferGeometry,
  from: THREE.Vector3,
  to: THREE.Vector3
) {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  pos.setXYZ(0, from.x, from.y, from.z);
  pos.setXYZ(1, to.x, to.y, to.z);
  pos.needsUpdate = true;
}

export function createSpotlightConeGeometry(): THREE.BufferGeometry {
  const height = 6.6;
  const geo = new THREE.CylinderGeometry(0.06, 1.32, height, 48, 1, true);
  geo.translate(0, height / 2, 0);
  return geo;
}

export function createSpotlightPoolGeometry(): THREE.BufferGeometry {
  return new THREE.PlaneGeometry(2.68, 2.68);
}

export function createImpactSparksGeometry(count = 8): THREE.BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + (i % 2 === 0 ? 0.14 : -0.14);
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const nx = -sin;
    const ny = cos;

    const rInner = 0.08;
    const rMid = i % 2 === 0 ? 0.24 : 0.19;
    const rTip = i % 2 === 0 ? 0.42 : 0.31;
    const hw = i % 2 === 0 ? 0.016 : 0.011;

    const baseIdx = i * 4;
    positions.push(cos * rInner, sin * rInner, 0);
    positions.push(cos * rMid + nx * hw, sin * rMid + ny * hw, 0);
    positions.push(cos * rTip, sin * rTip, 0);
    positions.push(cos * rMid - nx * hw, sin * rMid - ny * hw, 0);

    indices.push(baseIdx, baseIdx + 1, baseIdx + 2, baseIdx, baseIdx + 2, baseIdx + 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  return geo;
}

export function createCrossGlintGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const rLong = 0.24;
  const rCore = 0.018;
  shape.moveTo(0, rLong);
  shape.lineTo(rCore, rCore);
  shape.lineTo(rLong, 0);
  shape.lineTo(rCore, -rCore);
  shape.lineTo(0, -rLong);
  shape.lineTo(-rCore, -rCore);
  shape.lineTo(-rLong, 0);
  shape.lineTo(-rCore, rCore);
  shape.closePath();
  return new THREE.ShapeGeometry(shape);
}

export function createSlipstreamStreaksGeometry(): THREE.BufferGeometry {
  const specs: Array<[x: number, y: number, zStart: number, len: number, hw: number]> = [
    [-0.22, 0.22, -0.35, 1.9, 0.008],
    [0.22, 0.22, -0.38, 1.75, 0.008],
    [-0.14, 0.02, -0.55, 2.35, 0.011],
    [0.14, -0.02, -0.62, 2.1, 0.01],
    [-0.26, -0.14, -0.48, 1.55, 0.007],
    [0.26, -0.1, -0.5, 1.65, 0.007],
  ];
  const positions: number[] = [];
  const indices: number[] = [];
  specs.forEach(([x, y, zStart, len, hw], i) => {
    const base = i * 3;
    positions.push(x, y + hw, zStart);
    positions.push(x, y - hw, zStart);
    positions.push(x, y, zStart - len);
    indices.push(base, base + 1, base + 2);
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  return geo;
}
