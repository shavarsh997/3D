"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface Revision {
  id: string;
  version: number;
  createdAt: string | Date;
}
interface ProjectDetailProps {
  project: {
    id: string;
    name: string;
    description: string | null;
    updatedAt: string | Date;
    currentRevision: Revision | null;
  };
  revisions: Revision[];
}

export function ProjectDetail({ project, revisions }: ProjectDetailProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function request(url: string) {
    setBusy(true);
    setError(null);
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });
    setBusy(false);
    if (!response.ok) return setError("The revision operation failed.");
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-medium text-slate-500">Project</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">
          {project.name}
        </h1>
        <p className="mt-3 max-w-2xl text-slate-600">
          {project.description || "No description"}
        </p>
        <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-slate-500">Last updated</dt>
            <dd className="mt-1 font-medium">
              {new Date(project.updatedAt).toLocaleString()}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Current revision</dt>
            <dd className="mt-1 font-medium">
              {project.currentRevision
                ? `Revision ${project.currentRevision.version}`
                : "None"}
            </dd>
          </div>
        </dl>
      </section>
      <Link
        href={`/projects/${project.id}/3d`}
        className="inline-flex h-10 items-center rounded-md bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-700"
      >
        Open 3D view
      </Link>
      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-semibold">Revision history</h2>
            <p className="mt-1 text-sm text-slate-500">
              Every save is immutable. Restoring a revision creates a new
              version.
            </p>
          </div>
          <Button
            disabled={busy}
            onClick={() => request(`/api/projects/${project.id}/revisions`)}
          >
            Create test revision
          </Button>
        </div>
        {error && (
          <p role="alert" className="mt-4 text-sm text-red-700">
            {error}
          </p>
        )}
        <ol className="mt-5 divide-y divide-slate-200 border-y border-slate-200">
          {revisions.map((revision) => (
            <li
              key={revision.id}
              className="flex items-center justify-between gap-4 py-4"
            >
              <div>
                <span className="font-medium">Revision {revision.version}</span>
                {project.currentRevision?.id === revision.id && (
                  <span className="ml-2 rounded bg-emerald-100 px-2 py-0.5 text-xs text-emerald-800">
                    Current
                  </span>
                )}
                <p className="mt-1 text-sm text-slate-500">
                  Created {new Date(revision.createdAt).toLocaleString()}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                disabled={busy || project.currentRevision?.id === revision.id}
                onClick={() =>
                  request(
                    `/api/projects/${project.id}/revisions/${revision.id}/restore`,
                  )
                }
              >
                Restore
              </Button>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
