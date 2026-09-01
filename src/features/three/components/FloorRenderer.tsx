"use client";

import type { CompiledFloor } from "@/features/three/geometry/types";
import { WallMesh } from "./WallMesh";
import type { CompiledBeam, CompiledColumn, CompiledRoom, CompiledWall } from "@/features/three/geometry/types";
import { RoomMesh } from "./RoomMesh";
import { BeamMesh, ColumnMesh } from "./StructuralMeshes";
import type { SceneVisibility } from "./sceneVisibility";
import { Html } from "@react-three/drei";

interface FloorRendererProps {
  floor: CompiledFloor;
  selectedWallId: string | null;
  onSelectWall: (wall: CompiledWall) => void;
  onSelectRoom: (room: CompiledRoom) => void;
  onSelectOpening: (openingId: string) => void;
  onSelectColumn: (column: CompiledColumn) => void;
  onSelectBeam: (beam: CompiledBeam) => void;
  selectedEntityId: string | null;
  visibility: SceneVisibility;
}

export function FloorRenderer({
  floor,
  selectedWallId,
  onSelectWall,
  onSelectRoom,
  onSelectOpening,
  onSelectColumn,
  onSelectBeam,
  selectedEntityId,
  visibility,
}: FloorRendererProps) {
  return (
    <group>
      {visibility.floors && floor.rooms.map((room) => <RoomMesh key={room.id} room={room} elevation={floor.elevation} ceiling={false} selected={selectedEntityId === room.id} onSelect={onSelectRoom} />)}
      {visibility.ceilings && floor.rooms.map((room) => <RoomMesh key={`ceiling-${room.id}`} room={room} elevation={floor.elevation} ceiling selected={selectedEntityId === room.id} onSelect={onSelectRoom} />)}
      {visibility.floors && floor.rooms.length === 0 && <mesh rotation-x={-Math.PI / 2} position={floor.planePosition} receiveShadow><planeGeometry args={floor.planeSize} /><meshStandardMaterial color="#f8fafc" roughness={1} /></mesh>}
      {visibility.walls && floor.walls.map((wall) => (
        <WallMesh
          key={wall.id}
          wall={wall}
          selected={selectedWallId === wall.id}
          onSelect={onSelectWall}
          showDoors={visibility.doors}
          showWindows={visibility.windows}
          onSelectOpening={onSelectOpening}
        />
      ))}
      {visibility.columns && floor.columns.map((column) => <ColumnMesh key={column.id} column={column} selected={selectedEntityId === column.id} onSelect={onSelectColumn} />)}
      {visibility.beams && floor.beams.map((beam) => <BeamMesh key={beam.id} beam={beam} selected={selectedEntityId === beam.id} onSelect={onSelectBeam} />)}
      {visibility.labels && floor.rooms.map((room) => {
        const center = room.polygon.reduce<[number, number]>((sum, point) => [sum[0] + point[0] / room.polygon.length, sum[1] + point[1] / room.polygon.length], [0, 0]);
        return <Html key={`label-${room.id}`} position={[center[0], floor.elevation + 0.04, center[1]]} center distanceFactor={11} style={{ pointerEvents: "none", fontSize: "11px", color: "#334155", whiteSpace: "nowrap" }}>{room.name}</Html>;
      })}
    </group>
  );
}
