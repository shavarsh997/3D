"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";

export interface ProjectListItem {
  id: string;
  name: string;
  description: string | null;
  updatedAt: string | Date;
  currentRevision: { version: number } | null;
}

export function ProjectList({
  initialProjects,
}: {
  initialProjects: ProjectListItem[];
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function createProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setError(null);
    const response = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description: description || null }),
    });
    setIsSaving(false);
    if (!response.ok)
      return setError(
        "Could not create project. Check the form and database connection.",
      );
    setName("");
    setDescription("");
    router.refresh();
  }

  async function deleteProject(id: string) {
    if (!window.confirm("Delete this project and all of its revisions?"))
      return;
    const response = await fetch(`/api/projects/${id}`, { method: "DELETE" });
    if (!response.ok) return setError("Could not delete project.");
    router.refresh();
  }

  return (
    <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_20rem]">
      <section>
        <h2 className="mb-4 text-lg font-semibold">Your projects</h2>
        {initialProjects.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-300 p-8 text-sm text-slate-500">
            No projects yet. Create the first one to establish revision 1.
          </p>
        ) : (
          <ul className="space-y-3">
            {initialProjects.map((project) => (
              <li
                key={project.id}
                className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
              >
                <Link
                  href={`/projects/${project.id}`}
                  className="min-w-0 hover:underline"
                >
                  <div className="truncate font-medium">{project.name}</div>
                  <div className="mt-1 truncate text-sm text-slate-500">
                    {project.description || "No description"}
                  </div>
                  <div className="mt-2 text-xs text-slate-400">
                    Revision {project.currentRevision?.version ?? "—"} · updated{" "}
                    {new Date(project.updatedAt).toLocaleDateString()}
                  </div>
                </Link>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => deleteProject(project.id)}
                >
                  Delete
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="h-fit rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold">New project</h2>
        <form className="mt-4 space-y-3" onSubmit={createProject}>
          <input
            required
            maxLength={120}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Project name"
            className="h-10 w-full rounded-md border border-slate-300 px-3"
          />
          <textarea
            maxLength={2000}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Description (optional)"
            className="min-h-24 w-full rounded-md border border-slate-300 p-3"
          />
          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
          <Button type="submit" disabled={isSaving}>
            {isSaving ? "Creating…" : "Create project"}
          </Button>
        </form>
      </section>
    </div>
  );
}
