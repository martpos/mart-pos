"use client";

import { BillingTierRpcResult } from "@/lib/billing/types";
import { idbStorage } from "@/lib/pos/idb-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface BillingPlansStore {
  countryCode: string | null;
  tiers: BillingTierRpcResult[];
  lastSyncedAt: number | null;
  _hasHydrated: boolean;
  setPlans: (countryCode: string, tiers: BillingTierRpcResult[]) => void;
  setHasHydrated: (value: boolean) => void;
  clear: () => void;
}

export const useBillingPlansStore = create<BillingPlansStore>()(
  persist(
    (set) => ({
      countryCode: null,
      tiers: [],
      lastSyncedAt: null,
      _hasHydrated: false,
      setPlans: (countryCode, tiers) =>
        set({ countryCode, tiers, lastSyncedAt: Date.now() }),
      setHasHydrated: (value) => set({ _hasHydrated: value }),
      clear: () => set({ countryCode: null, tiers: [], lastSyncedAt: null }),
    }),
    {
      name: "billing-plans-store",
      storage: createJSONStorage(() => idbStorage),
      partialize: (state) => ({
        countryCode: state.countryCode,
        tiers: state.tiers,
        lastSyncedAt: state.lastSyncedAt,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
