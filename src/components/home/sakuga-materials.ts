import * as THREE from "three";

export type PlasticShadeColors = {
  lit: string;
  mid: string;
  shadow: string;
  rim: string;
  spec: string;
};

/**
 * Strict Night-mode monochrome injection-molded ABS plastic palette.
 * Glossy alabaster white, classic LEGO light-bluish-grey baseplate, graphite, and piano-black bricks.
 */
export const SAKUGA_PALETTE = {
  bg: "#0a0f12",
  figure: {
    lit: "#f7f8f6",
    mid: "#dfe3e0",
    shadow: "#9ba2a6",
    rim: "#ffffff",
    spec: "#ffffff",
  },
  figureHead: {
    lit: "#fcfcfa",
    mid: "#e6eae7",
    shadow: "#a8b0b3",
    rim: "#ffffff",
    spec: "#ffffff",
  },
  figureDark: {
    lit: "#2c3338",
    mid: "#171c20",
    shadow: "#0b0e10",
    rim: "#cfd6d4",
    spec: "#ffffff",
  },
  sprout: {
    lit: "#f2f4f0",
    mid: "#ccd2cf",
    shadow: "#879094",
    rim: "#ffffff",
    spec: "#ffffff",
  },
  armorPrimary: {
    lit: "#ffffff",
    mid: "#e3e7e5",
    shadow: "#969ea2",
    rim: "#ffffff",
    spec: "#ffffff",
  },
  armorSecondary: {
    lit: "#31393f",
    mid: "#1b2125",
    shadow: "#0b0e11",
    rim: "#dce2e0",
    spec: "#ffffff",
  },
  visorBand: {
    lit: "#111619",
    mid: "#06080a",
    shadow: "#000000",
    rim: "#9aa4a9",
    spec: "#ffffff",
  },
  // Classic LEGO Light Bluish Grey so every molded baseplate stud pops crisply against #0a0f12
  baseplate: {
    lit: "#929ba1",
    mid: "#707980",
    shadow: "#4a5258",
    rim: "#dce1e4",
    spec: "#ffffff",
  },
  visorSlit: "#ffffff",
  guideLine: "#ffffff",
  ringColor: "#ffffff",
  ringOpacity: 0.12,
} as const;

const PLASTIC_VERTEX = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const PLASTIC_FRAGMENT = /* glsl */ `
  uniform vec3 uLitColor;
  uniform vec3 uMidColor;
  uniform vec3 uShadowColor;
  uniform vec3 uRimColor;
  uniform vec3 uSpecColor;
  uniform vec3 uLightDir;
  uniform float uShininess;
  uniform float uSpecStrength;
  uniform float uRimPower;
  uniform float uRimThreshold;
  uniform float uRimStrength;
  uniform float uOpacity;

  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 L = normalize(uLightDir);
    vec3 L2 = normalize(vec3(-0.62, 0.42, -0.45));
    vec3 V = normalize(cameraPosition - vWorldPos);

    // Primary studio key + subtle fill so beveled LEGO edges pop cleanly in 360 orbit
    float ndl = dot(N, L);
    float fill = max(dot(N, L2), 0.0) * 0.22;
    float bounce = max(-N.y, 0.0) * 0.12;

    float bandMid = smoothstep(-0.22, 0.14, ndl + fill);
    float bandLit = smoothstep(0.28, 0.68, ndl);

    vec3 col = mix(uShadowColor, uMidColor, bandMid);
    col = mix(col, uLitColor, bandLit);
    col = mix(col, uMidColor, bounce * 0.35);

    // Signature injection-molded ABS glossy softbox specular highlight
    vec3 H = normalize(L + V);
    float specRaw = pow(max(dot(N, H), 0.0), uShininess);
    float spec = smoothstep(0.18, 0.65, specRaw) * 0.65 + specRaw * 0.35;
    col += uSpecColor * spec * uSpecStrength;

    // Crisp rim reflection along glossy beveled edges
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), uRimPower);
    float rimStep = smoothstep(uRimThreshold - 0.14, uRimThreshold + 0.08, fresnel);
    col = mix(col, uRimColor, rimStep * uRimStrength);

    gl_FragColor = vec4(col, uOpacity);
  }
`;

export function createPlasticMaterial({
  colors,
  lightDir = new THREE.Vector3(0.45, 0.82, 0.56).normalize(),
  shininess = 78,
  specStrength = 0.26,
  rimPower = 3.2,
  rimThreshold = 0.62,
  rimStrength = 0.34,
  opacity = 1,
}: {
  colors: PlasticShadeColors;
  lightDir?: THREE.Vector3;
  shininess?: number;
  specStrength?: number;
  rimPower?: number;
  rimThreshold?: number;
  rimStrength?: number;
  opacity?: number;
}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    toneMapped: false,
    transparent: opacity < 1,
    uniforms: {
      uLitColor: { value: new THREE.Color(colors.lit) },
      uMidColor: { value: new THREE.Color(colors.mid) },
      uShadowColor: { value: new THREE.Color(colors.shadow) },
      uRimColor: { value: new THREE.Color(colors.rim) },
      uSpecColor: { value: new THREE.Color(colors.spec) },
      uLightDir: { value: lightDir.clone().normalize() },
      uShininess: { value: shininess },
      uSpecStrength: { value: specStrength },
      uRimPower: { value: rimPower },
      uRimThreshold: { value: rimThreshold },
      uRimStrength: { value: rimStrength },
      uOpacity: { value: opacity },
    },
    vertexShader: PLASTIC_VERTEX,
    fragmentShader: PLASTIC_FRAGMENT,
  });
}

