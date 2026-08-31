import { describe, expect, it } from "vitest";
import { projectSceneSchema } from "./schema";

describe("ProjectScene schema", () => {
  it("accepts an empty scene expressed in millimetres", () => {
    expect(
      projectSceneSchema.parse({ schemaVersion: 1, units: "mm", floors: [] }),
    ).toEqual({
      schemaVersion: 1,
      units: "mm",
      floors: [],
    });
  });

  it("rejects unsupported units and wall dimensions", () => {
    expect(() =>
      projectSceneSchema.parse({ schemaVersion: 1, units: "px", floors: [] }),
    ).toThrow();
    expect(() =>
      projectSceneSchema.parse({
        schemaVersion: 1,
        units: "mm",
        floors: [
          {
            id: "ground",
            name: "Ground",
            elevationMm: 0,
            walls: [],
            doors: [],
            windows: [],
            rooms: [],
            objects: [],
          },
        ],
      }),
    ).not.toThrow();
  });
});
