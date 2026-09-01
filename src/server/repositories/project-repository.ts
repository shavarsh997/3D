import type { Prisma, Project, ProjectRevision } from "@prisma/client";
import { prisma } from "@/db/prisma";
import type { ProjectScene } from "@/domain/scene/types";

export type ProjectRecord = Project & {
  currentRevision: ProjectRevision | null;
};

export interface ProjectRepositoryPort {
  listByOwner(ownerId: string): Promise<ProjectRecord[]>;
  findById(id: string): Promise<ProjectRecord | null>;
  create(input: {
    name: string;
    description?: string | null;
    ownerId: string;
    scene: ProjectScene;
  }): Promise<ProjectRecord>;
  update(
    id: string,
    data: { name?: string; description?: string | null },
  ): Promise<ProjectRecord>;
  delete(id: string): Promise<void>;
  createRevision(
    projectId: string,
    scene: Prisma.InputJsonValue,
  ): Promise<ProjectRevision>;
  findRevision(
    projectId: string,
    revisionId: string,
  ): Promise<ProjectRevision | null>;
  listRevisions(projectId: string): Promise<ProjectRevision[]>;
}

const withCurrentRevision = { currentRevision: true } as const;

export class ProjectRepository implements ProjectRepositoryPort {
  listByOwner(ownerId: string) {
    return prisma.project.findMany({
      where: { ownerId },
      include: withCurrentRevision,
      orderBy: { updatedAt: "desc" },
    });
  }

  findById(id: string) {
    return prisma.project.findUnique({
      where: { id },
      include: withCurrentRevision,
    });
  }

  async create(input: {
    name: string;
    description?: string | null;
    ownerId: string;
    scene: ProjectScene;
  }) {
    return prisma.$transaction(async (tx) => {
      const project = await tx.project.create({
        data: {
          name: input.name,
          description: input.description,
          ownerId: input.ownerId,
        },
      });
      const scene = {
        ...input.scene,
        project: { id: project.id, name: project.name },
      } as unknown as Prisma.InputJsonValue;
      const revision = await tx.projectRevision.create({
        data: { projectId: project.id, version: 1, scene },
      });
      return tx.project.update({
        where: { id: project.id },
        data: { currentRevisionId: revision.id },
        include: withCurrentRevision,
      });
    });
  }

  update(id: string, data: { name?: string; description?: string | null }) {
    return prisma.project.update({
      where: { id },
      data,
      include: withCurrentRevision,
    });
  }

  async delete(id: string) {
    await prisma.project.delete({ where: { id } });
  }

  async createRevision(projectId: string, scene: Prisma.InputJsonValue) {
    return prisma.$transaction(async (tx) => {
      const latest = await tx.projectRevision.aggregate({
        where: { projectId },
        _max: { version: true },
      });
      const revision = await tx.projectRevision.create({
        data: { projectId, version: (latest._max.version ?? 0) + 1, scene },
      });
      await tx.project.update({
        where: { id: projectId },
        data: { currentRevisionId: revision.id },
      });
      return revision;
    });
  }

  findRevision(projectId: string, revisionId: string) {
    return prisma.projectRevision.findFirst({
      where: { id: revisionId, projectId },
    });
  }

  listRevisions(projectId: string) {
    return prisma.projectRevision.findMany({
      where: { projectId },
      orderBy: { version: "desc" },
    });
  }
}
