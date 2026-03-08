"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { get, set, del } from "idb-keyval";

interface SelectedCashRegister {
  id: string;
  name: string;
}

type CashSessionStatus = "open" | "closed" | "unknown";
type CashSessionEntry = {
  status: CashSessionStatus;
  sessionId: string | null;
  openedAt: string | null;
};

interface CashRegisterSessionState {
  selectedRegister: SelectedCashRegister | null;
  sessionsByKey: Record<string, CashSessionEntry>;
  _hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
  setRegister: (register: SelectedCashRegister) => void;
  clearRegister: () => void;
  setSession: (
    storeId: string,
    cashRegisterId: string,
    status: CashSessionStatus,
    sessionId: string | null,
    openedAt?: string | null,
  ) => void;
  getSession: (
    storeId: string,
    cashRegisterId: string,
  ) => CashSessionEntry | null;
}

const idbStorage = {
  getItem: async (name: string) => (await get(name)) || null,
  setItem: async (name: string, value: any) => await set(name, value),
  removeItem: async (name: string) => await del(name),
};

export const useCashRegisterStore = create<CashRegisterSessionState>()(
  persist(
    (set, get) => ({
      selectedRegister: null,
      sessionsByKey: {},
      _hasHydrated: false,

      setHasHydrated: (state) => set({ _hasHydrated: state }),

      setRegister: (register) => set({ selectedRegister: register }),

      clearRegister: () => set({ selectedRegister: null }),

      setSession: (storeId, cashRegisterId, status, sessionId, openedAt) =>
        set((state) => {
          const key = `${storeId}:${cashRegisterId}`;
          const previous = state.sessionsByKey[key];
          const nextOpenedAt =
            status === "open"
              ? openedAt ?? previous?.openedAt ?? new Date().toISOString()
              : null;

          return {
            sessionsByKey: {
              ...state.sessionsByKey,
              [key]: { status, sessionId, openedAt: nextOpenedAt },
            },
          };
        }),

      getSession: (storeId, cashRegisterId) =>
        get().sessionsByKey[`${storeId}:${cashRegisterId}`] ?? null,
    }),
    {
      name: "cash-register-session",
      storage: createJSONStorage(() => idbStorage),
      onRehydrateStorage: () => (state) => state?.setHasHydrated(true),
    },
  ),
);
