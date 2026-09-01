import { Quaternion, Vector3 } from "three";
import type { Opening, Vertex, Wall } from "@/domain/scene/types";
import { SceneGeometryError } from "./errors";
import { planPointToWorld } from "./coordinates";
import type { CompiledWall } from "./types";
import { mmToMeters } from "./units";
import { compileWallOpenings } from "./compileWallSegments";

export const createVertexMap = (vertices: Vertex[]): Map<string, Vertex> =>
  new Map(vertices.map((vertex) => [vertex.id, vertex]));

export const compileWall = (
  wall: Wall,
  vertices: Map<string, Vertex>,
  floorId: string,
  elevationMm: number,
  openings: Opening[] = [],
): CompiledWall => {
  const from = vertices.get(wall.from);
  const to = vertices.get(wall.to);
  if (!from || !to)
    throw new SceneGeometryError(
      `Wall '${wall.id}' references a missing vertex.`,
    );

  const start = planPointToWorld(from);
  const end = planPointToWorld(to);
  const direction = new Vector3(end.x - start.x, 0, end.z - start.z);
  const length = direction.length();
  if (length === 0)
    throw new SceneGeometryError(
      `Wall '${wall.id}' has identical start and end vertices.`,
    );

  const height = mmToMeters(wall.heightMm);
  const normalizedDirection = direction.clone().normalize();
  const quaternion = new Quaternion().setFromUnitVectors(
    new Vector3(1, 0, 0),
    normalizedDirection,
  );
  const elevation = mmToMeters(elevationMm);
  const openingGeometry = compileWallOpenings(
    wall.id,
    length,
    height,
    openings,
  );

  return {
    id: wall.id,
    entityType: "wall",
    floorId,
    startVertexId: wall.from,
    endVertexId: wall.to,
    kind: wall.kind,
    length,
    height,
    thickness: mmToMeters(wall.thicknessMm),
    position: [
      (start.x + end.x) / 2,
      elevation + height / 2,
      (start.z + end.z) / 2,
    ],
    quaternion: [quaternion.x, quaternion.y, quaternion.z, quaternion.w],
    ...openingGeometry,
  };
};
