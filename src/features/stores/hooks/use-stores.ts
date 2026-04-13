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
          if (activeFromCookie?.id) {
            const preferred = list.find(
              (store) => store.id === activeFromCookie.id,
            );
            const nextActive = preferred ?? list[0] ?? null;
            set({
              stores: list,
              isLoaded: true,
              activeStore: nextActive,
            });

            if (nextActive) {
              await setActiveStoreSessionAction({
                id: nextActive.id,
                name: nextActive.name,
                logo_url: nextActive.logo_url,
                country: nextActive.country ?? null,
                city: nextActive.city ?? null,
                address: nextActive.address ?? null,
                phone: nextActive.phone ?? null,
                timezone: nextActive.timezone ?? null,
                locale: nextActive.locale ?? null,
                postal_code: nextActive.postal_code ?? null,
                latitude: nextActive.latitude ?? null,
                longitude: nextActive.longitude ?? null,
                currency_code: nextActive.currency_code ?? null,
                is_active: nextActive.is_active,
                is_owner: nextActive.is_owner,
                name_employee: nextActive.name_employee,
                employee_id: nextActive.employee_id,
                employee_role: nextActive.employee_role,
                requieres_pin_cash_register:
                  nextActive.requieres_pin_cash_register,
              });
            }
            return;
          }

          get().setStores(list);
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

        if (updatedActive) {
          setActiveStoreSessionAction({
            id: updatedActive.id,
            name: updatedActive.name,
            logo_url: updatedActive.logo_url,
            country: updatedActive.country ?? null,
            city: updatedActive.city ?? null,
            address: updatedActive.address ?? null,
            phone: updatedActive.phone ?? null,
            timezone: updatedActive.timezone ?? null,
            locale: updatedActive.locale ?? null,
            postal_code: updatedActive.postal_code ?? null,
            latitude: updatedActive.latitude ?? null,
            longitude: updatedActive.longitude ?? null,
            currency_code: updatedActive.currency_code ?? null,
            is_active: updatedActive.is_active,
            is_owner: updatedActive.is_owner,
            name_employee: updatedActive.name_employee,
            employee_id: updatedActive.employee_id,
            employee_role: updatedActive.employee_role,
            requieres_pin_cash_register:
              updatedActive.requieres_pin_cash_register,
          });
        }
      },

      setActiveStore: (store) => {
        const current = get().activeStore;
        if (current?.id === store.id) return;
        set({ activeStore: store });
        setActiveStoreSessionAction({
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
        });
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

          void setActiveStoreSessionAction({
            id: nextActiveStore.id,
            name: nextActiveStore.name,
            logo_url: nextActiveStore.logo_url,
            country: nextActiveStore.country ?? null,
            city: nextActiveStore.city ?? null,
            address: nextActiveStore.address ?? null,
            phone: nextActiveStore.phone ?? null,
            timezone: nextActiveStore.timezone ?? null,
            locale: nextActiveStore.locale ?? null,
            postal_code: nextActiveStore.postal_code ?? null,
            latitude: nextActiveStore.latitude ?? null,
            longitude: nextActiveStore.longitude ?? null,
            currency_code: nextActiveStore.currency_code ?? null,
            is_active: nextActiveStore.is_active,
            is_owner: nextActiveStore.is_owner,
            name_employee: nextActiveStore.name_employee,
            employee_id: nextActiveStore.employee_id,
            employee_role: nextActiveStore.employee_role,
            requieres_pin_cash_register:
              nextActiveStore.requieres_pin_cash_register,
          });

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

          await setActiveStoreSessionAction({
            id: latest.id,
            name: latest.name,
            logo_url: latest.logo_url,
            country: latest.country ?? null,
            city: latest.city ?? null,
            address: latest.address ?? null,
            phone: latest.phone ?? null,
            is_active: latest.is_active,
            is_owner: latest.is_owner,
            name_employee: latest.name_employee,
            employee_id: latest.employee_id,
            employee_role: latest.employee_role,
            requieres_pin_cash_register:
              latest.requieres_pin_cash_register,
          });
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
