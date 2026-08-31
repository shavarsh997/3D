import { ProjectList } from "@/features/projects/project-list";
import { ProjectService } from "@/server/services/project-service";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const projects = await new ProjectService().listProjects();
  return (
    <>
      <h1 className="mb-2 text-3xl font-bold tracking-tight">Dashboard</h1>
      <p className="mb-8 text-slate-600">
        A minimal project and scene-revision foundation.
      </p>
      <ProjectList initialProjects={projects} />
    </>
  );
}
