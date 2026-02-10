"use client";

import { create } from "zustand";
import { persist, StorageValue } from "zustand/middleware";
import { get, set, del } from "idb-keyval";
import { getStoresAction } from "../actions/get-store";

export interface StoreData {
  id: string;
  name: string;
  logo_url: string;
  address?: string | null;
  phone?: string | null;
  is_active: boolean;
  is_owner: boolean;
  name_employee: string;
  employee_id: string;
  employee_role: "owner" | "admin" | "cashier";
  requieres_pin_cash_register: boolean;
}

interface StoreState {
  stores: StoreData[];
  activeStore: StoreData | null;
  isLoaded: boolean;
  _hasHydrated: boolean;
  setStores: (stores: StoreData[]) => void;
  setActiveStore: (store: StoreData) => void;
  updateActiveStore: (patch: Partial<StoreData>) => void;
  setHasHydrated: (state: boolean) => void;
  fetchStores: (forceRefresh?: boolean) => Promise<void>;
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      stores: [],
      activeStore: null,
      isLoaded: false,
      _hasHydrated: false,

      setHasHydrated: (state) => set({ _hasHydrated: state }),

      fetchStores: async (forceRefresh = false) => {
        if (get().isLoaded && !forceRefresh) return;

        try {
          const fetchedStores = await getStoresAction();
          get().setStores(fetchedStores.data as StoreData[]);
        } catch (error) {
          console.error("Error fetching stores in store:", error);
          set({ isLoaded: true });
        }
      },

      setStores: (fetchedStores) => {
        const currentActive = get().activeStore;
        let updatedActive = null;

        if (currentActive) {
          const freshData = fetchedStores.find(
            (s) => s.id === currentActive.id,
          );
          updatedActive = freshData || fetchedStores[0] || null;
        } else {
          updatedActive = fetchedStores[0] || null;
        }

        set({
          stores: fetchedStores,
          isLoaded: true,
          activeStore: updatedActive,
        });
      },

      setActiveStore: (store) => set({ activeStore: store }),
      updateActiveStore: (patch) =>
        set((state) => ({
          activeStore: state.activeStore
            ? { ...state.activeStore, ...patch }
            : state.activeStore,
          stores: state.activeStore
            ? state.stores.map((s) =>
                s.id === state.activeStore?.id ? { ...s, ...patch } : s,
              )
            : state.stores,
        })),
    }),
    {
      name: "stores-database",
      storage: {
        getItem: async (name) => {
          const value = await get<StorageValue<StoreState>>(name);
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
          stores: state.stores,
          activeStore: state.activeStore,
        }) as StoreState,
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
