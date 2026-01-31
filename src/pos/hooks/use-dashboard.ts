"use client";

import { create } from "zustand";

interface DashboardState {
  summaries: Record<string, any>;
  trends: Record<string, any[]>;
  setSummary: (storeId: string, data: any) => void;
  setTrend: (storeId: string, range: string, data: any[]) => void;
  reset: () => void;
}

export const useDashboard = create<DashboardState>((set) => ({
  summaries: {},
  trends: {},
  setSummary: (storeId, data) =>
    set((state) => ({
      summaries: { ...state.summaries, [storeId]: data },
    })),
  setTrend: (storeId, range, data) =>
    set((state) => ({
      trends: { ...state.trends, [`${storeId}-${range}`]: data },
    })),
  reset: () => set({ summaries: {}, trends: {} }),
}));
