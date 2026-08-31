/** All spatial measurements in a ProjectScene are millimetres, never screen pixels. */
export type Millimetres = number;

export interface Point2D {
  x: Millimetres;
  y: Millimetres;
}

export interface Wall {
  id: string;
  start: Point2D;
  end: Point2D;
  thicknessMm: Millimetres;
  heightMm: Millimetres;
}

export interface Door {
  id: string;
  wallId: string;
  offsetMm: Millimetres;
  widthMm: Millimetres;
  heightMm: Millimetres;
}

export interface Window {
  id: string;
  wallId: string;
  offsetMm: Millimetres;
  widthMm: Millimetres;
  heightMm: Millimetres;
  sillHeightMm: Millimetres;
}

export interface Room {
  id: string;
  name: string;
  wallIds: string[];
}

export interface SceneObject {
  id: string;
  type: string;
  position: Point2D;
  rotationDeg: number;
}

export interface FloorScene {
  id: string;
  name: string;
  elevationMm: Millimetres;
  walls: Wall[];
  doors: Door[];
  windows: Window[];
  rooms: Room[];
  objects: SceneObject[];
}

export interface ProjectScene {
  schemaVersion: 1;
  units: "mm";
  floors: FloorScene[];
}

export const emptyProjectScene = (): ProjectScene => ({
  schemaVersion: 1,
  units: "mm",
  floors: [],
});
