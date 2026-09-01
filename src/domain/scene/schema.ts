import { z } from "zod";

const id = z.string().trim().min(1).max(128);
const millimetres = z.number().finite().nonnegative();
const positiveMm = millimetres.positive();
const pointSchema = z.object({ x: z.number().finite(), y: z.number().finite() }).strict();

const cross = (a: z.infer<typeof pointSchema>, b: z.infer<typeof pointSchema>, c: z.infer<typeof pointSchema>) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
const segmentsIntersect = (a: z.infer<typeof pointSchema>, b: z.infer<typeof pointSchema>, c: z.infer<typeof pointSchema>, d: z.infer<typeof pointSchema>) => {
  const abC = cross(a, b, c);
  const abD = cross(a, b, d);
  const cdA = cross(c, d, a);
  const cdB = cross(c, d, b);
  return ((abC > 0 && abD < 0) || (abC < 0 && abD > 0)) && ((cdA > 0 && cdB < 0) || (cdA < 0 && cdB > 0));
};
const hasSelfIntersection = (points: z.infer<typeof pointSchema>[]) => points.some((start, index) => {
  const end = points[(index + 1) % points.length];
  return points.some((otherStart, otherIndex) => {
    if (index === otherIndex || (index + 1) % points.length === otherIndex || index === (otherIndex + 1) % points.length) return false;
    return segmentsIntersect(start, end, otherStart, points[(otherIndex + 1) % points.length]);
  });
});
const validatePolygon = (points: z.infer<typeof pointSchema>[], context: z.RefinementCtx, path: (string | number)[]) => {
  if (points.length < 3) context.addIssue({ code: z.ZodIssueCode.custom, message: "Polygon requires at least three points", path });
  if (points.length >= 3 && hasSelfIntersection(points)) context.addIssue({ code: z.ZodIssueCode.custom, message: "Polygon must not self-intersect", path });
};
const isPointInPolygon = (point: z.infer<typeof pointSchema>, polygon: z.infer<typeof pointSchema>[]) => {
  let inside = false;
  for (let index = 0, previous = polygon.length - 1; index < polygon.length; previous = index++) {
    const current = polygon[index];
    const prior = polygon[previous];
    const intersects = ((current.y > point.y) !== (prior.y > point.y)) && point.x < ((prior.x - current.x) * (point.y - current.y)) / (prior.y - current.y) + current.x;
    if (intersects) inside = !inside;
  }
  return inside;
};

// Plans may be positioned around any local origin; X/Y coordinates are signed.
export const vertexSchema = z.object({ id, x: z.number().finite(), y: z.number().finite() }).strip();
export const wallSchema = z.object({ id, from: id, to: id, kind: z.string().min(1).default("PARTITION"), thicknessMm: positiveMm, heightMm: positiveMm }).strip();
export const openingSchema = z.object({ id, type: z.enum(["DOOR", "WINDOW"]), wallId: id, offsetMm: millimetres, widthMm: positiveMm, heightMm: positiveMm, bottomMm: millimetres, swing: z.object({ hinge: z.enum(["LEFT", "RIGHT", "UNKNOWN"]), direction: z.enum(["IN", "OUT", "UNKNOWN"]) }).strip().optional() }).strip();
export const roomSchema = z.object({ id, name: z.string().trim().min(1).max(120), ceilingHeightMm: positiveMm, floorPolygon: z.array(pointSchema), boundaryEdges: z.array(z.object({ edgeIndex: z.number().int().nonnegative(), wallId: id }).strip()) }).strip();
export const columnSchema = z.object({ id, roomId: id, position: pointSchema, widthMm: positiveMm, depthMm: positiveMm, heightMm: positiveMm }).strict();
export const beamSchema = z.object({ id, roomId: id, start: pointSchema, end: pointSchema, widthMm: positiveMm, depthMm: positiveMm, bottomElevationMm: millimetres, topElevationMm: positiveMm }).strict();
export const slabSchema = z.object({ id, thicknessMm: positiveMm, polygon: z.array(pointSchema) }).strict();

