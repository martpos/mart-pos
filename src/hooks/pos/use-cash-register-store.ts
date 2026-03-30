"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { get, set, del } from "idb-keyval";
import type { FiscalEnvironment } from "@/lib/fiscal/environment";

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

export function getCashSessionKey(
  storeId: string,
  cashRegisterId: string,
  environment: FiscalEnvironment = "sandbox",
) {
  return `${storeId}:${cashRegisterId}:${environment}`;
}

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
    environment: FiscalEnvironment,
    status: CashSessionStatus,
    sessionId: string | null,
    openedAt?: string | null,
  ) => void;
  getSession: (
    storeId: string,
    cashRegisterId: string,
    environment: FiscalEnvironment,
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

      setSession: (
        storeId,
        cashRegisterId,
        environment,
        status,
        sessionId,
        openedAt,
      ) =>
        set((state) => {
          const key = getCashSessionKey(storeId, cashRegisterId, environment);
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

      getSession: (storeId, cashRegisterId, environment) =>
        get().sessionsByKey[
          getCashSessionKey(storeId, cashRegisterId, environment)
        ] ?? null,
    }),
    {
      name: "cash-register-session",
      storage: createJSONStorage(() => idbStorage),
      onRehydrateStorage: () => (state) => state?.setHasHydrated(true),
    },
  ),
);
