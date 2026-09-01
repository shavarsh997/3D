import { describe, expect, it } from "vitest";
import { getOverviewCameraConfig } from "./overviewCamera";

describe("overview camera limits", () => {
  it("scales zoom limits with the rendered apartment bounds", () => {
    const small = getOverviewCameraConfig({
      min: [0, 0, 0],
      max: [4, 2.8, 3],
      center: [2, 1.4, 1.5],
      size: [4, 2.8, 3],
    });
    const large = getOverviewCameraConfig({
      min: [0, 0, 0],
      max: [40, 2.8, 30],
      center: [20, 1.4, 15],
      size: [40, 2.8, 30],
    });
    expect(small.minDistance).toBeLessThan(small.maxDistance);
    expect(large.minDistance).toBeGreaterThan(small.minDistance);
    expect(large.maxDistance).toBeGreaterThan(small.maxDistance);
  });
});
