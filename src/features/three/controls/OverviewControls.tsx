"use client";

import { OrbitControls, type OrbitControlsProps } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import type { Camera } from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { getOverviewCameraConfig } from "@/features/three/geometry/overviewCamera";
import type { SceneBounds } from "@/features/three/geometry/types";

interface OverviewControlsProps {
  bounds: SceneBounds | null;
  fitRevision: number;
}

const fitCamera = (
  bounds: SceneBounds,
  controls: OrbitControlsImpl,
  camera: Camera,
) => {
  const config = getOverviewCameraConfig(bounds);
  camera.position.set(...config.position);
  controls.target.set(...config.target);
  controls.update();
};

export function OverviewControls({
  bounds,
  fitRevision,
}: OverviewControlsProps) {
  const controls = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const limits = bounds ? getOverviewCameraConfig(bounds) : null;
  useEffect(() => {
    if (bounds && controls.current) fitCamera(bounds, controls.current, camera);
  }, [bounds, camera, fitRevision]);
  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      enablePan
      minDistance={limits?.minDistance}
      maxDistance={limits?.maxDistance}
      {...({ maxPolarAngle: Math.PI / 2 - 0.04 } satisfies OrbitControlsProps)}
    />
  );
}
