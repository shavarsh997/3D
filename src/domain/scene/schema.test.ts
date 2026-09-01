import { describe, expect, it } from "vitest";
import { projectSceneSchema } from "./schema";

describe("ProjectScene schema", () => {
  it("accepts an empty scene expressed in millimetres", () => {
    expect(
      projectSceneSchema.parse({
        schemaVersion: 1,
        units: "mm",
        project: { id: "project", name: "Project" },
        floors: [],
      }),
    ).toEqual({
      schemaVersion: 1,
      units: "mm",
      project: { id: "project", name: "Project" },
      floors: [],
    });
  });

  it("rejects unsupported units and invalid wall references", () => {
    expect(() =>
      projectSceneSchema.parse({
        schemaVersion: 1,
        units: "px",
        project: { id: "project", name: "Project" },
        floors: [],
      }),
    ).toThrow();
    expect(() =>
      projectSceneSchema.parse({
        schemaVersion: 1,
        units: "mm",
        project: { id: "project", name: "Project" },
        floors: [
          {
            id: "ground",
            name: "Ground",
            elevationMm: 0,
            ceilingHeightMm: 2800,
            vertices: [{ id: "a", x: 0, y: 0 }],
            walls: [
              {
                id: "wall",
                from: "a",
                to: "missing",
                thicknessMm: 200,
                heightMm: 2800,
              },
            ],
          },
        ],
      }),
    ).toThrow(/missing vertex/);
  });

  it("accepts signed plan coordinates and strips drawing provenance metadata", () => {
    const scene = projectSceneSchema.parse({
      schemaVersion: 3,
      units: "mm",
      project: { id: "project", name: "Project" },
      floors: [{
        id: "floor", name: "Floor", elevationMm: 0, ceilingHeightMm: 2800,
        vertices: [{ id: "a", x: -100, y: -200 }, { id: "b", x: 1000, y: -200 }],
        walls: [{ id: "wall", from: "a", to: "b", kind: "PARTITION", thicknessMm: 100, heightMm: 2800, source: { confidence: "LOW" } }],
        openings: [{ id: "door", type: "DOOR", wallId: "wall", offsetMm: 0, widthMm: 900, heightMm: 2100, bottomMm: 0, swing: { hinge: "UNKNOWN", direction: "UNKNOWN" }, source: { confidence: "LOW" } }],
      }],
    });
    expect(scene.floors[0].vertices[0]).toEqual({ id: "a", x: -100, y: -200 });
    expect(scene.floors[0].walls[0]).not.toHaveProperty("source");
    expect(scene.floors[0].openings[0].swing).toEqual({ hinge: "UNKNOWN", direction: "UNKNOWN" });
  });
});
