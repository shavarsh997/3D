import { describe, expect, it } from "vitest";
import { distanceMm, isDegenerateSegment } from "./helpers";

describe("geometry helpers", () => {
  it("calculates distances in domain units", () => {
    expect(distanceMm({ x: 0, y: 0 }, { x: 3000, y: 4000 })).toBe(5000);
    expect(isDegenerateSegment({ x: 1, y: 1 }, { x: 1, y: 1 })).toBe(true);
  });
});
