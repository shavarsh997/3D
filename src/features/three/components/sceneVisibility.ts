export interface SceneVisibility {
  walls: boolean;
  floors: boolean;
  ceilings: boolean;
  doors: boolean;
  windows: boolean;
  columns: boolean;
  beams: boolean;
  labels: boolean;
}

export const defaultSceneVisibility: SceneVisibility = {
  walls: true,
  floors: true,
  ceilings: false,
  doors: true,
  windows: true,
  columns: true,
  beams: true,
  labels: false,
};
