import * as THREE from "three";

export type SakugaTheme = "dark" | "light";

export type CelShadeColors = {
  lit: string;
  mid: string;
  shadow: string;
  rim: string;
};

export type SakugaPalette = {
  bg: string;
  figure: CelShadeColors;
  figureHead: CelShadeColors;
  sprout: CelShadeColors;
  armorPrimary: CelShadeColors;
  armorSecondary: CelShadeColors;
  visorBand: CelShadeColors;
  visorSlit: string;
  guideLine: string;
  ringColor: string;
  ringOpacity: number;
};

/**
 * Strict black-and-white sculptural palette matched seamlessly to CSS --paper.
 * Matte alabaster / graphite tones with zero color accents.
 */
export function getSakugaPalette(theme: SakugaTheme): SakugaPalette {
  if (theme === "light") {
    return {
      bg: "#eef0ec",
      figure: {
        lit: "#181d20",
        mid: "#14181b",
        shadow: "#101416",
        rim: "#2d3438",
      },
      figureHead: {
        lit: "#fcfcfa",
        mid: "#eaede8",
        shadow: "#cfd4d0",
        rim: "#181d20",
      },
      sprout: {
        lit: "#181d20",
        mid: "#0e1214",
        shadow: "#060809",
        rim: "#485054",
      },
      armorPrimary: {
        lit: "#fcfcfa",
        mid: "#e2e5e1",
        shadow: "#b4bab8",
        rim: "#1c2225",
      },
      armorSecondary: {
        lit: "#22272a",
        mid: "#14181a",
        shadow: "#080a0c",
        rim: "#747c80",
      },
      visorBand: {
        lit: "#0d1012",
        mid: "#07090b",
        shadow: "#020304",
        rim: "#454c50",
      },
      visorSlit: "#ffffff",
      guideLine: "#0c1012",
      ringColor: "#0c1012",
      ringOpacity: 0.14,
    };
  }

  return {
    bg: "#0a0f12",
    figure: {
      lit: "#eaedea",
      mid: "#e0e4e1",
      shadow: "#d3d8d5",
      rim: "#ffffff",
    },
    figureHead: {
      lit: "#f6f7f5",
      mid: "#e3e6e2",
      shadow: "#b8bebc",
      rim: "#ffffff",
    },
    sprout: {
      lit: "#f0f2ee",
      mid: "#c8cecb",
      shadow: "#8a9295",
      rim: "#ffffff",
    },
    armorPrimary: {
      lit: "#f7f8f6",
      mid: "#d6dad7",
      shadow: "#858c90",
      rim: "#ffffff",
    },
    armorSecondary: {
      lit: "#252b2e",
      mid: "#161b1e",
      shadow: "#090c0e",
      rim: "#cdd3d0",
    },
    visorBand: {
      lit: "#090c0e",
      mid: "#040607",
      shadow: "#000000",
      rim: "#687075",
    },
    visorSlit: "#ffffff",
    guideLine: "#ffffff",
    ringColor: "#ffffff",
    ringOpacity: 0.12,
  };
}

const CEL_VERTEX = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const CEL_FRAGMENT = /* glsl */ `
  uniform vec3 uLitColor;
  uniform vec3 uMidColor;
  uniform vec3 uShadowColor;
  uniform vec3 uRimColor;
  uniform vec3 uLightDir;
  uniform float uRimPower;
  uniform float uRimThreshold;
  uniform float uRimStrength;
  uniform float uOpacity;

  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 L = normalize(uLightDir);
    vec3 V = normalize(cameraPosition - vWorldPos);

    float ndl = dot(N, L);
    // Silky matte sculptural shading with crisp editorial contour separation
    float bandMid = smoothstep(-0.18, 0.08, ndl);
    float bandLit = smoothstep(0.32, 0.56, ndl);

    vec3 col = mix(uShadowColor, uMidColor, bandMid);
    col = mix(col, uLitColor, bandLit);

    float fresnel = pow(1.0 - max(dot(N, V), 0.0), uRimPower);
    float rimStep = smoothstep(uRimThreshold - 0.12, uRimThreshold + 0.08, fresnel);
    col = mix(col, uRimColor, rimStep * uRimStrength);

    gl_FragColor = vec4(col, uOpacity);
  }
`;

export function createCelMaterial({
  colors,
  lightDir = new THREE.Vector3(0.48, 0.78, 0.52).normalize(),
  rimPower = 3.2,
  rimThreshold = 0.64,
  rimStrength = 0.36,
  opacity = 1,
}: {
  colors: CelShadeColors;
  lightDir?: THREE.Vector3;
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
      uLightDir: { value: lightDir.clone().normalize() },
      uRimPower: { value: rimPower },
      uRimThreshold: { value: rimThreshold },
      uRimStrength: { value: rimStrength },
      uOpacity: { value: opacity },
    },
    vertexShader: CEL_VERTEX,
    fragmentShader: CEL_FRAGMENT,
  });
}

export function updateCelColors(mat: THREE.ShaderMaterial, colors: CelShadeColors) {
  mat.uniforms.uLitColor.value.set(colors.lit);
  mat.uniforms.uMidColor.value.set(colors.mid);
  mat.uniforms.uShadowColor.value.set(colors.shadow);
  mat.uniforms.uRimColor.value.set(colors.rim);
}

/**
 * Loads /about/author.png, crops cleanly onto the illustrated character face oval,
 * feathers the outer edge to alpha = 0 so it blends seamlessly onto the 3D head.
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

    // Crop face area of /about/author.png (400x400: oval face sits roughly at 104..298 x 130..344)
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

    // Soft radial feather so oval perimeter merges smoothly into matte white head shell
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

export function createSpotlightConeMaterial(theme: SakugaTheme): THREE.ShaderMaterial {
  const isLight = theme === "light";
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
    uniforms: {
      uColor: { value: new THREE.Color(isLight ? "#0c1012" : "#ffffff") },
      uOpacity: { value: 1 },
      uBaseAlpha: { value: isLight ? 0.1 : 0.24 },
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

export function createSpotlightPoolMaterial(theme: SakugaTheme): THREE.ShaderMaterial {
  const isLight = theme === "light";
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      uColor: { value: new THREE.Color(isLight ? "#0c1012" : "#ffffff") },
      uOpacity: { value: 1 },
      uFillAlpha: { value: isLight ? 0.14 : 0.72 },
    },
    vertexShader: SPOT_POOL_VERTEX,
    fragmentShader: SPOT_POOL_FRAGMENT,
  });
}

export function updateSpotlightAppearance(
  cone: THREE.ShaderMaterial,
  pool: THREE.ShaderMaterial,
  theme: SakugaTheme
) {
  const isLight = theme === "light";
  const col = isLight ? "#0c1012" : "#ffffff";
  cone.uniforms.uColor.value.set(col);
  cone.uniforms.uBaseAlpha.value = isLight ? 0.1 : 0.24;
  pool.uniforms.uColor.value.set(col);
  pool.uniforms.uFillAlpha.value = isLight ? 0.14 : 0.72;
}

export function setSpotlightOpacity(
  cone: THREE.ShaderMaterial,
  pool: THREE.ShaderMaterial,
  opacity: number
) {
  cone.uniforms.uOpacity.value = opacity;
  pool.uniforms.uOpacity.value = opacity;
}
