"use client";

import { PointerLockControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { Vector3 } from "three";
import type { SceneBounds } from "@/features/three/geometry/types";

interface WalkControlsProps {
  bounds: SceneBounds | null;
  resetRevision: number;
}

export function WalkControls({ bounds, resetRevision }: WalkControlsProps) {
  const pressed = useRef(new Set<string>());
  const { camera } = useThree();
  useEffect(() => {
    const update = (event: KeyboardEvent, isDown: boolean) => {
      if (["KeyW", "KeyA", "KeyS", "KeyD"].includes(event.code)) {
        event.preventDefault();
        if (isDown) pressed.current.add(event.code);
        else pressed.current.delete(event.code);
      }
    };
    const down = (event: KeyboardEvent) => update(event, true);
    const up = (event: KeyboardEvent) => update(event, false);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);
  useEffect(() => {
    const [centerX, , centerZ] = bounds?.center ?? [0, 0, 0];
    camera.position.set(centerX, 1.65, centerZ + 0.25);
  }, [bounds, camera, resetRevision]);
  useFrame((_, delta) => {
    const direction = new Vector3();
    camera.getWorldDirection(direction);
    direction.y = 0;
    direction.normalize();
    const right = new Vector3().crossVectors(direction, new Vector3(0, 1, 0));
    const speed = 3.6 * delta;
    if (pressed.current.has("KeyW"))
      camera.position.addScaledVector(direction, speed);
    if (pressed.current.has("KeyS"))
      camera.position.addScaledVector(direction, -speed);
    if (pressed.current.has("KeyD"))
      camera.position.addScaledVector(right, speed);
    if (pressed.current.has("KeyA"))
      camera.position.addScaledVector(right, -speed);
  });
  return <PointerLockControls makeDefault />;
}
