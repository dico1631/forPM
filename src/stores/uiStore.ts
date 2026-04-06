"use client";

import { create } from "zustand";

type ViewMode = "grid" | "tree" | "gantt";

interface UIState {
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  isProjectFormModalOpen: boolean;
  selectedProjectId: string | null;
  openProjectFormModal: (id?: string) => void;
  closeProjectFormModal: () => void;
  isDependencyModalOpen: boolean;
  selectedWBSItemId: string | null;
  openDependencyModal: (itemId: string) => void;
  closeDependencyModal: () => void;
  isProjectMemberModalOpen: boolean;
  openProjectMemberModal: () => void;
  closeProjectMemberModal: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  viewMode: "grid",
  setViewMode: (mode) => set({ viewMode: mode }),
  isProjectFormModalOpen: false,
  selectedProjectId: null,
  openProjectFormModal: (id) => set({ isProjectFormModalOpen: true, selectedProjectId: id ?? null }),
  closeProjectFormModal: () => set({ isProjectFormModalOpen: false, selectedProjectId: null }),
  isDependencyModalOpen: false,
  selectedWBSItemId: null,
  openDependencyModal: (itemId) => set({ isDependencyModalOpen: true, selectedWBSItemId: itemId }),
  closeDependencyModal: () => set({ isDependencyModalOpen: false, selectedWBSItemId: null }),
  isProjectMemberModalOpen: false,
  openProjectMemberModal: () => set({ isProjectMemberModalOpen: true }),
  closeProjectMemberModal: () => set({ isProjectMemberModalOpen: false }),
}));
