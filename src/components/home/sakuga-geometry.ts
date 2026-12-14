import * as THREE from "three";

/**
 * Safely merges an array of BufferGeometries (position + normal) into one draw call.
 * Converts indexed geometries to non-indexed so triangle winding & normals stay exact.
 */
function mergeGeometries(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const nonIndexed = parts.map((raw) => {
    const g = raw.index ? raw.toNonIndexed() : raw.clone();
    if (!g.attributes.normal) g.computeVertexNormals();
    return g;
  });

  let totalVerts = 0;
  for (const g of nonIndexed) {
    totalVerts += g.attributes.position.count;
  }

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);

  let offset = 0;
  for (const g of nonIndexed) {
    const pos = g.attributes.position;
    const norm = g.attributes.normal;
    for (let i = 0; i < pos.count; i++) {
      const idx = (offset + i) * 3;
      positions[idx] = pos.getX(i);
      positions[idx + 1] = pos.getY(i);
      positions[idx + 2] = pos.getZ(i);
      normals[idx] = norm.getX(i);
      normals[idx + 1] = norm.getY(i);
      normals[idx + 2] = norm.getZ(i);
    }
    offset += pos.count;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  merged.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  return merged;
}

/** Merges BufferGeometries preserving position, normal, and UV attributes (for tapered plume shaders). */
function mergeGeometriesWithUv(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const nonIndexed = parts.map((raw) => {
    const g = raw.index ? raw.toNonIndexed() : raw.clone();
    if (!g.attributes.normal) g.computeVertexNormals();
    return g;
  });

  let totalVerts = 0;
  for (const g of nonIndexed) {
    totalVerts += g.attributes.position.count;
  }

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);

  let offset = 0;
  for (const g of nonIndexed) {
    const pos = g.attributes.position;
    const norm = g.attributes.normal;
    const uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const idx3 = (offset + i) * 3;
      const idx2 = (offset + i) * 2;
      positions[idx3] = pos.getX(i);
      positions[idx3 + 1] = pos.getY(i);
      positions[idx3 + 2] = pos.getZ(i);
      normals[idx3] = norm.getX(i);
      normals[idx3 + 1] = norm.getY(i);
      normals[idx3 + 2] = norm.getZ(i);
      if (uv) {
        uvs[idx2] = uv.getX(i);
        uvs[idx2 + 1] = uv.getY(i);
      }
    }
    offset += pos.count;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  merged.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  merged.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  return merged;
}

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

/** Helper: crisp beveled rectangular LEGO brick centered at (0, 0, 0). */
function createBeveledBrick(
  w: number,
  h: number,
  d: number,
  bevel = 0.011
): THREE.BufferGeometry {
  const hw = Math.max(0.005, w / 2 - bevel);
  const hh = Math.max(0.005, h / 2 - bevel);
  const depth = Math.max(0.005, d - bevel * 2);

  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hh);
  shape.lineTo(hw, -hh);
  shape.lineTo(hw, hh);
  shape.lineTo(-hw, hh);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
  });
  geo.translate(0, 0, -depth / 2);
  geo.computeVertexNormals();
  return geo;
}

/** Helper: iconic molded cylindrical LEGO stud sitting on y = 0 rising to y = height. */
function createLegoStud(radius = 0.042, height = 0.026, segments = 18): THREE.BufferGeometry {
  const b = Math.min(0.005, radius * 0.14);
  const pts = [
    new THREE.Vector2(0.0005, 0),
    new THREE.Vector2(radius, 0),
    new THREE.Vector2(radius, height - b),
    new THREE.Vector2(radius - b, height),
    new THREE.Vector2(0.0005, height),
  ];
  const geo = new THREE.LatheGeometry(pts, segments);
  geo.computeVertexNormals();
  return geo;
}

/* ============================================================================
 * AUTHENTIC LEGO MINIFIGURE ANATOMY (HEIGHT ~1.66 UNITS, FEET AT WORLD Y = 0)
 * ========================================================================== */

/** Classic LEGO hip waist bar + center divider T-piece (origin at hip hinge y = 0). */
export function createMinifigHipsGeometry(): THREE.BufferGeometry {
  const waistBar = createBeveledBrick(0.38, 0.095, 0.19, 0.012);
  waistBar.translate(0, 0.088, 0);

  const centerT = createBeveledBrick(0.036, 0.19, 0.165, 0.006);
  centerT.translate(0, -0.045, 0.002);

  return mergeGeometries([waistBar, centerT]);
}

