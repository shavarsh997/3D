"use client";

import { create } from "zustand";

export type EntityType = "wall" | "room" | "opening" | "column" | "beam";

interface SelectionStore {
  selectedEntityId: string | null;
  selectedEntityType: EntityType | null;
  select: (id: string, type: EntityType) => void;
  clear: () => void;
}

export const useThreeSelectionStore = create<SelectionStore>((set) => ({
  selectedEntityId: null,
  selectedEntityType: null,
  select: (selectedEntityId, selectedEntityType) =>
    set({ selectedEntityId, selectedEntityType }),
  clear: () => set({ selectedEntityId: null, selectedEntityType: null }),
}));
