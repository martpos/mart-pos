"use client";

import { PlanUsageRpcResult } from "@/lib/billing/types";
import { idbStorage } from "@/lib/pos/idb-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface BillingUsageStore {
  usage: PlanUsageRpcResult | null;
  lastSyncedAt: number | null;
  _hasHydrated: boolean;
  setUsage: (usage: PlanUsageRpcResult | null) => void;
  setHasHydrated: (value: boolean) => void;
  clear: () => void;
}

export const useBillingUsageStore = create<BillingUsageStore>()(
  persist(
    (set) => ({
      usage: null,
      lastSyncedAt: null,
      _hasHydrated: false,
      setUsage: (usage) => set({ usage, lastSyncedAt: Date.now() }),
      setHasHydrated: (value) => set({ _hasHydrated: value }),
      clear: () => set({ usage: null, lastSyncedAt: null }),
    }),
    {
      name: "billing-usage-store",
      storage: createJSONStorage(() => idbStorage),
      partialize: (state) => ({
        usage: state.usage,
        lastSyncedAt: state.lastSyncedAt,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
