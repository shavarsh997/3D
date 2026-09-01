"use client";

import { Canvas } from "@react-three/fiber";
import type { CompiledScene } from "@/features/three/geometry/types";
import { OverviewControls } from "@/features/three/controls/OverviewControls";
import { WalkControls } from "@/features/three/controls/WalkControls";
import { ApartmentScene } from "./ApartmentScene";
import type { SceneVisibility } from "./sceneVisibility";

export type CameraMode = "overview" | "walk";

interface SceneViewportProps {
  scene: CompiledScene;
  mode: CameraMode;
  fitRevision: number;
  debug: boolean;
  visibility: SceneVisibility;
}

export function SceneViewport({
  scene,
  mode,
  fitRevision,
  debug,
  visibility,
}: SceneViewportProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      gl={{ antialias: true }}
      camera={{ fov: 45, near: 0.1, far: 1000 }}
    >
      <ApartmentScene scene={scene} debug={debug} visibility={visibility} />
      {mode === "overview" ? (
        <OverviewControls bounds={scene.bounds} fitRevision={fitRevision} />
      ) : (
        <WalkControls bounds={scene.bounds} resetRevision={fitRevision} />
      )}
    </Canvas>
  );
}
