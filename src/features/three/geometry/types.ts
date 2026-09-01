import type { OpeningType, VertexId, WallId, WallKind } from "@/domain/scene/types";

export type Vector3Tuple = [number, number, number];
export type QuaternionTuple = [number, number, number, number];

export interface SceneBounds {
  min: Vector3Tuple;
  max: Vector3Tuple;
  center: Vector3Tuple;
  size: Vector3Tuple;
}

export interface CompiledWall {
  id: WallId;
  entityType: "wall";
  floorId: string;
  startVertexId: VertexId;
  endVertexId: VertexId;
  kind: WallKind;
  length: number;
  height: number;
  thickness: number;
  position: Vector3Tuple;
  quaternion: QuaternionTuple;
  segments: CompiledWallSegment[];
  openings: CompiledOpening[];
}

export interface CompiledWallSegment {
  id: string;
  centerX: number;
  centerY: number;
  width: number;
  height: number;
}

export interface CompiledOpening {
  id: string;
  entityType: "opening";
  type: OpeningType;
  wallId: WallId;
  centerX: number;
  centerY: number;
  width: number;
  height: number;
  bottom: number;
}

export interface CompiledRoom {
  id: string;
  entityType: "room";
  name: string;
  floorId: string;
  ceilingHeight: number;
  polygon: [number, number][];
}

export interface CompiledColumn {
  id: string;
  entityType: "column";
  roomId: string;
  position: Vector3Tuple;
  size: Vector3Tuple;
}

export interface CompiledBeam {
  id: string;
  entityType: "beam";
  roomId: string;
  position: Vector3Tuple;
  size: Vector3Tuple;
  quaternion: QuaternionTuple;
}

export interface CompiledFloor {
  id: string;
  name: string;
  elevation: number;
  planeSize: [number, number];
  planePosition: Vector3Tuple;
  walls: CompiledWall[];
  rooms: CompiledRoom[];
  columns: CompiledColumn[];
  beams: CompiledBeam[];
}

export interface CompiledScene {
  project: { id: string; name: string };
  floors: CompiledFloor[];
  bounds: SceneBounds | null;
  wallCount: number;
}