export const floorSceneSchema = z.object({
  id,
  name: z.string().trim().min(1).max(120),
  elevationMm: z.number().finite(),
  ceilingHeightMm: positiveMm,
  vertices: z.array(vertexSchema),
  walls: z.array(wallSchema),
  openings: z.array(openingSchema).default([]),
  rooms: z.array(roomSchema).default([]),
  structural: z.object({ columns: z.array(columnSchema).default([]), beams: z.array(beamSchema).default([]) }).default({ columns: [], beams: [] }),
  slab: slabSchema.optional(),
}).strict().superRefine((floor, context) => {
  const vertexMap = new Map<string, z.infer<typeof vertexSchema>>();
  floor.vertices.forEach((vertex, index) => {
    if (vertexMap.has(vertex.id)) context.addIssue({ code: z.ZodIssueCode.custom, message: `Duplicate vertex id: ${vertex.id}`, path: ["vertices", index, "id"] });
    vertexMap.set(vertex.id, vertex);
  });
  const wallMap = new Map<string, z.infer<typeof wallSchema>>();
  floor.walls.forEach((wall, index) => {
    if (wallMap.has(wall.id)) context.addIssue({ code: z.ZodIssueCode.custom, message: `Duplicate wall id: ${wall.id}`, path: ["walls", index, "id"] });
    wallMap.set(wall.id, wall);
    const from = vertexMap.get(wall.from);
    const to = vertexMap.get(wall.to);
    if (!from) context.addIssue({ code: z.ZodIssueCode.custom, message: `Wall '${wall.id}' references missing vertex '${wall.from}'`, path: ["walls", index, "from"] });
    if (!to) context.addIssue({ code: z.ZodIssueCode.custom, message: `Wall '${wall.id}' references missing vertex '${wall.to}'`, path: ["walls", index, "to"] });
    if (from && to && Math.hypot(from.x - to.x, from.y - to.y) === 0) context.addIssue({ code: z.ZodIssueCode.custom, message: `Wall '${wall.id}' has identical start and end vertices`, path: ["walls", index] });
  });
  const openingsByWall = new Map<string, z.infer<typeof openingSchema>[]>();
  floor.openings.forEach((opening, index) => {
    const wall = wallMap.get(opening.wallId);
    if (!wall) { context.addIssue({ code: z.ZodIssueCode.custom, message: `Opening '${opening.id}' references missing wall '${opening.wallId}'`, path: ["openings", index, "wallId"] }); return; }
    const from = vertexMap.get(wall.from); const to = vertexMap.get(wall.to);
    if (!from || !to) return;
    const length = Math.hypot(from.x - to.x, from.y - to.y);
    if (opening.offsetMm + opening.widthMm > length) context.addIssue({ code: z.ZodIssueCode.custom, message: `Opening '${opening.id}' needs ${(opening.offsetMm + opening.widthMm).toFixed(0)} mm on wall '${wall.id}', but the wall is only ${length.toFixed(0)} mm long`, path: ["openings", index] });
    if (opening.bottomMm + opening.heightMm > wall.heightMm) context.addIssue({ code: z.ZodIssueCode.custom, message: `Opening '${opening.id}' exceeds wall '${wall.id}' height`, path: ["openings", index] });
    openingsByWall.set(opening.wallId, [...(openingsByWall.get(opening.wallId) ?? []), opening]);
  });
  openingsByWall.forEach((openings, wallId) => openings.sort((a, b) => a.offsetMm - b.offsetMm).forEach((opening, index) => {
    const previous = openings[index - 1];
    if (previous && previous.offsetMm + previous.widthMm > opening.offsetMm) context.addIssue({ code: z.ZodIssueCode.custom, message: `Openings '${previous.id}' and '${opening.id}' overlap on wall '${wallId}'`, path: ["openings"] });
  }));
  const rooms = new Map(floor.rooms.map((room) => [room.id, room]));
  floor.rooms.forEach((room, index) => {
    validatePolygon(room.floorPolygon, context, ["rooms", index, "floorPolygon"]);
    room.boundaryEdges.forEach((edge, edgeIndex) => {
      if (edge.edgeIndex >= room.floorPolygon.length) context.addIssue({ code: z.ZodIssueCode.custom, message: `Boundary edge ${edge.edgeIndex} is outside room polygon`, path: ["rooms", index, "boundaryEdges", edgeIndex, "edgeIndex"] });
      if (!wallMap.has(edge.wallId)) context.addIssue({ code: z.ZodIssueCode.custom, message: `Room '${room.id}' references missing wall '${edge.wallId}'`, path: ["rooms", index, "boundaryEdges", edgeIndex, "wallId"] });
    });
  });
  floor.structural.columns.forEach((column, index) => {
    const room = rooms.get(column.roomId);
    if (!room) context.addIssue({ code: z.ZodIssueCode.custom, message: `Column '${column.id}' references missing room '${column.roomId}'`, path: ["structural", "columns", index, "roomId"] });
    else if (!isPointInPolygon(column.position, room.floorPolygon)) context.addIssue({ code: z.ZodIssueCode.custom, message: `Column '${column.id}' is outside assigned room '${column.roomId}'`, path: ["structural", "columns", index, "position"] });
  });
  floor.structural.beams.forEach((beam, index) => {
    if (!rooms.has(beam.roomId)) context.addIssue({ code: z.ZodIssueCode.custom, message: `Beam '${beam.id}' references missing room '${beam.roomId}'`, path: ["structural", "beams", index, "roomId"] });
    if (beam.topElevationMm <= beam.bottomElevationMm) context.addIssue({ code: z.ZodIssueCode.custom, message: `Beam '${beam.id}' must have topElevationMm above bottomElevationMm`, path: ["structural", "beams", index] });
  });
  if (floor.slab) validatePolygon(floor.slab.polygon, context, ["slab", "polygon"]);
});

export const projectSceneSchema = z.object({ schemaVersion: z.union([z.literal(1), z.literal(3)]), units: z.literal("mm"), project: z.object({ id, name: z.string().trim().min(1).max(160) }).strict(), floors: z.array(floorSceneSchema) }).strip();
export type ProjectSceneInput = z.infer<typeof projectSceneSchema>;
