import type { ProjectScene } from "@/domain/scene/types";
import { normalizeProjectScene } from "./normalizeScene";

/** Adds database project metadata to pre-3D revisions that did not yet contain the project field. */
export const hydrateProjectScene = (
  input: unknown,
  project: { id: string; name: string },
): ProjectScene => {
  if (typeof input !== "object" || input === null || Array.isArray(input))
    return normalizeProjectScene(input);
  const candidate = input as Record<string, unknown>;
  return normalizeProjectScene({
    ...candidate,
    project:
      (candidate.project as { id?: unknown } | undefined)?.id === "pending"
        ? project
        : (candidate.project ?? project),
  });
};
