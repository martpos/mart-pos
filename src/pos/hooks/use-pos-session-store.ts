"use client";

import { create } from "zustand";
import { persist, StorageValue } from "zustand/middleware";
import { del, get, set as idbSet } from "idb-keyval";

interface PosSessionState {
  sessionsByKey: Record<string, string>;
  statusByKey: Record<string, "open" | "closed">;
  setSession: (
    storeId: string,
    cashRegisterId: string,
    sessionId: string,
  ) => void;
  setStatus: (
    storeId: string,
    cashRegisterId: string,
    status: "open" | "closed",
  ) => void;
  clearSession: (storeId: string, cashRegisterId: string) => void;
  getSession: (storeId: string, cashRegisterId: string) => string | null;
  getStatus: (
    storeId: string,
    cashRegisterId: string,
  ) => "open" | "closed" | null;
}

function makeKey(storeId: string, cashRegisterId: string) {
  return `${storeId}:${cashRegisterId}`;
}

export const usePOSSessionStore = create<PosSessionState>()(
  persist(
    (set, get) => ({
      sessionsByKey: {},
      statusByKey: {},

      setSession: (storeId, cashRegisterId, sessionId) =>
        set((state) => ({
          sessionsByKey: {
            ...state.sessionsByKey,
            [makeKey(storeId, cashRegisterId)]: sessionId,
          },
        })),

      setStatus: (storeId, cashRegisterId, status) =>
        set((state) => ({
          statusByKey: {
            ...state.statusByKey,
            [makeKey(storeId, cashRegisterId)]: status,
          },
        })),

      clearSession: (storeId, cashRegisterId) =>
        set((state) => {
          const key = makeKey(storeId, cashRegisterId);
          const { [key]: _, ...rest } = state.sessionsByKey;
          const { [key]: __, ...restStatus } = state.statusByKey;
          return { sessionsByKey: rest, statusByKey: restStatus };
        }),

      getSession: (storeId, cashRegisterId) =>
        get().sessionsByKey[makeKey(storeId, cashRegisterId)] || null,

      getStatus: (storeId, cashRegisterId) =>
        get().statusByKey[makeKey(storeId, cashRegisterId)] || null,
    }),
    {
      name: "pos-sessions",
      storage: {
        getItem: async (name) =>
          (await get<StorageValue<PosSessionState>>(name)) || null,
        setItem: async (name, value) => await idbSet(name, value),
        removeItem: async (name) => await del(name),
      },
      partialize: (state: PosSessionState) => ({
        sessionsByKey: state.sessionsByKey,
        statusByKey: state.statusByKey,
      }),
    },
  ),
);
