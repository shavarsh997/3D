import type { SceneBounds, Vector3Tuple } from "./types";

export interface OverviewCameraConfig {
  position: Vector3Tuple;
  target: Vector3Tuple;
  minDistance: number;
  maxDistance: number;
}

/** Derives fit and zoom limits from scene bounds instead of a fixed apartment size. */
export const getOverviewCameraConfig = (
  bounds: SceneBounds,
): OverviewCameraConfig => {
  const [centerX, centerY, centerZ] = bounds.center;
  const span = Math.max(bounds.size[0], bounds.size[1], bounds.size[2], 1);
  const distance = Math.max(span * 1.65, 4);
  return {
    target: bounds.center,
    position: [
      centerX + distance * 0.7,
      centerY + distance * 0.95,
      centerZ + distance * 0.7,
    ],
    minDistance: Math.max(span * 0.35, 1.5),
    maxDistance: Math.max(span * 4.5, 15),
  };
};