/**
 * Iconic LEGO trapezoidal beveled minifigure torso.
 * Origin at bottom waist seam (y = 0) rising to shoulder top (y = 0.455).
 */
export function createMinifigTorsoGeometry(): THREE.BufferGeometry {
  const bevel = 0.014;
  const botW = 0.184;
  const topW = 0.136;
  const h = 0.43;

  const shape = new THREE.Shape();
  shape.moveTo(-botW, 0);
  shape.lineTo(botW, 0);
  shape.lineTo(topW, h);
  shape.lineTo(-topW, h);
  shape.closePath();

  const torso = new THREE.ExtrudeGeometry(shape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
  });
  torso.translate(0, bevel, -0.08);
  torso.computeVertexNormals();

  return torso;
}

/** Short cylindrical LEGO minifigure neck peg rising from torso top (y = 0 -> 0.085). */
export function createMinifigNeckGeometry(): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(0.072, 0.078, 0.09, 20);
  geo.translate(0, 0.045, 0);
  return geo;
}

/**
 * Iconic cylindrical LEGO minifigure head with rounded chamfers and hollow top stud.
 * Origin at bottom neck collar (y = 0) rising to top of stud (y = 0.365).
 */
export function createMinifigHeadGeometry(): THREE.BufferGeometry {
  const r = 0.165;
  const studR = 0.084;
  // Bottom-to-top profile for outward normals
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0005, 0.0),
    new THREE.Vector2(0.095, 0.0),
    new THREE.Vector2(0.138, 0.012),
    new THREE.Vector2(r - 0.012, 0.036),
    new THREE.Vector2(r, 0.068),
    new THREE.Vector2(r, 0.232),
    new THREE.Vector2(r - 0.012, 0.264),
    new THREE.Vector2(0.134, 0.288),
    new THREE.Vector2(studR + 0.006, 0.296),
    // Iconic top LEGO head stud with beveled lip and subtle recessed center
    new THREE.Vector2(studR, 0.298),
    new THREE.Vector2(studR, 0.354),
    new THREE.Vector2(studR - 0.009, 0.365),
    new THREE.Vector2(studR - 0.024, 0.365),
    new THREE.Vector2(studR - 0.028, 0.344),
    new THREE.Vector2(0.0005, 0.344),
  ];
  const geo = new THREE.LatheGeometry(pts, 36);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Cylindrical front face arc for pad-printing /about/author.png cleanly onto the minifig head.
 * CylinderGeometry theta = 0 points along +Z so [-0.74, +0.74] centers dead-front.
 */
export function createMinifigFaceArcGeometry(): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(0.168, 0.168, 0.215, 28, 1, true, -0.76, 1.52);
  geo.translate(0, 0.152, 0);
  return geo;
}

/** LEGO botanical sprout stem peg plugged directly into the hollow top head stud. */
export function createLegoSproutStemGeometry(): THREE.BufferGeometry {
  const peg = new THREE.CylinderGeometry(0.026, 0.026, 0.045, 12);
  peg.translate(0, 0.37, 0);

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.382, 0),
    new THREE.Vector3(0.008, 0.425, 0.004),
    new THREE.Vector3(0.036, 0.456, 0.01),
  ]);
  const stem = new THREE.TubeGeometry(curve, 10, 0.012, 10, false);

  return mergeGeometries([peg, stem]);
}

/** Molded plastic LEGO leaf piece angled off the sprout stem. */
export function createLegoSproutLeafGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(0.045, 0.044, 0.115, 0.022);
  shape.quadraticCurveTo(0.055, -0.024, 0, 0);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.012,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.005,
    bevelThickness: 0.005,
  });
  geo.rotateZ(0.2);
  geo.rotateY(-0.2);
  geo.translate(0.034, 0.452, 0.006);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Classic LEGO minifigure upper arm segment (shoulder socket at y = 0 extending down to y = -0.21).
 */
