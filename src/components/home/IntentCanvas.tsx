"use client";

import { Canvas } from "@react-three/fiber";
import { useEffect } from "react";
import * as THREE from "three";
import { IntentScene, sceneClock } from "./IntentScene";

type Props = {
  progress: number;
  pointer: { x: number; y: number };
  reduced: boolean;
};

export default function IntentCanvas({ progress, pointer, reduced }: Props) {
  useEffect(() => {
    sceneClock.progress = progress;
    sceneClock.pointer = pointer;
    sceneClock.reduced = reduced;
  }, [progress, pointer, reduced]);

  return (
    <Canvas
      className="h-full w-full"
      dpr={[1, 2]}
      camera={{ position: [0, 0.02, 5.35], fov: 36, near: 0.1, far: 40 }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 0.92,
      }}
    >
      <IntentScene />
    </Canvas>
  );
}
