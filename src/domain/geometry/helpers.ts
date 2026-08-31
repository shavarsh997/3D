import type { Point2D } from "@/domain/scene/types";

export const distanceMm = (start: Point2D, end: Point2D): number =>
  Math.hypot(end.x - start.x, end.y - start.y);

export const isDegenerateSegment = (start: Point2D, end: Point2D): boolean =>
  distanceMm(start, end) === 0;
