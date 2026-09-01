import type { FloorScene, Opening, Point2D, ProjectScene, Room, Wall } from "@/domain/scene/types";
import { calculatePolygonAreaMm2, calculatePolygonPerimeterMm, isPointInPolygon } from "@/domain/geometry/polygon";
import { mm2ToM2, mm3ToM3, mmToM } from "@/domain/geometry/units";
import type { BeamMetrics, ColumnMetrics, OpeningMetric, ProjectMetrics, RoomMetrics, SlabMetrics, WallStructuralMetrics, WallSurfaceMetric } from "./types";

const wallLengthMm = (wall: Wall, vertices: Map<string, Point2D>) => {
  const from = vertices.get(wall.from);
  const to = vertices.get(wall.to);
  if (!from || !to) throw new Error(`Wall '${wall.id}' is missing a vertex.`);
  return Math.hypot(to.x - from.x, to.y - from.y);
};

const openingMetric = (opening: Opening): OpeningMetric => ({ id: opening.id, type: opening.type, wallId: opening.wallId, widthM: mmToM(opening.widthMm), heightM: mmToM(opening.heightMm), areaM2: mm2ToM2(opening.widthMm * opening.heightMm), bottomM: mmToM(opening.bottomMm) });

export const calculateRoomMetrics = (room: Room, floor: FloorScene): RoomMetrics => {
  const columns = floor.structural.columns.filter((column) => column.roomId === room.id && isPointInPolygon(column.position, room.floorPolygon));
  const grossFloorAreaM2 = mm2ToM2(calculatePolygonAreaMm2(room.floorPolygon));
  const structuralFootprintAreaM2 = columns.reduce((sum, column) => sum + mm2ToM2(column.widthMm * column.depthMm), 0);
  const perimeterM = mmToM(calculatePolygonPerimeterMm(room.floorPolygon));
  const openingsByWall = new Map<string, Opening[]>();
  floor.openings.forEach((opening) => openingsByWall.set(opening.wallId, [...(openingsByWall.get(opening.wallId) ?? []), opening]));
  const wallSurfaces: WallSurfaceMetric[] = room.boundaryEdges.map((boundary) => {
    const edgeStart = room.floorPolygon[boundary.edgeIndex];
    const edgeEnd = room.floorPolygon[(boundary.edgeIndex + 1) % room.floorPolygon.length];
    const finishLengthM = mmToM(Math.hypot(edgeEnd.x - edgeStart.x, edgeEnd.y - edgeStart.y));
    const grossAreaM2 = finishLengthM * mmToM(room.ceilingHeightMm);
    const openingsAreaM2 = (openingsByWall.get(boundary.wallId) ?? []).reduce((sum, opening) => sum + openingMetric(opening).areaM2, 0);
    return { wallId: boundary.wallId, finishLengthM, grossAreaM2, openingsAreaM2, netFinishAreaM2: grossAreaM2 - openingsAreaM2 };
  });
  const openings = room.boundaryEdges.flatMap((boundary) => openingsByWall.get(boundary.wallId) ?? []);
  const doors = openings.filter((opening) => opening.type === "DOOR").map(openingMetric);
  const windows = openings.filter((opening) => opening.type === "WINDOW").map(openingMetric);
  const doorBaseboardWidthsM = openings.filter((opening) => opening.type === "DOOR" && opening.bottomMm === 0).reduce((sum, opening) => sum + mmToM(opening.widthMm), 0);
  return { roomId: room.id, roomName: room.name, grossFloorAreaM2, structuralFootprintAreaM2, netFloorFinishAreaM2: grossFloorAreaM2 - structuralFootprintAreaM2, ceilingAreaM2: grossFloorAreaM2, perimeterM, baseboardLengthM: perimeterM - doorBaseboardWidthsM, wallGrossAreaM2: wallSurfaces.reduce((sum, surface) => sum + surface.grossAreaM2, 0), openingsAreaM2: wallSurfaces.reduce((sum, surface) => sum + surface.openingsAreaM2, 0), wallNetFinishAreaM2: wallSurfaces.reduce((sum, surface) => sum + surface.netFinishAreaM2, 0), doorsCount: doors.length, doorsAreaM2: doors.reduce((sum, opening) => sum + opening.areaM2, 0), windowsCount: windows.length, windowsAreaM2: windows.reduce((sum, opening) => sum + opening.areaM2, 0), doors, windows, wallSurfaces };
};

