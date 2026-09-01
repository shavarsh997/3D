"use client";

import { Html } from "@react-three/drei";
import type {
  CompiledScene,
  CompiledBeam,
  CompiledColumn,
  CompiledRoom,
  CompiledWall,
} from "@/features/three/geometry/types";
import { useThreeSelectionStore } from "@/features/three/interaction/selection";
import { FloorRenderer } from "./FloorRenderer";
import { SceneLights } from "./SceneLights";
import type { SceneVisibility } from "./sceneVisibility";

interface ApartmentSceneProps {
  scene: CompiledScene;
  debug: boolean;
  visibility: SceneVisibility;
}

function DebugHelpers({ scene }: { scene: CompiledScene }) {
  const gridSize =
    Math.max(scene.bounds?.size[0] ?? 0, scene.bounds?.size[2] ?? 0, 10) + 4;
  return (
    <>
      <axesHelper args={[2]} />
      <gridHelper
        args={[
          gridSize,
          Math.max(Math.ceil(gridSize), 10),
          "#94a3b8",
          "#cbd5e1",
        ]}
      />
      {scene.floors
        .flatMap((floor) => floor.walls)
        .map((wall) => (
          <Html
            key={`debug-${wall.id}`}
            position={wall.position}
            center
            distanceFactor={10}
            style={{
              pointerEvents: "none",
              color: "#334155",
              fontSize: "10px",
              whiteSpace: "nowrap",
            }}
          >
            {wall.id}
          </Html>
        ))}
    </>
  );
}

export function ApartmentScene({ scene, debug, visibility }: ApartmentSceneProps) {
  const selectedEntityId = useThreeSelectionStore(
    (state) => state.selectedEntityId,
  );
  const select = useThreeSelectionStore((state) => state.select);
  const clear = useThreeSelectionStore((state) => state.clear);
  const selectWall = (wall: CompiledWall) => select(wall.id, "wall");
  const selectRoom = (room: CompiledRoom) => select(room.id, "room");
  const selectColumn = (column: CompiledColumn) => select(column.id, "column");
  const selectBeam = (beam: CompiledBeam) => select(beam.id, "beam");
  return (
    <>
      <color attach="background" args={["#e2e8f0"]} />
      <fog attach="fog" args={["#e2e8f0", 25, 100]} />
      <SceneLights />
      {scene.floors.map((floor) => (
        <FloorRenderer
          key={floor.id}
          floor={floor}
          selectedWallId={selectedEntityId}
          onSelectWall={selectWall}
          onSelectRoom={selectRoom}
          onSelectOpening={(id) => select(id, "opening")}
          onSelectColumn={selectColumn}
          onSelectBeam={selectBeam}
          selectedEntityId={selectedEntityId}
          visibility={visibility}
        />
      ))}
      {debug && <DebugHelpers scene={scene} />}
      <mesh visible={false} onClick={clear} />
    </>
  );
}
