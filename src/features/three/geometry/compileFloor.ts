import { Quaternion, Vector3 } from "three";
import type { FloorScene } from "@/domain/scene/types";
import { planPointToWorld } from "./coordinates";
import { compileWall, createVertexMap } from "./compileWall";
import type { CompiledBeam, CompiledFloor, SceneBounds, Vector3Tuple } from "./types";
import { mmToMeters } from "./units";

const FLOOR_MARGIN_M = 1.5;

export const getFloorPlanBounds = (floor: FloorScene): SceneBounds | null => {
  if (floor.vertices.length === 0) return null;
  const points = floor.vertices.map(planPointToWorld);
  const xs = points.map((point) => point.x);
  const zs = points.map((point) => point.z);
  const elevation = mmToMeters(floor.elevationMm);
  const ceiling = elevation + mmToMeters(floor.ceilingHeightMm);
  const min: Vector3Tuple = [Math.min(...xs), elevation, Math.min(...zs)];
  const max: Vector3Tuple = [Math.max(...xs), ceiling, Math.max(...zs)];
  return {
    min,
    max,
    center: [
      (min[0] + max[0]) / 2,
      (min[1] + max[1]) / 2,
      (min[2] + max[2]) / 2,
    ],
    size: [max[0] - min[0], max[1] - min[1], max[2] - min[2]],
  };
};

export const compileFloor = (floor: FloorScene): CompiledFloor => {
  const bounds = getFloorPlanBounds(floor);
  const planeWidth = Math.max(
    (bounds?.size[0] ?? 0) + FLOOR_MARGIN_M * 2,
    FLOOR_MARGIN_M * 2,
  );
  const planeDepth = Math.max(
    (bounds?.size[2] ?? 0) + FLOOR_MARGIN_M * 2,
    FLOOR_MARGIN_M * 2,
  );
  const centerX = bounds?.center[0] ?? 0;
  const centerZ = bounds?.center[2] ?? 0;
  const elevation = mmToMeters(floor.elevationMm);
  const vertices = createVertexMap(floor.vertices);
  const openingsByWall = new Map<string, typeof floor.openings>();
  floor.openings.forEach((opening) => {
    openingsByWall.set(opening.wallId, [...(openingsByWall.get(opening.wallId) ?? []), opening]);
  });
  const columns = floor.structural.columns.map((column) => ({
    id: column.id,
    entityType: "column" as const,
    roomId: column.roomId,
    position: [mmToMeters(column.position.x), elevation + mmToMeters(column.heightMm) / 2, -mmToMeters(column.position.y)] as Vector3Tuple,
    size: [mmToMeters(column.widthMm), mmToMeters(column.heightMm), mmToMeters(column.depthMm)] as Vector3Tuple,
  }));
  const beams: CompiledBeam[] = floor.structural.beams.map((beam) => {
    const start = planPointToWorld(beam.start);
    const end = planPointToWorld(beam.end);
    const direction = new Vector3(end.x - start.x, 0, end.z - start.z);
    const length = direction.length();
    const quaternion = new Quaternion().setFromUnitVectors(new Vector3(1, 0, 0), direction.normalize());
    return {
      id: beam.id,
      entityType: "beam",
      roomId: beam.roomId,
      position: [(start.x + end.x) / 2, elevation + mmToMeters(beam.bottomElevationMm) + mmToMeters(beam.depthMm) / 2, (start.z + end.z) / 2],
      size: [length, mmToMeters(beam.depthMm), mmToMeters(beam.widthMm)],
      quaternion: [quaternion.x, quaternion.y, quaternion.z, quaternion.w],
    };
  });

  return {
    id: floor.id,
    name: floor.name,
    elevation,
    planeSize: [planeWidth, planeDepth],
    planePosition: [centerX, elevation, centerZ],
    walls: floor.walls.map((wall) =>
      compileWall(wall, vertices, floor.id, floor.elevationMm, openingsByWall.get(wall.id)),
    ),
    rooms: floor.rooms.map((room) => ({
      id: room.id,
      entityType: "room" as const,
      name: room.name,
      floorId: floor.id,
      ceilingHeight: mmToMeters(room.ceilingHeightMm),
      polygon: room.floorPolygon.map((point) => [mmToMeters(point.x), -mmToMeters(point.y)] as [number, number]),
    })),
    columns,
    beams,
  };
};
