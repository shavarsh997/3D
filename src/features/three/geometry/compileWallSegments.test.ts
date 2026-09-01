import { describe, expect, it } from "vitest";
import type { Opening } from "@/domain/scene/types";
import { compileWallOpenings } from "./compileWallSegments";

const door: Opening = { id: "door", type: "DOOR", wallId: "wall", offsetMm: 1000, widthMm: 900, heightMm: 2100, bottomMm: 0 };
const window: Opening = { id: "window", type: "WINDOW", wallId: "wall", offsetMm: 3000, widthMm: 1200, heightMm: 1200, bottomMm: 900 };

describe("compileWallOpenings", () => {
  it("splits a wall around a door and retains its empty opening", () => {
    const geometry = compileWallOpenings("wall", 6, 2.8, [door]);
    expect(geometry.openings).toHaveLength(1);
    expect(geometry.segments.reduce((sum, segment) => sum + segment.width * segment.height, 0)).toBeCloseTo(6 * 2.8 - 0.9 * 2.1);
  });

  it("supports a window and simultaneous multiple opening types", () => {
    const geometry = compileWallOpenings("wall", 6, 2.8, [door, window]);
    expect(geometry.segments.reduce((sum, segment) => sum + segment.width * segment.height, 0)).toBeCloseTo(6 * 2.8 - 0.9 * 2.1 - 1.2 * 1.2);
    expect(geometry.openings.map((opening) => opening.type)).toEqual(["DOOR", "WINDOW"]);
  });
});