/**
 * Loads /about/author.png and formats it cleanly as a crisp pad-printed LEGO minifigure
 * face decal mapped onto the front cylindrical surface of the head.
 */
export function loadAuthorFaceTexture(
  onReady: (texture: THREE.CanvasTexture) => void
): () => void {
  let cancelled = false;
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    if (cancelled) return;
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const sx = img.width * 0.255;
    const sy = img.height * 0.32;
    const sw = img.width * 0.49;
    const sh = img.height * 0.53;

    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(size * 0.5, size * 0.5, size * 0.44, size * 0.46, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(img, sx, sy, sw, sh, size * 0.05, size * 0.04, size * 0.9, size * 0.92);
    ctx.restore();

    ctx.globalCompositeOperation = "destination-in";
    const mask = ctx.createRadialGradient(
      size * 0.5,
      size * 0.5,
      size * 0.34,
      size * 0.5,
      size * 0.5,
      size * 0.47
    );
    mask.addColorStop(0, "rgba(0,0,0,1)");
    mask.addColorStop(0.82, "rgba(0,0,0,0.95)");
    mask.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = mask;
    ctx.fillRect(0, 0, size, size);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    onReady(tex);
  };
  img.src = "/about/author.png";
  return () => {
    cancelled = true;
  };
}

export function setLineOpacity(mat: THREE.LineBasicMaterial, opacity: number) {
  mat.opacity = opacity;
}

export function setBasicOpacity(mat: THREE.MeshBasicMaterial, opacity: number) {
  mat.opacity = opacity;
}

export function applyFaceTexture(mat: THREE.MeshBasicMaterial, tex: THREE.Texture) {
  mat.map = tex;
  mat.opacity = 1;
  mat.needsUpdate = true;
}

const SPOT_CONE_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SPOT_CONE_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uBaseAlpha;

  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float facing = pow(clamp(abs(dot(N, V)), 0.0, 1.0), 0.75);
    float vert = mix(0.28, 1.0, smoothstep(0.0, 0.95, vUv.y));
    float a = facing * vert * uBaseAlpha * uOpacity;
    gl_FragColor = vec4(uColor, a);
  }
`;

export function createSpotlightConeMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
    uniforms: {
      uColor: { value: new THREE.Color("#ffffff") },
      uOpacity: { value: 1 },
      uBaseAlpha: { value: 0.24 },
    },
    vertexShader: SPOT_CONE_VERTEX,
    fragmentShader: SPOT_CONE_FRAGMENT,
  });
}

const SPOT_POOL_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SPOT_POOL_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uFillAlpha;

  varying vec2 vUv;

  void main() {
    float r = length(vUv - vec2(0.5)) * 2.0;
    float disc = 1.0 - smoothstep(0.92, 1.0, r);
    float ring = smoothstep(0.88, 0.95, r) * (1.0 - smoothstep(0.97, 1.0, r));
    float a = (disc * uFillAlpha + ring * 0.18) * uOpacity;
    gl_FragColor = vec4(uColor, a);
  }
`;

export function createSpotlightPoolMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      uColor: { value: new THREE.Color("#ffffff") },
      uOpacity: { value: 1 },
      uFillAlpha: { value: 0.62 },
    },
    vertexShader: SPOT_POOL_VERTEX,
    fragmentShader: SPOT_POOL_FRAGMENT,
  });
}

export function setSpotlightOpacity(
  cone: THREE.ShaderMaterial,
  pool: THREE.ShaderMaterial,
  opacity: number
) {
  cone.uniforms.uOpacity.value = opacity;
  pool.uniforms.uOpacity.value = opacity;
}

const PLUME_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const PLUME_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    // ConeGeometry: vUv.y = 0 at nozzle exit (bright), 1 at tail tip (fades smoothly to 0)
    float along = 1.0 - smoothstep(0.1, 1.0, vUv.y);
    float edge = pow(clamp(abs(dot(normalize(vNormal), normalize(vViewDir))), 0.0, 1.0), 0.75);
    float alpha = along * (0.35 + 0.65 * edge) * uOpacity;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

/** Soft tapered monochrome thruster plume shader (bright at nozzle, silky fade at tail). */
export function createThrusterPlumeMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
    uniforms: {
      uColor: { value: new THREE.Color("#ffffff") },
      uOpacity: { value: 0 },
    },
    vertexShader: PLUME_VERTEX,
    fragmentShader: PLUME_FRAGMENT,
  });
}

export function setPlumeOpacity(mat: THREE.ShaderMaterial, opacity: number) {
  mat.uniforms.uOpacity.value = opacity;
}
