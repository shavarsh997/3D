import type { ProjectScene } from "@/domain/scene/types";
import { compileFloor, getFloorPlanBounds } from "./compileFloor";
import type { CompiledScene, SceneBounds } from "./types";

const mergeBounds = (bounds: SceneBounds[]): SceneBounds | null => {
  if (bounds.length === 0) return null;
  const min = [
    Math.min(...bounds.map((value) => value.min[0])),
    Math.min(...bounds.map((value) => value.min[1])),
    Math.min(...bounds.map((value) => value.min[2])),
  ] as const;
  const max = [
    Math.max(...bounds.map((value) => value.max[0])),
    Math.max(...bounds.map((value) => value.max[1])),
    Math.max(...bounds.map((value) => value.max[2])),
  ] as const;
  return {
    min: [...min],
    max: [...max],
    center: [
      (min[0] + max[0]) / 2,
      (min[1] + max[1]) / 2,
      (min[2] + max[2]) / 2,
    ],
    size: [max[0] - min[0], max[1] - min[1], max[2] - min[2]],
  };
};

/** Converts validated domain data into render-ready geometry descriptors. */
export const compileScene = (scene: ProjectScene): CompiledScene => {
  const floors = scene.floors.map(compileFloor);
  const bounds = mergeBounds(
    scene.floors
      .map(getFloorPlanBounds)
      .filter((value): value is SceneBounds => value !== null),
  );
  return {
    project: scene.project,
    floors,
    bounds,
    wallCount: floors.reduce((total, floor) => total + floor.walls.length, 0),
  };
};
