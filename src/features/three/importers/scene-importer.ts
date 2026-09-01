import type { ProjectScene } from "@/domain/scene/types";
import { normalizeProjectScene } from "@/features/three/geometry/normalizeScene";

export class SceneImportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SceneImportError";
  }
}

export const parseSceneText = (
  text: string,
  filename: string,
): ProjectScene => {
  const extension = filename.toLowerCase().split(".").pop();
  const candidate =
    extension === "jsonl"
      ? text.split(/\r?\n/).find((line) => line.trim().length > 0)
      : text;
  if (!candidate)
    throw new SceneImportError(
      "The file does not contain a ProjectScene object.",
    );

  try {
    return normalizeProjectScene(JSON.parse(candidate));
  } catch (error) {
    if (error instanceof SyntaxError)
      throw new SceneImportError("The selected file contains invalid JSON.");
    if (error instanceof Error)
      throw new SceneImportError(
        `ProjectScene validation failed: ${error.message}`,
      );
    throw new SceneImportError("The scene could not be imported.");
  }
};

export const importSceneFile = async (file: File): Promise<ProjectScene> => {
  if (
    !file.name.toLowerCase().endsWith(".json") &&
    !file.name.toLowerCase().endsWith(".jsonl")
  ) {
    throw new SceneImportError("Choose a .json or .jsonl file.");
  }
  return parseSceneText(await file.text(), file.name);
};
