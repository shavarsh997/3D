"use client";

import { useState } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import type { CompiledBeam, CompiledColumn } from "@/features/three/geometry/types";

function SelectableBox({ id, entityType, position, size, quaternion, selected, color, onSelect }: {
  id: string; entityType: "column" | "beam"; position: [number, number, number]; size: [number, number, number]; quaternion?: [number, number, number, number]; selected: boolean; color: string; onSelect: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const handleClick = (event: ThreeEvent<MouseEvent>) => { event.stopPropagation(); onSelect(); };
  return <mesh castShadow receiveShadow position={position} quaternion={quaternion} userData={{ entityId: id, entityType }} onClick={handleClick} onPointerOver={(event) => { event.stopPropagation(); setHovered(true); }} onPointerOut={() => setHovered(false)}>
    <boxGeometry args={size} />
    <meshStandardMaterial color={selected ? "#f59e0b" : hovered ? "#60a5fa" : color} roughness={0.72} />
  </mesh>;
}

export function ColumnMesh({ column, selected, onSelect }: { column: CompiledColumn; selected: boolean; onSelect: (column: CompiledColumn) => void }) {
  return <SelectableBox id={column.id} entityType="column" position={column.position} size={column.size} selected={selected} color="#64748b" onSelect={() => onSelect(column)} />;
}

export function BeamMesh({ beam, selected, onSelect }: { beam: CompiledBeam; selected: boolean; onSelect: (beam: CompiledBeam) => void }) {
  return <SelectableBox id={beam.id} entityType="beam" position={beam.position} size={beam.size} quaternion={beam.quaternion} selected={selected} color="#475569" onSelect={() => onSelect(beam)} />;
}
