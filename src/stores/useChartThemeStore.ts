import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ChartThemeState {
  activeThemeId: string;
  setActiveThemeId: (id: string) => void;
}

export const useChartThemeStore = create<ChartThemeState>()(
  persist(
    (set) => ({
      activeThemeId: 'soft',
      setActiveThemeId: (id) => set({ activeThemeId: id }),
    }),
    {
      name: 'chart-theme-storage',
    }
  )
);