export function createMinifigUpperArmGeometry(): THREE.BufferGeometry {
  const shoulderBall = new THREE.SphereGeometry(0.06, 18, 14);
  const shaft = new THREE.CylinderGeometry(0.052, 0.048, 0.215, 18);
  shaft.translate(0, -0.105, 0);
  const elbowCap = new THREE.SphereGeometry(0.048, 16, 12);
  elbowCap.translate(0, -0.21, 0);
  return mergeGeometries([shoulderBall, shaft, elbowCap]);
}

/**
 * Classic LEGO minifigure forearm sleeve (elbow at y = 0 extending down to wrist cuff y = -0.18).
 */
export function createMinifigForearmGeometry(): THREE.BufferGeometry {
  const shaft = new THREE.CylinderGeometry(0.048, 0.044, 0.175, 18);
  shaft.translate(0, -0.088, 0);
  const cuff = new THREE.CylinderGeometry(0.047, 0.045, 0.026, 18);
  cuff.translate(0, -0.172, 0);
  return mergeGeometries([shaft, cuff]);
}

/**
 * Unmistakable LEGO minifigure C-clamp claw hand + wrist peg.
 * Origin at wrist cuff (y = 0), claw opens downward/forward for iconic LEGO silhouette.
 */
export function createMinifigHandGeometry(): THREE.BufferGeometry {
  const peg = new THREE.CylinderGeometry(0.026, 0.026, 0.045, 14);
  peg.translate(0, -0.02, 0);

  // Build C-claw profile in XY plane (open downward-forward)
  const outerR = 0.056;
  const innerR = 0.031;
  const startAngle = -Math.PI * 0.22; // gap at bottom
  const endAngle = Math.PI * 1.22;
  const steps = 18;

  const shape = new THREE.Shape();
  for (let i = 0; i <= steps; i++) {
    const a = THREE.MathUtils.lerp(startAngle, endAngle, i / steps);
    const x = Math.cos(a) * outerR;
    const y = Math.sin(a) * outerR;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  for (let i = steps; i >= 0; i--) {
    const a = THREE.MathUtils.lerp(startAngle, endAngle, i / steps);
    const x = Math.cos(a) * innerR;
    const y = Math.sin(a) * innerR;
    shape.lineTo(x, y);
  }
  shape.closePath();

  const claw = new THREE.ExtrudeGeometry(shape, {
    depth: 0.046,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.005,
    bevelThickness: 0.005,
  });
  claw.translate(0, 0, -0.023);
  // Orient claw so the iconic C-silhouette reads clearly from front & side
  claw.rotateY(Math.PI * 0.42);
  claw.rotateX(Math.PI * 0.12);
  claw.translate(0, -0.088, 0.012);
  claw.computeVertexNormals();

  return mergeGeometries([peg, claw]);
}

/**
 * Iconic blocky hinged LEGO minifigure leg (authentic chunky 1:1 minifigure proportion).
 * Origin at hip hinge axis (y = 0); flat foot rests flush at y = -0.50!
 */
export function createMinifigLegGeometry(): THREE.BufferGeometry {
  // Rounded hip hinge drum at y = 0
  const hipDrum = new THREE.CylinderGeometry(0.086, 0.086, 0.168, 20);
  hipDrum.rotateZ(Math.PI / 2);

  // Main blocky leg column (y = 0 -> -0.40)
  const column = createBeveledBrick(0.168, 0.4, 0.172, 0.011);
  column.translate(0, -0.2, 0);

  // Classic LEGO protruding foot block (y = -0.38 -> -0.50, extending forward to +Z)
  const foot = createBeveledBrick(0.17, 0.125, 0.232, 0.01);
  foot.translate(0, -0.438, 0.032);

  return mergeGeometries([hipDrum, column, foot]);
}

/* ============================================================================
 * 6 BRICK-BUILT LEGO ARMOR MODULES (BEVELED BRICKS + REAL MOLDED STUDS)
 * ========================================================================== */

/** 01 · Brick-built LEGO shin greaves with 2 molded studs + knee slope + armored toe bumper */
export function createLegoGreaveGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];

  // Front armored shin plate clipping onto the blocky LEGO leg
  const frontPlate = createBeveledBrick(0.186, 0.265, 0.056, 0.009);
  frontPlate.translate(0, -0.265, 0.096);
  parts.push(frontPlate);

  // Side wrap plates
  const sideL = createBeveledBrick(0.032, 0.22, 0.16, 0.007);
  sideL.translate(-0.09, -0.265, 0.015);
  parts.push(sideL);

  const sideR = createBeveledBrick(0.032, 0.22, 0.16, 0.007);
  sideR.translate(0.09, -0.265, 0.015);
  parts.push(sideR);

  // Raised beveled knee-guard brick
  const kneeBrick = createBeveledBrick(0.168, 0.095, 0.068, 0.009);
  kneeBrick.rotateX(-0.18);
  kneeBrick.translate(0, -0.14, 0.108);
  parts.push(kneeBrick);

  // 2 iconic molded LEGO studs on the front shin
  for (const sy of [-0.23, -0.335]) {
    const stud = createLegoStud(0.032, 0.022, 16);
    stud.rotateX(Math.PI / 2);
    stud.translate(0, sy, 0.121);
    parts.push(stud);
  }

  // Armored LEGO boot bumper wrapping the foot
  const bootBumper = createBeveledBrick(0.19, 0.132, 0.256, 0.01);
  bootBumper.translate(0, -0.436, 0.04);
  parts.push(bootBumper);

  return mergeGeometries(parts);
}

