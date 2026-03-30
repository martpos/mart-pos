"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  FiscalEnvironment,
  normalizeFiscalEnvironment,
} from "@/lib/fiscal/environment";

interface StoreEnvironmentState {
  environmentByStore: Record<string, FiscalEnvironment>;
  _hasHydrated: boolean;
  getEnvironment: (storeId?: string | null) => FiscalEnvironment;
  setEnvironment: (
    storeId: string,
    environment: FiscalEnvironment,
  ) => void;
  setHasHydrated: (value: boolean) => void;
}

export const useStoreEnvironment = create<StoreEnvironmentState>()(
  persist(
    (set, get) => ({
      environmentByStore: {},
      _hasHydrated: false,
      setHasHydrated: (value) => set({ _hasHydrated: value }),
      getEnvironment: (storeId) => {
        if (!storeId) return "sandbox";
        return normalizeFiscalEnvironment(get().environmentByStore[storeId]);
      },
      setEnvironment: (storeId, environment) =>
        set((state) => ({
          environmentByStore: {
            ...state.environmentByStore,
            [storeId]: normalizeFiscalEnvironment(environment),
          },
        })),
    }),
    {
      name: "store-environment",
      partialize: (state) => ({
        environmentByStore: state.environmentByStore,
      }),
      onRehydrateStorage: () => (state) => state?.setHasHydrated(true),
    },
  ),
);

export function useActiveStoreEnvironment(storeId?: string | null) {
  const hasHydrated = useStoreEnvironment((state) => state._hasHydrated);
  const environment = useStoreEnvironment((state) =>
    state.getEnvironment(storeId),
  );
  const setStoreEnvironment = useStoreEnvironment(
    (state) => state.setEnvironment,
  );

  return {
    environment: hasHydrated ? environment : "sandbox",
    hasHydrated,
    setEnvironment: (next: FiscalEnvironment) => {
      if (!storeId) return;
      setStoreEnvironment(storeId, next);
    },
  };
}
