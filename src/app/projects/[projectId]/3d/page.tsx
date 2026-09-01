import Link from "next/link";
import { notFound } from "next/navigation";
import { ApartmentViewer } from "@/features/three/components/ApartmentViewer";
import { hydrateProjectScene } from "@/features/three/geometry/hydrateProjectScene";
import { AppError } from "@/server/errors/app-error";
import { ProjectService } from "@/server/services/project-service";

export const dynamic = "force-dynamic";

export default async function ProjectThreeDPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  let id: string;
  let project: Awaited<ReturnType<ProjectService["getProject"]>>;
  let revision: Awaited<ReturnType<ProjectService["getCurrentRevision"]>>;
  let scene: ReturnType<typeof hydrateProjectScene>;
  try {
    id = (await params).projectId;
    const service = new ProjectService();
    [project, revision] = await Promise.all([
      service.getProject(id),
      service.getCurrentRevision(id),
    ]);
    scene = hydrateProjectScene(revision.scene, project);
  } catch (error) {
    if (error instanceof AppError && error.status === 404) notFound();
    throw error;
  }
  return (
    <div className="space-y-6">
      <div>
        <Link
          href={`/projects/${id}`}
          className="text-sm text-slate-600 underline underline-offset-4"
        >
          ← Back to project
        </Link>
        <h1 className="mt-3 text-3xl font-bold tracking-tight">
          {project.name} — 3D
        </h1>
        <p className="mt-1 text-slate-600">
          Rendering current revision {revision.version}.
        </p>
      </div>
      <ApartmentViewer projectScene={scene} />
    </div>
  );
}