/** 02 · LEGO utility belt brick with 3 raised 1x1 pouch/buckle tiles */
export function createLegoBeltGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];

  const beltMain = createBeveledBrick(0.425, 0.105, 0.228, 0.011);
  beltMain.translate(0, 0.092, 0);
  parts.push(beltMain);

  // Center buckle tile + two flanking 1x1 utility tiles
  for (const bx of [-0.115, 0, 0.115]) {
    const tile = createBeveledBrick(0.082, 0.078, 0.036, 0.007);
    tile.translate(bx, 0.092, 0.122);
    parts.push(tile);
  }

  // Rear belt plate
  const backTile = createBeveledBrick(0.24, 0.078, 0.032, 0.007);
  backTile.translate(0, 0.092, -0.12);
  parts.push(backTile);

  return mergeGeometries(parts);
}

/** 02 · Studded side hip armor brick */
export function createLegoHipPlateGeometry(): THREE.BufferGeometry {
  const plate = createBeveledBrick(0.044, 0.155, 0.165, 0.008);
  const stud = createLegoStud(0.034, 0.02, 16);
  stud.rotateZ(Math.PI / 2);
  stud.translate(0.02, 0, 0);
  return mergeGeometries([plate, stud]);
}

/** 03 · Studded LEGO chestplate armor (front beveled breastplate + central tile + studs) */
export function createLegoChestplateGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];

  // Main chest armor shell wrapping front & sides of trapezoidal torso
  const frontShell = createBeveledBrick(0.365, 0.34, 0.088, 0.012);
  frontShell.translate(0, 0.255, 0.088);
  parts.push(frontShell);

  // Raised center 2x2 chest emblem plate
  const centerPlate = createBeveledBrick(0.19, 0.155, 0.042, 0.008);
  centerPlate.translate(0, 0.285, 0.138);
  parts.push(centerPlate);

  // 2 molded LEGO studs on the chest emblem
  for (const sx of [-0.048, 0.048]) {
    const stud = createLegoStud(0.03, 0.02, 16);
    stud.rotateX(Math.PI / 2);
    stud.translate(sx, 0.285, 0.156);
    parts.push(stud);
  }

  // Lower abdominal ribbed armor brick
  const abBrick = createBeveledBrick(0.25, 0.085, 0.042, 0.008);
  abBrick.translate(0, 0.135, 0.124);
  parts.push(abBrick);

  // Collar yoke bricks across shoulders
  for (const cx of [-0.115, 0.115]) {
    const yoke = createBeveledBrick(0.088, 0.05, 0.23, 0.009);
    yoke.translate(cx, 0.455, 0);
    parts.push(yoke);
  }

  return mergeGeometries(parts);
}

/**
 * 03 · Brick-built LEGO Jetpack (primary white thruster tanks & center housing).
 * Mounts onto the back of the chestplate at z < -0.09!
 */
export function createLegoJetpackWhiteGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];

  // Twin vertical cylindrical LEGO jetpack thruster tanks
  for (const tx of [-0.095, 0.095]) {
    const tank = new THREE.CylinderGeometry(0.064, 0.064, 0.31, 20);
    tank.translate(tx, 0.265, -0.175);
    parts.push(tank);

    // Classic LEGO 1x1 rounded dome cap on top of each tank
    const cap = new THREE.SphereGeometry(0.064, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2);
    cap.translate(tx, 0.42, -0.175);
    parts.push(cap);

    // Top stud on each tank
    const topStud = createLegoStud(0.032, 0.022, 16);
    topStud.translate(tx, 0.476, -0.175);
    parts.push(topStud);
  }

  // Center studded pack housing joining both tanks
  const housing = createBeveledBrick(0.15, 0.24, 0.11, 0.01);
  housing.translate(0, 0.275, -0.165);
  parts.push(housing);

  // 2 rear studs on the jetpack housing
  for (const sy of [0.32, 0.22]) {
    const rearStud = createLegoStud(0.032, 0.022, 16);
    rearStud.rotateX(-Math.PI / 2);
    rearStud.translate(0, sy, -0.218);
    parts.push(rearStud);
  }

  return mergeGeometries(parts);
}

/**
 * 03 · Brick-built LEGO Jetpack dark charcoal mounting bracket, side fins & cone thruster nozzles!
 */
export function createLegoJetpackDarkGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];

  // Back harness plate clamping jetpack to torso
  const backPlate = createBeveledBrick(0.32, 0.31, 0.055, 0.009);
  backPlate.translate(0, 0.26, -0.11);
  parts.push(backPlate);

  // Twin LEGO 1x1 cone thruster nozzles at the bottom of the tanks
  for (const tx of [-0.095, 0.095]) {
    const collar = new THREE.CylinderGeometry(0.056, 0.056, 0.034, 18);
    collar.translate(tx, 0.095, -0.175);
    parts.push(collar);

    const nozzle = new THREE.CylinderGeometry(0.044, 0.068, 0.088, 18);
    nozzle.translate(tx, 0.038, -0.175);
    parts.push(nozzle);
  }

  // Swept LEGO mini stabilizer wings on outer jetpack tanks
  for (const side of [-1, 1]) {
    const wing = createBeveledBrick(0.095, 0.145, 0.026, 0.006);
    wing.rotateZ(side * -0.28);
    wing.translate(side * 0.178, 0.26, -0.175);
    parts.push(wing);
  }

  return mergeGeometries(parts);
}

/** 04 · Brick-built LEGO wrist gauntlet bracer with 2 side studs */
export function createLegoGauntletGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];

  const bracer = createBeveledBrick(0.125, 0.165, 0.125, 0.01);
  bracer.translate(0, -0.095, 0);
  parts.push(bracer);

  // Outer micro-studs
  for (const sy of [-0.06, -0.13]) {
    const stud = createLegoStud(0.024, 0.018, 14);
    stud.rotateZ(-Math.PI / 2);
    stud.translate(0.06, sy, 0);
    parts.push(stud);
  }

  return mergeGeometries(parts);
}

/** 05 · Studded LEGO angled shoulder pauldron brick (right side; mirrored for left) */
export function createLegoPauldronGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];

  const mainCap = createBeveledBrick(0.175, 0.115, 0.215, 0.012);
  mainCap.rotateZ(-0.22);
  mainCap.translate(0.048, 0.028, 0);
  parts.push(mainCap);

  // Molded LEGO stud sitting proudly atop the shoulder armor
  const topStud = createLegoStud(0.038, 0.026, 16);
  topStud.rotateZ(-0.22);
  topStud.translate(0.054, 0.082, 0);
  parts.push(topStud);

  return mergeGeometries(parts);
}

/**
 * 06 · Full-enclosure 360° LEGO Astronaut / Knight Visor Helmet!
 * Seamless thick rounded helmet dome + molded chin bar + iconic LEGO side visor-hinge knobs + top ridge stud.
 */
