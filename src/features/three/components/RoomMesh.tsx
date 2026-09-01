"use client";

import { useMemo, useState } from "react";
import { Shape } from "three";
import type { ThreeEvent } from "@react-three/fiber";
import type { CompiledRoom } from "@/features/three/geometry/types";

interface RoomMeshProps {
  room: CompiledRoom;
  elevation: number;
  ceiling: boolean;
  selected: boolean;
  onSelect: (room: CompiledRoom) => void;
}

export function RoomMesh({ room, elevation, ceiling, selected, onSelect }: RoomMeshProps) {
  const [hovered, setHovered] = useState(false);
  const shape = useMemo(() => {
    const [first, ...rest] = room.polygon;
    const next = new Shape();
    next.moveTo(first[0], first[1]);
    rest.forEach(([x, z]) => next.lineTo(x, z));
    next.closePath();
    return next;
  }, [room.polygon]);
  const color = ceiling ? "#e2e8f0" : selected ? "#fbbf24" : hovered ? "#bfdbfe" : "#dbeafe";
  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    onSelect(room);
  };
  return (
    <mesh
      rotation-x={-Math.PI / 2}
      position-y={elevation + (ceiling ? room.ceilingHeight : 0)}
      receiveShadow
      userData={{ entityId: room.id, entityType: room.entityType }}
      onClick={handleClick}
      onPointerOver={(event) => { event.stopPropagation(); setHovered(true); }}
      onPointerOut={() => setHovered(false)}
    >
      <shapeGeometry args={[shape]} />
      <meshStandardMaterial color={color} transparent opacity={ceiling ? 0.36 : 0.78} roughness={0.95} side={2} />
    </mesh>
  );
}
