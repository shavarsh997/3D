"use client";

import { useEffect, useMemo, useState } from "react";
import type { ProjectScene } from "@/domain/scene/types";
import { calculateProjectMetrics } from "@/domain/quantities/calculateProjectMetrics";
import { compileScene } from "@/features/three/geometry/compileScene";
import { useThreeSelectionStore } from "@/features/three/interaction/selection";
import { Button } from "@/components/ui/button";
import { SceneViewport, type CameraMode } from "./SceneViewport";
import { defaultSceneVisibility, type SceneVisibility } from "./sceneVisibility";

const format = (value: number, digits = 2) => value.toFixed(digits);

export function ApartmentViewer({
  projectScene,
}: {
  projectScene: ProjectScene;
}) {
  const compiledScene = useMemo(
    () => compileScene(projectScene),
    [projectScene],
  );
  const [mode, setMode] = useState<CameraMode>("overview");
  const [debug, setDebug] = useState(false);
  const [visibility, setVisibility] = useState<SceneVisibility>(defaultSceneVisibility);
  const [fitRevision, setFitRevision] = useState(0);
  const selectedEntityId = useThreeSelectionStore(
    (state) => state.selectedEntityId,
  );
  const clearSelection = useThreeSelectionStore((state) => state.clear);
  useEffect(() => clearSelection(), [compiledScene, clearSelection]);
  const metrics = useMemo(() => calculateProjectMetrics(projectScene), [projectScene]);
  const selectedWall =
    compiledScene.floors
      .flatMap((floor) => floor.walls)
      .find((wall) => wall.id === selectedEntityId) ?? null;
  const selectedWallMetrics = metrics.structuralWalls.find((wall) => wall.wallId === selectedEntityId) ?? null;
  const selectedWallSurfaces = metrics.rooms.flatMap((room) => room.wallSurfaces.map((surface) => ({ roomName: room.roomName, ...surface }))).filter((surface) => surface.wallId === selectedEntityId);
  const selectedRoom = metrics.rooms.find((room) => room.roomId === selectedEntityId) ?? null;
  const selectedOpening = projectScene.floors.flatMap((floor) => floor.openings).find((opening) => opening.id === selectedEntityId) ?? null;
  const selectedColumn = projectScene.floors.flatMap((floor) => floor.structural.columns).find((column) => column.id === selectedEntityId) ?? null;
  const selectedBeam = projectScene.floors.flatMap((floor) => floor.structural.beams).find((beam) => beam.id === selectedEntityId) ?? null;
  const setCameraMode = (nextMode: CameraMode) => {
    setMode(nextMode);
    setFitRevision((value) => value + 1);
  };

  if (!compiledScene.bounds)
    return (
      <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-slate-600">
        This ProjectScene contains no vertices to render yet.
      </div>
    );

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <section className="overflow-hidden rounded-xl border border-slate-300 bg-slate-100 shadow-sm">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-3 py-2">
          <Button
            size="sm"
            variant={mode === "overview" ? "default" : "outline"}
            onClick={() => setCameraMode("overview")}
          >
            Overview
          </Button>
          <Button
            size="sm"
            variant={mode === "walk" ? "default" : "outline"}
            onClick={() => setCameraMode("walk")}
          >
            Walk
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setFitRevision((value) => value + 1)}
          >
            Fit View
          </Button>
          <label className="ml-auto flex items-center gap-2 text-xs text-slate-600">
            <input
              type="checkbox"
              checked={debug}
              onChange={(event) => setDebug(event.target.checked)}
            />{" "}
            Debug
          </label>
        </div>
        {mode === "walk" && (
          <p className="border-b border-slate-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            Click inside the scene for mouse look. Use W / A / S / D to move;
            collision is intentionally disabled.
          </p>
        )}
        <div className="h-[62vh] min-h-[28rem] cursor-grab active:cursor-grabbing">
          <SceneViewport
            scene={compiledScene}
            mode={mode}
            fitRevision={fitRevision}
            debug={debug}
            visibility={visibility}
          />
        </div>
      </section>
      <aside className="h-fit rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-semibold">Scene</h2>
        <dl className="mt-3 space-y-2 text-sm">
          <div>
            <dt className="text-slate-500">Project</dt>
            <dd>{compiledScene.project.name}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Rooms / openings</dt>
            <dd>{metrics.rooms.length} / {metrics.totalDoorCount + metrics.totalWindowCount}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Floor finish / walls</dt>
            <dd>{format(metrics.totalFloorNetFinishAreaM2)} m² / {format(metrics.totalWallNetFinishAreaM2)} m²</dd>
          </div>
          <div>
            <dt className="text-slate-500">Floors</dt>
            <dd>{compiledScene.floors.length}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Walls</dt>
            <dd>{compiledScene.wallCount}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Units</dt>
            <dd>mm</dd>
          </div>
        </dl>
        <hr className="my-5 border-slate-200" />
        <h2 className="font-semibold">Visibility</h2>
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-700">
          {(Object.keys(visibility) as (keyof SceneVisibility)[]).map((key) => <label key={key} className="flex items-center gap-1.5"><input type="checkbox" checked={visibility[key]} onChange={(event) => setVisibility((current) => ({ ...current, [key]: event.target.checked }))} />{key}</label>)}
        </div>
        <hr className="my-5 border-slate-200" />
        <h2 className="font-semibold">Inspector</h2>
        {selectedWall ? (
          <dl className="mt-3 space-y-2 text-sm">
            <div>
              <dt className="text-slate-500">Construction</dt>
              <dd>{selectedWall.kind}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Wall ID</dt>
              <dd className="break-all font-mono text-xs">{selectedWall.id}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Length</dt>
              <dd>{selectedWall.length.toFixed(2)} m</dd>
            </div>
            <div>
              <dt className="text-slate-500">Height</dt>
              <dd>{selectedWall.height.toFixed(2)} m</dd>
            </div>
            <div>
              <dt className="text-slate-500">Thickness</dt>
              <dd>{selectedWall.thickness.toFixed(2)} m</dd>
            </div>
            <div>
              <dt className="text-slate-500">Vertices</dt>
              <dd className="font-mono text-xs">
                {selectedWall.startVertexId} → {selectedWall.endVertexId}
              </dd>
            </div>
            {selectedWallMetrics && <div>
              <dt className="text-slate-500">Net structural volume</dt>
              <dd>{format(selectedWallMetrics.netVolumeM3)} m³</dd>
            </div>}
            {selectedWallSurfaces.length > 0 && <div>
              <dt className="text-slate-500">Adjacent finish surfaces</dt>
              <dd>{selectedWallSurfaces.map((surface) => `${surface.roomName}: ${format(surface.netFinishAreaM2)} m²`).join(", ")}</dd>
            </div>}
          </dl>
        ) : selectedRoom ? (
          <dl className="mt-3 space-y-2 text-sm">
            <div><dt className="text-slate-500">Room</dt><dd>{selectedRoom.roomName}</dd></div>
            <div><dt className="text-slate-500">Floor / ceiling</dt><dd>{format(selectedRoom.netFloorFinishAreaM2)} m² / {format(selectedRoom.ceilingAreaM2)} m²</dd></div>
            <div><dt className="text-slate-500">Walls (net)</dt><dd>{format(selectedRoom.wallNetFinishAreaM2)} m²</dd></div>
            <div><dt className="text-slate-500">Baseboard</dt><dd>{format(selectedRoom.baseboardLengthM)} m</dd></div>
            <div><dt className="text-slate-500">Doors / windows</dt><dd>{selectedRoom.doorsCount} / {selectedRoom.windowsCount}</dd></div>
          </dl>
        ) : selectedOpening ? (
          <dl className="mt-3 space-y-2 text-sm"><div><dt className="text-slate-500">Opening</dt><dd>{selectedOpening.type}</dd></div><div><dt className="text-slate-500">Size</dt><dd>{format(selectedOpening.widthMm / 1000)} × {format(selectedOpening.heightMm / 1000)} m</dd></div><div><dt className="text-slate-500">Wall</dt><dd className="font-mono text-xs">{selectedOpening.wallId}</dd></div></dl>
        ) : selectedColumn ? (
          <p className="mt-3 text-sm text-slate-600">Column <span className="font-mono text-xs">{selectedColumn.id}</span>: {format(selectedColumn.widthMm / 1000)} × {format(selectedColumn.depthMm / 1000)} m.</p>
        ) : selectedBeam ? (
          <p className="mt-3 text-sm text-slate-600">Beam <span className="font-mono text-xs">{selectedBeam.id}</span>: {format(selectedBeam.widthMm / 1000)} × {format(selectedBeam.depthMm / 1000)} m.</p>
        ) : (
          <p className="mt-3 text-sm text-slate-500">
            Click a wall, room, opening or structural element to inspect it.
          </p>
        )}
      </aside>
    </div>
  );
}
