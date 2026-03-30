"use client";

import { create } from "zustand";

interface DashboardState {
  summaries: Record<string, any>;
  trends: Record<string, any[]>;
  setSummary: (
    storeId: string,
    environment: "sandbox" | "production",
    data: any,
  ) => void;
  setTrend: (
    storeId: string,
    environment: "sandbox" | "production",
    range: string,
    data: any[],
  ) => void;
  reset: () => void;
}

export const useDashboard = create<DashboardState>((set) => ({
  summaries: {},
  trends: {},
  setSummary: (storeId, environment, data) =>
    set((state) => ({
      summaries: { ...state.summaries, [`${storeId}:${environment}`]: data },
    })),
  setTrend: (storeId, environment, range, data) =>
    set((state) => ({
      trends: {
        ...state.trends,
        [`${storeId}:${environment}-${range}`]: data,
      },
    })),
  reset: () => set({ summaries: {}, trends: {} }),
}));
