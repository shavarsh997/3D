import { describe, expect, it } from "vitest";
import type { Vertex, Wall } from "@/domain/scene/types";
import { compileWall, createVertexMap } from "./compileWall";
import { SceneGeometryError } from "./errors";
import { mmToMeters } from "./units";

const compile = (vertices: Vertex[], wall: Wall) =>
  compileWall(wall, createVertexMap(vertices), "floor", 0);

describe("compileWall", () => {
  it("compiles a horizontal wall and its centre in metres", () => {
    const wall = compile(
      [
        { id: "a", x: 0, y: 0 },
        { id: "b", x: 6000, y: 0 },
      ],
      { id: "wall", from: "a", to: "b", kind: "PARTITION", thicknessMm: 200, heightMm: 2800 },
    );
    expect(wall.length).toBe(6);
    expect(wall.position).toEqual([3, 1.4, 0]);
  });
  it("compiles vertical and diagonal walls", () => {
    expect(
      compile(
        [
          { id: "a", x: 0, y: 0 },
          { id: "b", x: 0, y: 4000 },
        ],
        {
          id: "vertical",
          from: "a",
          to: "b",
          kind: "PARTITION",
          thicknessMm: 200,
          heightMm: 2800,
        },
      ).length,
    ).toBe(4);
    expect(
      compile(
        [
          { id: "a", x: 0, y: 0 },
          { id: "b", x: 3000, y: 4000 },
        ],
        {
          id: "diagonal",
          from: "a",
          to: "b",
          kind: "PARTITION",
          thicknessMm: 200,
          heightMm: 2800,
        },
      ).length,
    ).toBe(5);
  });
  it("converts millimetres once at the geometry boundary", () => {
    expect(mmToMeters(2800)).toBe(2.8);
  });
  it("fails in a controlled way for missing or coincident vertices", () => {
    expect(() =>
      compile([{ id: "a", x: 0, y: 0 }], {
        id: "missing",
        from: "a",
        to: "b",
        kind: "PARTITION",
        thicknessMm: 200,
        heightMm: 2800,
      }),
    ).toThrow(SceneGeometryError);
    expect(() =>
      compile(
        [
          { id: "a", x: 0, y: 0 },
          { id: "b", x: 0, y: 0 },
        ],
        { id: "same", from: "a", to: "b", kind: "PARTITION", thicknessMm: 200, heightMm: 2800 },
      ),
    ).toThrow(SceneGeometryError);
  });
});