export function createLegoHelmetShellGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];

  // Thick 360° seamless helmet shell wrapping completely around the cylindrical minifig head
  const dome = new THREE.SphereGeometry(0.214, 36, 26);
  const pos = dome.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Classic chunky LEGO helmet silhouette (slightly boxy-rounded, taller than wide)
    x *= 0.96;
    y *= 1.04;
    z *= 1.03;

    // Continuous smooth occiput & back neck enclosure (zero seam at z = 0)
    const rear = THREE.MathUtils.clamp(-z / 0.19, 0, 1);
    const up = THREE.MathUtils.clamp((y + 0.05) / 0.24, 0, 1);
    z -= rear * rear * up * 0.028;

    // Chunky molded LEGO helmet chin guard & bottom collar rim
    if (y < -0.04) {
      const low = THREE.MathUtils.clamp((-y - 0.04) / 0.18, 0, 1);
      const front = THREE.MathUtils.clamp(z / 0.18, 0, 1);
      z += low * front * 0.035;
      x *= 1 - low * 0.14;
      if (y < -0.165) y = -0.165;
    }

    pos.setXYZ(i, x, y + 0.165, z);
  }
  dome.computeVertexNormals();
  parts.push(dome);

  // Iconic LEGO hinged-visor side ear discs (left & right temples)
  for (const side of [-1, 1]) {
    const earDisc = new THREE.CylinderGeometry(0.054, 0.054, 0.038, 18);
    earDisc.rotateZ(Math.PI / 2);
    earDisc.translate(side * 0.202, 0.162, 0.015);
    parts.push(earDisc);

    const earPin = new THREE.CylinderGeometry(0.024, 0.024, 0.048, 14);
    earPin.rotateZ(Math.PI / 2);
    earPin.translate(side * 0.208, 0.162, 0.015);
    parts.push(earPin);
  }

  // Top crest fin + molded LEGO stud on helmet crown
  const crest = createBeveledBrick(0.068, 0.032, 0.21, 0.008);
  crest.translate(0, 0.376, -0.01);
  parts.push(crest);

  const crownStud = createLegoStud(0.042, 0.024, 16);
  crownStud.translate(0, 0.388, 0.02);
  parts.push(crownStud);

  return mergeGeometries(parts);
}

/** 06 · Curved glossy jet-black LEGO flip-down visor shield */
export function createLegoVisorBandGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(
    0.221,
    32,
    14,
    Math.PI * 0.14,
    Math.PI * 0.72,
    Math.PI * 0.34,
    Math.PI * 0.27
  );
  geo.scale(0.96, 1.04, 1.03);
  geo.translate(0, 0.165, 0.006);
  geo.computeVertexNormals();
  return geo;
}

/** 06 · Crisp glowing pure-white HUD slit across the LEGO visor */
export function createLegoVisorSlitGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(
    0.224,
    32,
    8,
    Math.PI * 0.21,
    Math.PI * 0.58,
    Math.PI * 0.445,
    Math.PI * 0.052
  );
  geo.scale(0.96, 1.04, 1.03);
  geo.translate(0, 0.165, 0.008);
  return geo;
}

/* ============================================================================
 * STUDDED LEGO BASEPLATE, SPOTLIGHT, BRICK IMPACT STUDS & JETPACK EXHAUST
 * ========================================================================== */

/**
 * Circular beveled LEGO round baseplate studded with a grid of real cylindrical LEGO studs!
 * Top surface sits flush at y = 0 so the minifigure's feet lock right onto the plate.
 */
export function createLegoBaseplateGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];

  const disc = new THREE.CylinderGeometry(0.92, 0.94, 0.068, 48);
  disc.translate(0, -0.034, 0);
  parts.push(disc);

  // Concentric LEGO stud grid (pitch = 0.204 matches the minifigure's foot spacing!)
  const pitch = 0.204;
  for (let gx = -4; gx <= 4; gx++) {
    for (let gz = -4; gz <= 4; gz++) {
      const x = (gx + 0.5) * pitch;
      const z = (gz + 0.5) * pitch;
      // Leave the 2 center studs directly under the minifigure's feet clear so boots sit flush
      const dist = Math.hypot(x, z);
      if (dist > 0.78) continue;
      if (Math.abs(x) < 0.21 && z > -0.14 && z < 0.24) continue;
      const stud = createLegoStud(0.058, 0.032, 14);
      stud.translate(x, 0, z);
      parts.push(stud);
    }
  }

  return mergeGeometries(parts);
}

/** Subtle monochrome circular stage datum ring (appears during 360° orbit). */
export function createStageRingGeometry(): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [];
  const segs = 96;
  const r = 1.24;
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
  }
  return new THREE.BufferGeometry().setFromPoints(pts);
}

