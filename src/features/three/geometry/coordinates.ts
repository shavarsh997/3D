import type { Point2D } from "@/domain/scene/types";
import { mmToMeters } from "./units";

export interface WorldPoint {
  x: number;
  y: number;
  z: number;
}

const normalizeZero = (value: number): number =>
  Object.is(value, -0) ? 0 : value;

/** Plan X maps to world X, plan Y maps to negative world Z, and world Y is height. */
export const planPointToWorld = (point: Point2D): WorldPoint => ({
  x: normalizeZero(mmToMeters(point.x)),
  y: 0,
  z: normalizeZero(-mmToMeters(point.y)),
});
