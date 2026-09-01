import { describe, expect, it } from "vitest";
import fixture from "@/fixtures/apartment-plan-from-photo-demo.json";
import { parseSceneText } from "./scene-importer";

describe("corrected photo reconstruction fixture", () => {
  it("imports after moving the inferred window to the physical right wall", () => {
    const scene = parseSceneText(JSON.stringify(fixture), "apartment-plan-from-photo-corrected.json");
    const floor = scene.floors[0];
    expect(floor.vertices.some((vertex) => vertex.y < 0)).toBe(true);
    expect(floor.walls).toHaveLength(42);
    expect(floor.openings).toHaveLength(11);
    expect(floor.openings.find((opening) => opening.id === "window-room7-right")?.wallId).toBe("room-7-wall-6");
    expect(floor.walls[0]).not.toHaveProperty("source");
  });
});
