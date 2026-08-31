import { notFound } from "next/navigation";
import { ProjectDetail } from "@/features/projects/project-detail";
import { ProjectService } from "@/server/services/project-service";
import { AppError } from "@/server/errors/app-error";

export const dynamic = "force-dynamic";

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  let project: Awaited<ReturnType<ProjectService["getProject"]>>;
  let revisions: Awaited<ReturnType<ProjectService["getRevisionHistory"]>>;
  try {
    const id = (await params).projectId;
    const service = new ProjectService();
    [project, revisions] = await Promise.all([
      service.getProject(id),
      service.getRevisionHistory(id),
    ]);
  } catch (error) {
    if (error instanceof AppError && error.status === 404) notFound();
    throw error;
  }
  return <ProjectDetail project={project} revisions={revisions} />;
}
