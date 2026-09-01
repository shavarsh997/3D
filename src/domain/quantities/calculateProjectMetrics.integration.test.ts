import { describe, expect, it } from "vitest";
import fixture from "@/fixtures/complex-apartment-full-quantities-demo.json";
import { projectSceneSchema } from "@/domain/scene/schema";
import { calculateProjectMetrics } from "./calculateProjectMetrics";

type ExpectedRoom = { roomId: string; grossFloorAreaM2: number; netFloorFinishAreaM2: number; wallNetFinishAreaM2: number };
type ExpectedWall = { wallId: string; netVolumeM3: number };
type DemoFixture = { demoExpectedMetrics: { rooms: ExpectedRoom[]; structuralWalls: ExpectedWall[]; columns: { columnId: string; volumeM3: number }[]; beams: { beamId: string; volumeM3: number }[]; slab: { areaM2: number; volumeM3: number } } };

describe("complex apartment quantities", () => {
  it("matches the supplied fixture's independent expected metrics", () => {
    const scene = projectSceneSchema.parse(fixture);
    const actual = calculateProjectMetrics(scene);
    const expected = (fixture as DemoFixture).demoExpectedMetrics;
    expected.rooms.forEach((room) => {
      const result = actual.rooms.find((value) => value.roomId === room.roomId);
      expect(result?.grossFloorAreaM2).toBeCloseTo(room.grossFloorAreaM2, 4);
      expect(result?.netFloorFinishAreaM2).toBeCloseTo(room.netFloorFinishAreaM2, 4);
      expect(result?.wallNetFinishAreaM2).toBeCloseTo(room.wallNetFinishAreaM2, 4);
    });
    expected.structuralWalls.forEach((wall) => expect(actual.structuralWalls.find((value) => value.wallId === wall.wallId)?.netVolumeM3).toBeCloseTo(wall.netVolumeM3, 5));
    expected.columns.forEach((column) => expect(actual.columns.find((value) => value.columnId === column.columnId)?.volumeM3).toBeCloseTo(column.volumeM3, 5));
    expected.beams.forEach((beam) => expect(actual.beams.find((value) => value.beamId === beam.beamId)?.volumeM3).toBeCloseTo(beam.volumeM3, 5));
    expect(actual.slabs[0]?.areaM2).toBeCloseTo(expected.slab.areaM2, 5);
    expect(actual.slabs[0]?.volumeM3).toBeCloseTo(expected.slab.volumeM3, 5);
  });
});
