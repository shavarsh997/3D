import type { ProjectScene } from "./types";

/** Future adapters for a 2D canvas, 3D renderer and persistent representations. */
export interface SceneRenderer {
  render(scene: ProjectScene): void | Promise<void>;
}

export interface SceneSerializer {
  serialize(scene: ProjectScene): string;
  deserialize(value: string): ProjectScene;
}
