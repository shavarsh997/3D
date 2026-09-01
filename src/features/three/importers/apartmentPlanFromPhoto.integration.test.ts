import { describe, expect, it } from "vitest";
import fixture from "@/fixtures/apartment-plan-from-photo-demo.json";
import { SceneImportError, parseSceneText } from "./scene-importer";

describe("photo reconstruction fixture", () => {
  it("reports the actual inconsistent opening without permitting an invalid scene", () => {
    const invalid = structuredClone(fixture);
    invalid.floors[0].openings.find((opening) => opening.id === "window-room7-right")!.wallId = "room-7-wall-4";
    expect(() => parseSceneText(JSON.stringify(invalid), "invalid-photo-plan.json")).toThrow(SceneImportError);
    expect(() => parseSceneText(JSON.stringify(invalid), "invalid-photo-plan.json")).toThrow("Opening 'window-room7-right' needs 3200 mm on wall 'room-7-wall-4', but the wall is only 528 mm long");
  });
});