const calculateFloorMetrics = (floor: FloorScene) => {
  const vertices = new Map(floor.vertices.map((vertex) => [vertex.id, vertex]));
  const structuralWalls: WallStructuralMetrics[] = floor.walls.map((wall) => {
    const centerlineLengthM = mmToM(wallLengthMm(wall, vertices));
    const grossVolumeM3 = centerlineLengthM * mmToM(wall.thicknessMm) * mmToM(wall.heightMm);
    const openingVolumeM3 = floor.openings.filter((opening) => opening.wallId === wall.id).reduce((sum, opening) => sum + mm3ToM3(opening.widthMm * opening.heightMm * wall.thicknessMm), 0);
    return { wallId: wall.id, kind: wall.kind, centerlineLengthM, grossVolumeM3, openingVolumeM3, netVolumeM3: grossVolumeM3 - openingVolumeM3 };
  });
  const columns: ColumnMetrics[] = floor.structural.columns.map((column) => { const footprintAreaM2 = mm2ToM2(column.widthMm * column.depthMm); const heightM = mmToM(column.heightMm); const perimeterM = 2 * (mmToM(column.widthMm) + mmToM(column.depthMm)); return { columnId: column.id, footprintAreaM2, volumeM3: footprintAreaM2 * heightM, perimeterM, verticalFinishAreaM2: perimeterM * heightM }; });
  const beams: BeamMetrics[] = floor.structural.beams.map((beam) => { const lengthM = mmToM(Math.hypot(beam.end.x - beam.start.x, beam.end.y - beam.start.y)); const widthM = mmToM(beam.widthMm); const depthM = mmToM(beam.depthMm); return { beamId: beam.id, lengthM, volumeM3: lengthM * widthM * depthM, projectionAreaM2: lengthM * widthM, soffitAreaM2: lengthM * widthM, sideAreaM2: 2 * lengthM * depthM }; });
  const slabs: SlabMetrics[] = floor.slab ? [{ slabId: floor.slab.id, areaM2: mm2ToM2(calculatePolygonAreaMm2(floor.slab.polygon)), volumeM3: mm3ToM3(calculatePolygonAreaMm2(floor.slab.polygon) * floor.slab.thicknessMm) }] : [];
  return { rooms: floor.rooms.map((room) => calculateRoomMetrics(room, floor)), structuralWalls, columns, beams, slabs };
};

/** Aggregates pure geometry results; it never reads demoExpectedMetrics. */
export const calculateProjectMetrics = (scene: ProjectScene): ProjectMetrics => {
  const floorMetrics = scene.floors.map(calculateFloorMetrics);
  const rooms = floorMetrics.flatMap((floor) => floor.rooms);
  const structuralWalls = floorMetrics.flatMap((floor) => floor.structuralWalls);
  const columns = floorMetrics.flatMap((floor) => floor.columns);
  const beams = floorMetrics.flatMap((floor) => floor.beams);
  const slabs = floorMetrics.flatMap((floor) => floor.slabs);
  const physicalOpenings = scene.floors.flatMap((floor) => floor.openings).map(openingMetric);
  const doors = physicalOpenings.filter((opening) => opening.type === "DOOR");
  const windows = physicalOpenings.filter((opening) => opening.type === "WINDOW");
  const wallVolumeByKind = structuralWalls.reduce<Record<string, number>>((totals, wall) => ({ ...totals, [wall.kind]: (totals[wall.kind] ?? 0) + wall.netVolumeM3 }), {});
  return { rooms, structuralWalls, columns, beams, slabs, totalFloorGrossAreaM2: rooms.reduce((sum, room) => sum + room.grossFloorAreaM2, 0), totalFloorNetFinishAreaM2: rooms.reduce((sum, room) => sum + room.netFloorFinishAreaM2, 0), totalWallGrossFinishAreaM2: rooms.reduce((sum, room) => sum + room.wallGrossAreaM2, 0), totalWallNetFinishAreaM2: rooms.reduce((sum, room) => sum + room.wallNetFinishAreaM2, 0), totalDoorCount: doors.length, totalWindowCount: windows.length, totalDoorAreaM2: doors.reduce((sum, opening) => sum + opening.areaM2, 0), totalWindowAreaM2: windows.reduce((sum, opening) => sum + opening.areaM2, 0), wallVolumeByKind, totalColumnVolumeM3: columns.reduce((sum, column) => sum + column.volumeM3, 0), totalBeamVolumeM3: beams.reduce((sum, beam) => sum + beam.volumeM3, 0), totalSlabVolumeM3: slabs.reduce((sum, slab) => sum + slab.volumeM3, 0) };
};
