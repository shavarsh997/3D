/** Architectural values are stored in millimetres; rendering conversion happens in the Three feature. */
export type Millimetres = number;
export type VertexId = string;
export type WallId = string;
export type RoomId = string;
export type OpeningId = string;

export type WallKind = "EXTERIOR_BEARING" | "INTERIOR_BEARING" | "MONOLITHIC_WALL" | "PARTITION" | (string & {});
export type OpeningType = "DOOR" | "WINDOW";

export interface ProjectSceneProject {
  id: string;
  name: string;
}

/** X is horizontal plan direction; Y is vertical plan direction. */
export interface Point2D {
  x: Millimetres;
  y: Millimetres;
}

export interface Vertex extends Point2D {
  id: VertexId;
}

export interface Wall {
  id: WallId;
  from: VertexId;
  to: VertexId;
  kind: WallKind;
  thicknessMm: Millimetres;
  heightMm: Millimetres;
}

export interface Opening {
  id: OpeningId;
  type: OpeningType;
  wallId: WallId;
  offsetMm: Millimetres;
  widthMm: Millimetres;
  heightMm: Millimetres;
  bottomMm: Millimetres;
  /** UNKNOWN preserves uncertainty from a drawing import without inventing a swing direction. */
  swing?: {
    hinge: "LEFT" | "RIGHT" | "UNKNOWN";
    direction: "IN" | "OUT" | "UNKNOWN";
  };
}

export interface RoomBoundaryEdge {
  edgeIndex: number;
  wallId: WallId;
}

export interface Room {
  id: RoomId;
  name: string;
  ceilingHeightMm: Millimetres;
  floorPolygon: Point2D[];
  boundaryEdges: RoomBoundaryEdge[];
}

export interface Column {
  id: string;
  roomId: RoomId;
  position: Point2D;
  widthMm: Millimetres;
  depthMm: Millimetres;
  heightMm: Millimetres;
}

export interface Beam {
  id: string;
  roomId: RoomId;
  start: Point2D;
  end: Point2D;
  widthMm: Millimetres;
  depthMm: Millimetres;
  bottomElevationMm: Millimetres;
  topElevationMm: Millimetres;
}

export interface Slab {
  id: string;
  thicknessMm: Millimetres;
  polygon: Point2D[];
}

export interface FloorScene {
  id: string;
  name: string;
  elevationMm: Millimetres;
  ceilingHeightMm: Millimetres;
  vertices: Vertex[];
  walls: Wall[];
  openings: Opening[];
  rooms: Room[];
  structural: { columns: Column[]; beams: Beam[] };
  slab?: Slab;
}

/** The one source of truth for all future 2D, 3D and calculation features. */
export interface ProjectScene {
  schemaVersion: 1 | 3;
  units: "mm";
  project: ProjectSceneProject;
  floors: FloorScene[];
}

export const emptyProjectScene = (
  project: ProjectSceneProject = { id: "pending", name: "Untitled project" },
): ProjectScene => ({
  schemaVersion: 3,
  units: "mm",
  project,
  floors: [],
});
