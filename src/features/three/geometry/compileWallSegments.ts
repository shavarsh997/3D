import type { Opening } from "@/domain/scene/types";
import { mmToMeters } from "./units";
import type { CompiledOpening, CompiledWallSegment } from "./types";

interface OpeningInterval {
  start: number;
  end: number;
}

const complementIntervals = (intervals: OpeningInterval[], length: number) => {
  const sorted = [...intervals].sort((left, right) => left.start - right.start);
  const result: OpeningInterval[] = [];
  let cursor = 0;
  for (const interval of sorted) {
    if (interval.start > cursor) result.push({ start: cursor, end: interval.start });
    cursor = Math.max(cursor, interval.end);
  }
  if (cursor < length) result.push({ start: cursor, end: length });
  return result;
};

/** Decomposes a wall into boxes around openings, avoiding boolean/CSG geometry. */
export const compileWallOpenings = (
  wallId: string,
  wallLength: number,
  wallHeight: number,
  openings: Opening[],
): { segments: CompiledWallSegment[]; openings: CompiledOpening[] } => {
  const compiledOpenings = openings.map((opening) => ({
    id: opening.id,
    entityType: "opening" as const,
    type: opening.type,
    wallId,
    width: mmToMeters(opening.widthMm),
    height: mmToMeters(opening.heightMm),
    bottom: mmToMeters(opening.bottomMm),
    centerX: mmToMeters(opening.offsetMm) + mmToMeters(opening.widthMm) / 2 - wallLength / 2,
    centerY: mmToMeters(opening.bottomMm) + mmToMeters(opening.heightMm) / 2 - wallHeight / 2,
  }));
  const yCuts = new Set([0, wallHeight]);
  compiledOpenings.forEach((opening) => {
    yCuts.add(opening.bottom);
    yCuts.add(opening.bottom + opening.height);
  });
  const cuts = [...yCuts].sort((left, right) => left - right);
  const segments: CompiledWallSegment[] = [];
  for (let index = 0; index < cuts.length - 1; index += 1) {
    const bottom = cuts[index];
    const top = cuts[index + 1];
    const centerY = (bottom + top) / 2;
    const blocked = compiledOpenings
      .filter((opening) => opening.bottom < top && opening.bottom + opening.height > bottom)
      .map((opening) => ({
        start: opening.centerX + wallLength / 2 - opening.width / 2,
        end: opening.centerX + wallLength / 2 + opening.width / 2,
      }));
    complementIntervals(blocked, wallLength).forEach((interval, segmentIndex) => {
      if (interval.end <= interval.start) return;
      segments.push({
        id: `${wallId}:band-${index}:segment-${segmentIndex}`,
        centerX: (interval.start + interval.end) / 2 - wallLength / 2,
        centerY: centerY - wallHeight / 2,
        width: interval.end - interval.start,
        height: top - bottom,
      });
    });
  }
  return { segments, openings: compiledOpenings };
};
