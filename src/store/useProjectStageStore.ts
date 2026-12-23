import { create } from "zustand";
import { projectsFor, type ProjectFilter } from "@/src/data/projects";

interface ProjectStageState {
  activeFilter: ProjectFilter;
  activeIndex: number;
  selectedProjectId: string | null;
  isTransitioning: boolean;
  setFilter: (filter: ProjectFilter) => void;
  setActiveIndex: (index: number) => void;
  openProject: (id: string) => void;
  closeProject: () => void;
  finishTransition: () => void;
}

export const useProjectStageStore = create<ProjectStageState>()((set, get) => ({
  activeFilter: "Featured",
  activeIndex: 0,
  selectedProjectId: null,
  isTransitioning: false,

  setFilter: (filter) => {
    if (filter === get().activeFilter || get().selectedProjectId) return;
    set({ activeFilter: filter, activeIndex: 0, isTransitioning: true });
  },
  setActiveIndex: (index) => {
    if (get().selectedProjectId || !Number.isFinite(index)) return;
    const count = projectsFor(get().activeFilter).length;
    set({ activeIndex: ((Math.round(index) % count) + count) % count });
  },
  openProject: (id) => {
    const index = projectsFor(get().activeFilter).findIndex((p) => p.id === id);
    if (index < 0 || get().selectedProjectId) return;
    set({ activeIndex: index, selectedProjectId: id, isTransitioning: true });
  },
  closeProject: () => {
    if (get().selectedProjectId) set({ selectedProjectId: null, isTransitioning: true });
  },
  finishTransition: () => set({ isTransitioning: false }),
}));
