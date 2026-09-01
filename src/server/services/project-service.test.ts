import { describe, expect, it } from "vitest";
import type {
  ProjectRepositoryPort,
  ProjectRecord,
} from "@/server/repositories/project-repository";
import { ProjectService } from "./project-service";

const revision = (id: string, version: number) => ({
  id,
  projectId: "project",
  version,
  scene: {
    schemaVersion: 1,
    units: "mm",
    project: { id: "project", name: "Project" },
    floors: [],
  },
  createdAt: new Date(),
});

describe("ProjectService revisions", () => {
  it("restores by appending a revision instead of mutating history", async () => {
    const source = revision("revision-1", 1);
    let capturedScene: unknown;
    const repository: ProjectRepositoryPort = {
      listByOwner: async () => [],
      findById: async () =>
        ({
          id: "project",
          name: "A",
          description: null,
          ownerId: "owner",
          currentRevisionId: source.id,
          currentRevision: source,
          createdAt: new Date(),
          updatedAt: new Date(),
        }) as ProjectRecord,
      create: async () => {
        throw new Error("not used");
      },
      update: async () => {
        throw new Error("not used");
      },
      delete: async () => undefined,
      createRevision: async (_projectId, scene) => {
        capturedScene = scene;
        return revision("revision-2", 2);
      },
      findRevision: async () => source,
      listRevisions: async () => [source],
    };
    const service = new ProjectService(repository, {
      ensureLocalOwner: async () => "owner",
    });
    const restored = await service.restoreRevision("project", "revision-1");
    expect(restored.version).toBe(2);
    expect(capturedScene).toEqual(source.scene);
    expect(source.version).toBe(1);
  });
});
