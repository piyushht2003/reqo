import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type RailSection = 'collections' | 'history' | 'environments' | 'settings';
export type SplitOrientation = 'horizontal' | 'vertical';

interface WorkspaceState {
  activeRail: RailSection;
  sidebarCollapsed: boolean;
  sidebarWidth: number;
  splitOrientation: SplitOrientation;
  splitRatio: number; // 0.2 to 0.8 (request panel share)
  activeWorkspaceName: string;
  activeEnvironmentId: string | null;
  setActiveRail: (section: RailSection) => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setSidebarWidth: (width: number) => void;
  setSplitOrientation: (orientation: SplitOrientation) => void;
  toggleSplitOrientation: () => void;
  setSplitRatio: (ratio: number) => void;
  setActiveEnvironmentId: (id: string | null) => void;
}

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set) => ({
      activeRail: 'collections',
      sidebarCollapsed: false,
      sidebarWidth: 296,
      splitOrientation: 'vertical',
      splitRatio: 0.48,
      activeWorkspaceName: 'Personal workspace',
      activeEnvironmentId: 'env-dev',
      setActiveRail: (section) =>
        set((state) => ({
          activeRail: section,
          sidebarCollapsed: state.activeRail === section ? !state.sidebarCollapsed : false,
        })),
      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
      setSidebarWidth: (width) => set({ sidebarWidth: Math.min(460, Math.max(200, width)) }),
      setSplitOrientation: (orientation) => set({ splitOrientation: orientation }),
      toggleSplitOrientation: () =>
        set((state) => ({
          splitOrientation: state.splitOrientation === 'vertical' ? 'horizontal' : 'vertical',
        })),
      setSplitRatio: (ratio) => set({ splitRatio: Math.min(0.8, Math.max(0.2, ratio)) }),
      setActiveEnvironmentId: (id) => set({ activeEnvironmentId: id }),
    }),
    {
      name: 'reqo.ui.v1',
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        sidebarWidth: state.sidebarWidth,
        splitOrientation: state.splitOrientation,
        splitRatio: state.splitRatio,
        activeEnvironmentId: state.activeEnvironmentId,
      }),
    },
  ),
);
