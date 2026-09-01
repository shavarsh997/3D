"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { ProjectScene } from "@/domain/scene/types";
import { importSceneFile, parseSceneText } from "@/features/three/importers/scene-importer";
import { ApartmentViewer } from "./ApartmentViewer";

export function ThreeDemoClient() {
  const [scene, setScene] = useState<ProjectScene | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setIsImporting(true);
    setError(null);
    try {
      setScene(await importSceneFile(file));
    } catch (importError) {
      setScene(null);
      setError(
        importError instanceof Error
          ? importError.message
          : "The scene could not be imported.",
      );
    } finally {
      setIsImporting(false);
    }
  }

  async function loadDemo(path: string, filename: string) {
    setIsImporting(true);
    setError(null);
    try {
      const response = await fetch(path);
      if (!response.ok) throw new Error("The complex demo file is unavailable.");
      setScene(parseSceneText(await response.text(), filename));
    } catch (loadError) {
      setScene(null);
      setError(loadError instanceof Error ? loadError.message : "The demo could not be loaded.");
    } finally {
      setIsImporting(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-3xl font-bold tracking-tight">3D Apartment Demo</h1>
        <p className="mt-2 max-w-2xl text-slate-600">
          Import one ProjectScene JSON object or the first non-empty line of a
          JSONL file. The renderer compiles validated domain data; it never
          edits the scene itself.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <label className="inline-flex h-10 cursor-pointer items-center justify-center rounded-md bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-700">
            {isImporting ? "Importing…" : "Import JSON / JSONL"}
            <input
              className="sr-only"
              type="file"
              accept=".json,.jsonl,application/json,application/x-ndjson"
              disabled={isImporting}
              onChange={handleFileChange}
            />
          </label>
          <a
            href="/demo-apartment-threejs.jsonl"
            download
            className="text-sm text-slate-700 underline underline-offset-4"
          >
            Download sample JSONL
          </a>
          <Button type="button" variant="outline" onClick={() => loadDemo("/complex-apartment-full-quantities-demo.json", "complex-apartment-full-quantities-demo.json")} disabled={isImporting}>
            Open complex renovation demo
          </Button>
          <Button type="button" variant="outline" onClick={() => loadDemo("/apartment-plan-from-photo-corrected.json", "apartment-plan-from-photo-corrected.json")} disabled={isImporting}>
            Open corrected photo-plan
          </Button>
          <a href="/complex-apartment-full-quantities-demo.json" download className="text-sm text-slate-700 underline underline-offset-4">
            Download complex demo
          </a>
          <a href="/apartment-plan-from-photo-corrected.json" download className="text-sm text-slate-700 underline underline-offset-4">
            Download corrected photo-plan
          </a>
        </div>
        {error && (
          <p
            role="alert"
            className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-800"
          >
            {error}
          </p>
        )}
      </section>
      {scene && <ApartmentViewer projectScene={scene} />}
    </div>
  );
}
