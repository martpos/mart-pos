"use client";

import { create } from "zustand";
import { persist, StorageValue } from "zustand/middleware";
import { get, set, del } from "idb-keyval";
import { getStoresAction } from "@features/stores";
import { getActiveStoreSessionAction } from "@features/stores";
import { clearActiveStoreSessionAction } from "@features/stores";
import { setActiveStoreSessionAction } from "@features/stores";
import { getStoreByIdAction } from "@features/stores";
import { isIgnorableNavigationError } from "@/lib/errors/is-ignorable-navigation-error";
import { appLogger } from "@/lib/observability/logger";

export interface StoreData {
  id: string;
  name: string;
  logo_url: string;
  country?: string | null;
  city?: string | null;
  address?: string | null;
  phone?: string | null;
  timezone?: string | null;
  locale?: string | null;
  postal_code?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  currency_code?: string | null;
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
  setActiveStoreLocal: (store: StoreData) => void;
  updateActiveStore: (patch: Partial<StoreData>) => void;
  setHasHydrated: (state: boolean) => void;
  fetchStores: (forceRefresh?: boolean) => Promise<void>;
  hydrateFromCookie: () => Promise<boolean>;
  refreshActiveStoreFromServer: () => Promise<void>;
}

function toActiveStoreSessionPayload(store: StoreData) {
  return {
    id: store.id,
    name: store.name,
    logo_url: store.logo_url,
    country: store.country ?? null,
    city: store.city ?? null,
    address: store.address ?? null,
    phone: store.phone ?? null,
    timezone: store.timezone ?? null,
    locale: store.locale ?? null,
    postal_code: store.postal_code ?? null,
    latitude: store.latitude ?? null,
    longitude: store.longitude ?? null,
    currency_code: store.currency_code ?? null,
    is_active: store.is_active,
    is_owner: store.is_owner,
    name_employee: store.name_employee,
    employee_id: store.employee_id,
    employee_role: store.employee_role,
    requieres_pin_cash_register: store.requieres_pin_cash_register,
  };
}

function resolvePreferredActiveStore(
  stores: StoreData[],
  currentActiveStoreId?: string | null,
) {
  if (!stores.length) return null;
  if (currentActiveStoreId) {
    return stores.find((store) => store.id === currentActiveStoreId) ?? null;
  }
  if (stores.length === 1) {
    return stores[0] ?? null;
  }
  return null;
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      stores: [],
      activeStore: null,
      isLoaded: false,
      _hasHydrated: false,

      setHasHydrated: (state) => set({ _hasHydrated: state }),

      hydrateFromCookie: async () => {
        const { data: activeFromCookie } = await getActiveStoreSessionAction();
        if (activeFromCookie?.id) {
          set((state) => ({
            activeStore: activeFromCookie as StoreData,
            isLoaded: true,
            stores: state.stores.length
              ? state.stores
              : [activeFromCookie as StoreData],
          }));
          return true;
        }
        return false;
      },

      fetchStores: async (forceRefresh = false) => {
        if (get().isLoaded && !forceRefresh) return;

        try {
          const fetchedStores = await getStoresAction();

          const list = fetchedStores.data as StoreData[];
          if (!list?.length) {
            await clearActiveStoreSessionAction();
            get().setStores([]);
            return;
          }

          const { data: activeFromCookie } =
            await getActiveStoreSessionAction();
          const nextActive = resolvePreferredActiveStore(
            list,
            activeFromCookie?.id ?? null,
          );
          set({
            stores: list,
            isLoaded: true,
            activeStore: nextActive,
          });

          if (nextActive) {
            await setActiveStoreSessionAction(
              toActiveStoreSessionPayload(nextActive),
            );
            return;
          }

          await clearActiveStoreSessionAction();
          return;
        } catch (error) {
          if (!isIgnorableNavigationError(error)) {
            appLogger.error("STORES", "fetch stores failed", {
              error,
            });
          }
          set({ isLoaded: true });
        }
      },

      setStores: (fetchedStores) => {
        const currentActive = get().activeStore;
        const updatedActive = resolvePreferredActiveStore(
          fetchedStores,
          currentActive?.id ?? null,
        );

        set({
          stores: fetchedStores,
          isLoaded: true,
          activeStore: updatedActive,
        });

        if (updatedActive) {
          setActiveStoreSessionAction(toActiveStoreSessionPayload(updatedActive));
          return;
        }

        clearActiveStoreSessionAction();
      },

      setActiveStore: (store) => {
        const current = get().activeStore;
        if (current?.id === store.id) return;
        set({ activeStore: store });
        setActiveStoreSessionAction(toActiveStoreSessionPayload(store));
      },
      setActiveStoreLocal: (store) => {
        const current = get().activeStore;
        if (current?.id === store.id) return;
        set((state) => ({
          activeStore: store,
          isLoaded: true,
          stores: state.stores.length ? state.stores : [store],
        }));
      },
      updateActiveStore: (patch) =>
        set((state) => {
          if (!state.activeStore) {
            return {
              activeStore: state.activeStore,
              stores: state.stores,
            };
          }

          const nextActiveStore = {
            ...state.activeStore,
            ...patch,
          } as StoreData;

          void setActiveStoreSessionAction(
            toActiveStoreSessionPayload(nextActiveStore),
          );

          return {
            activeStore: nextActiveStore,
            stores: state.stores.map((store) =>
              store.id === nextActiveStore.id
                ? { ...store, ...patch }
                : store,
            ),
          };
        }),

      refreshActiveStoreFromServer: async () => {
        const current = get().activeStore;
        if (!current?.id) return;

        try {
          const { data, error } = await getStoreByIdAction(current.id);
          if (error || !data) {
            await get().fetchStores(true);
            return;
          }
          const latest = (Array.isArray(data) ? data[0] : data) as
            | StoreData
            | undefined;
          if (!latest?.id) {
            await get().fetchStores(true);
            return;
          }

          set((state) => ({
            activeStore: { ...state.activeStore, ...latest } as StoreData,
            stores: state.stores.some((store) => store.id === latest.id)
              ? state.stores.map((store) =>
                  store.id === latest.id ? { ...store, ...latest } : store,
                )
              : [...state.stores, latest],
          }));

          await setActiveStoreSessionAction(toActiveStoreSessionPayload(latest));
        } catch (error) {
          if (!isIgnorableNavigationError(error)) {
            appLogger.error("STORES", "refresh active store failed", {
              storeId: current.id,
              error,
            });
          }
        }
      },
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