/** Overhead volumetric spotlight cone. */
export function createSpotlightConeGeometry(): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(0.18, 1.38, 6.2, 48, 1, true);
  geo.translate(0, 3.1, 0);
  return geo;
}

/** Soft glowing circular floor pool under the spotlight baseplate. */
export function createSpotlightPoolGeometry(): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(2.6, 2.6);
  geo.rotateX(-Math.PI / 2);
  return geo;
}

/**
 * Brick-built LEGO Click-Snap Impact Burst!
 * 10 tiny 3D LEGO 1x1 round studs & square tiles exploding radially when an armor brick snaps on.
 */
export function createLegoClickBurstGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const count = 10;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + (i % 2 === 0 ? 0.08 : -0.06);
    const r = i % 2 === 0 ? 0.32 : 0.24;
    const piece =
      i % 2 === 0
        ? createLegoStud(0.028, 0.024, 10)
        : createBeveledBrick(0.044, 0.044, 0.022, 0.004);
    piece.rotateZ(a);
    piece.rotateX(i * 0.55);
    piece.translate(Math.cos(a) * r, Math.sin(a) * r, (i % 3 - 1) * 0.04);
    parts.push(piece);
  }
  return mergeGeometries(parts);
}

/** Crisp 4-point specular glint star on click-snap. */
export function createCrossGlintGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const outer = 0.22;
  const inner = 0.022;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const r = i % 2 === 0 ? outer : inner;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return new THREE.ShapeGeometry(shape);
}

/**
 * Twin smooth tapered jetpack thruster plumes (inner bright core + outer soft aura cones)
 * anchored cleanly inside BOTH jetpack nozzles (y = 0 at nozzle exit -> -Y downward/backward).
 */
export function createJetpackPlumeCoreGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  for (const tx of [-0.095, 0.095]) {
    const cone = new THREE.ConeGeometry(0.042, 0.34, 20, 1, true);
    cone.rotateX(Math.PI);
    cone.translate(tx, -0.17, -0.175);
    parts.push(cone);
  }
  return mergeGeometriesWithUv(parts);
}

export function createJetpackPlumeOuterGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  for (const tx of [-0.095, 0.095]) {
    const cone = new THREE.ConeGeometry(0.068, 0.58, 20, 1, true);
    cone.rotateX(Math.PI);
    cone.translate(tx, -0.29, -0.175);
    parts.push(cone);
  }
  return mergeGeometriesWithUv(parts);
}

/** Single sculpted 3D LEGO 1x1 round exhaust puff stud (shaded with glossy ABS plastic, animated smoothly per-stud). */
export function createSingleExhaustStudGeometry(): THREE.BufferGeometry {
  const stud = createLegoStud(0.036, 0.032, 16);
  stud.rotateX(Math.PI / 2);
  return stud;
}

/** Sleek, subtle tapered monochrome slipstream hairlines flanking the jetpack in flight. */
export function createFlightSlipstreamGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const specs: Array<[number, number, number, number]> = [
    [-0.28, 0.22, -1.05, 1.0],
    [0.28, 0.2, -1.15, 1.05],
    [-0.36, 0.04, -1.3, 1.2],
    [0.36, 0.06, -1.25, 1.15],
  ];
  for (const [x, y, z, len] of specs) {
    // Tapered thin diamond ribbon so ends feather cleanly instead of hard box edges
    const cone = new THREE.ConeGeometry(0.0055, len, 6, 1, false);
    cone.rotateX(-Math.PI / 2);
    cone.translate(x, y, z);
    parts.push(cone);
  }
  return mergeGeometries(parts);
}

/** Dynamic 2-vertex tether line connecting approaching armor brick to its target socket. */
export function createGuideLineGeometry(): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(6), 3));
  return geo;
}

export function updateGuideLineGeometry(
  geo: THREE.BufferGeometry,
  from: THREE.Vector3,
  to: THREE.Vector3
) {
  const attr = geo.attributes.position as THREE.BufferAttribute;
  attr.setXYZ(0, from.x, from.y, from.z);
  attr.setXYZ(1, to.x, to.y, to.z);
  attr.needsUpdate = true;
  geo.computeBoundingSphere();
}
