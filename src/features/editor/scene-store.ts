"use client";

import { create } from "zustand";
import { emptyProjectScene, type ProjectScene } from "@/domain/scene/types";

interface SceneStore {
  scene: ProjectScene;
  selectedEntityId: string | null;
  isDirty: boolean;
  setScene: (scene: ProjectScene) => void;
  updateScene: (update: (scene: ProjectScene) => ProjectScene) => void;
  resetScene: () => void;
  setSelectedEntityId: (id: string | null) => void;
}

/** State boundary reserved for the future editor; no rendering or CAD commands live here. */
export const useSceneStore = create<SceneStore>((set) => ({
  scene: emptyProjectScene(),
  selectedEntityId: null,
  isDirty: false,
  setScene: (scene) => set({ scene, isDirty: false }),
  updateScene: (update) =>
    set((state) => ({ scene: update(state.scene), isDirty: true })),
  resetScene: () =>
    set({ scene: emptyProjectScene(), selectedEntityId: null, isDirty: false }),
  setSelectedEntityId: (selectedEntityId) => set({ selectedEntityId }),
}));
