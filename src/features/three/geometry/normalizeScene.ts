import type { ProjectScene } from "@/domain/scene/types";
import { projectSceneSchema } from "@/domain/scene/schema";

/** Runtime boundary between untrusted JSON and the domain scene. */
export const normalizeProjectScene = (input: unknown): ProjectScene =>
  projectSceneSchema.parse(input);
