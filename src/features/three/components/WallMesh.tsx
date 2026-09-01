"use client";

import { useState } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import type { CompiledWall } from "@/features/three/geometry/types";

interface WallMeshProps {
  wall: CompiledWall;
  selected: boolean;
  onSelect: (wall: CompiledWall) => void;
  showDoors: boolean;
  showWindows: boolean;
  onSelectOpening: (openingId: string) => void;
}

const wallColors: Record<string, string> = {
  EXTERIOR_BEARING: "#94a3b8",
  INTERIOR_BEARING: "#a8a29e",
  MONOLITHIC_WALL: "#78716c",
  PARTITION: "#cbd5e1",
};

export function WallMesh({ wall, selected, onSelect, showDoors, showWindows, onSelectOpening }: WallMeshProps) {
  const [hovered, setHovered] = useState(false);
  const color = selected ? "#f59e0b" : hovered ? "#60a5fa" : (wallColors[wall.kind] ?? "#cbd5e1");
  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    onSelect(wall);
  };

  return (
    <group
      position={wall.position}
      quaternion={wall.quaternion}
      userData={{ entityId: wall.id, entityType: wall.entityType }}
      onClick={handleClick}
      onPointerOver={(event) => {
        event.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {wall.segments.map((segment) => (
        <mesh key={segment.id} castShadow receiveShadow position={[segment.centerX, segment.centerY, 0]}>
          <boxGeometry args={[segment.width, segment.height, wall.thickness]} />
          <meshStandardMaterial color={color} roughness={0.82} metalness={0.02} />
        </mesh>
      ))}
      {wall.openings.map((opening) => (opening.type === "DOOR" ? showDoors : showWindows) && (
        <mesh key={opening.id} position={[opening.centerX, opening.centerY, 0]} userData={{ entityId: opening.id, entityType: opening.entityType }} onClick={(event) => { event.stopPropagation(); onSelectOpening(opening.id); }}>
          <boxGeometry args={[opening.width * 0.9, opening.height * 0.96, Math.max(wall.thickness * 0.55, 0.04)]} />
          <meshStandardMaterial color={opening.type === "DOOR" ? "#7c2d12" : "#7dd3fc"} transparent={opening.type === "WINDOW"} opacity={opening.type === "WINDOW" ? 0.68 : 1} roughness={0.45} />
        </mesh>
      ))}
    </group>
  );
}
