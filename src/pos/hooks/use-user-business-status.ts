"use client";

import { create } from "zustand";
import { persist, StorageValue } from "zustand/middleware";
import { get, set, del } from "idb-keyval";
import { checkUserBusinessStatusAction } from "@/pos/actions/check-user-business-status";

interface BusinessStatusState {
  has_business: boolean;
  has_employee: boolean;
  business_id: string | null;
  employee_id: string | null;
  isLoaded: boolean;
  lastFetched: number | null;
  _hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
  setStatus: (payload: Partial<BusinessStatusState>) => void;
  fetchStatus: (forceRefresh?: boolean) => Promise<void>;
  reset: () => void;
}

export const useUserBusinessStatus = create<BusinessStatusState>()(
  persist(
    (set, get) => ({
      has_business: false,
      has_employee: false,
      business_id: null,
      employee_id: null,
      isLoaded: false,
      lastFetched: null,
      _hasHydrated: false,

      setHasHydrated: (state) => set({ _hasHydrated: state }),

      setStatus: (payload) => set((state) => ({ ...state, ...payload })),

      fetchStatus: async (forceRefresh = false) => {
        const { isLoaded, lastFetched } = get();
        const now = Date.now();
        const stale = !lastFetched || now - lastFetched > 1000 * 60 * 10;

        if (isLoaded && !forceRefresh && !stale) return;

        try {
          const { data, error } = await checkUserBusinessStatusAction();
          if (error) {
            set({ isLoaded: true, lastFetched: now });
            return;
          }
          set({
            has_business: !!data?.has_business,
            has_employee: !!data?.has_employee,
            business_id: data?.business_id || null,
            employee_id: data?.employee_id || null,
            isLoaded: true,
            lastFetched: now,
          });
        } catch {
          set({ isLoaded: true, lastFetched: now });
        }
      },

      reset: () =>
        set({
          has_business: false,
          has_employee: false,
          business_id: null,
          employee_id: null,
          isLoaded: false,
          lastFetched: null,
        }),
    }),
    {
      name: "user-business-status",
      storage: {
        getItem: async (name) => {
          const value = await get<StorageValue<BusinessStatusState>>(name);
          return value || null;
        },
        setItem: async (name, value) => {
          await set(name, value);
        },
        removeItem: async (name) => {
          await del(name);
        },
      },
      partialize: (state) =>
        ({
          has_business: state.has_business,
          has_employee: state.has_employee,
          business_id: state.business_id,
          employee_id: state.employee_id,
          isLoaded: state.isLoaded,
          lastFetched: state.lastFetched,
        }) as BusinessStatusState,
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
