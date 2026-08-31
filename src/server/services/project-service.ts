import type { Prisma, ProjectRevision } from "@prisma/client";
import { emptyProjectScene, type ProjectScene } from "@/domain/scene/types";
import { NotFoundError } from "@/server/errors/app-error";
import {
  ProjectRepository,
  type ProjectRepositoryPort,
} from "@/server/repositories/project-repository";
import { UserRepository } from "@/server/repositories/user-repository";
import type { ProjectRecord } from "@/server/repositories/project-repository";

type ProjectInput = { name: string; description?: string | null };

const asSceneJson = (scene: ProjectScene): Prisma.InputJsonValue =>
  scene as unknown as Prisma.InputJsonValue;

export class ProjectService {
  constructor(
    private readonly projects: ProjectRepositoryPort = new ProjectRepository(),
    private readonly users: Pick<
      UserRepository,
      "ensureLocalOwner"
    > = new UserRepository(),
  ) {}

  async listProjects(): Promise<ProjectRecord[]> {
    return this.projects.listByOwner(await this.users.ensureLocalOwner());
  }

  async createProject(input: ProjectInput): Promise<ProjectRecord> {
    return this.projects.create({
      ...input,
      ownerId: await this.users.ensureLocalOwner(),
      scene: asSceneJson(emptyProjectScene()),
    });
  }

  async getProject(id: string): Promise<ProjectRecord> {
    const project = await this.projects.findById(id);
    if (!project) throw new NotFoundError("Project");
    return project;
  }

  async updateProject(
    id: string,
    input: Partial<ProjectInput>,
  ): Promise<ProjectRecord> {
    await this.getProject(id);
    return this.projects.update(id, input);
  }

  async deleteProject(id: string): Promise<void> {
    await this.getProject(id);
    await this.projects.delete(id);
  }

  async createProjectRevision(
    id: string,
    scene: ProjectScene = emptyProjectScene(),
  ): Promise<ProjectRevision> {
    await this.getProject(id);
    return this.projects.createRevision(id, asSceneJson(scene));
  }

  async getCurrentRevision(id: string): Promise<ProjectRevision> {
    const project = await this.getProject(id);
    if (!project.currentRevision)
      throw new NotFoundError("Current project revision");
    return project.currentRevision;
  }

  async getRevisionHistory(id: string): Promise<ProjectRevision[]> {
    await this.getProject(id);
    return this.projects.listRevisions(id);
  }

  async getRevision(id: string, revisionId: string): Promise<ProjectRevision> {
    const revision = await this.projects.findRevision(id, revisionId);
    if (!revision) throw new NotFoundError("Project revision");
    return revision;
  }

  /** History is append-only: restoring a version makes a new current revision. */
  async restoreRevision(
    id: string,
    revisionId: string,
  ): Promise<ProjectRevision> {
    const source = await this.getRevision(id, revisionId);
    return this.projects.createRevision(
      id,
      source.scene as Prisma.InputJsonValue,
    );
  }
}
