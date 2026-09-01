import { describe, expect, it } from "vitest";
import { SceneImportError, parseSceneText } from "./scene-importer";

const scene = {
  schemaVersion: 1,
  units: "mm",
  project: { id: "demo", name: "Demo" },
  floors: [],
};

describe("JSON and JSONL scene import", () => {
  it("uses the first non-empty JSONL line", () => {
    expect(
      parseSceneText(
        `\n${JSON.stringify(scene)}\n${JSON.stringify({ invalid: true })}`,
        "scene.jsonl",
      ),
    ).toEqual(scene);
  });
  it("returns a controlled error for invalid JSON", () => {
    expect(() => parseSceneText("not json", "scene.json")).toThrow(
      SceneImportError,
    );
  });
});
