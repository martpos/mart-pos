"use client";

import { create } from "zustand";
import { persist, StorageValue } from "zustand/middleware";
import { del, get, set as idbSet } from "idb-keyval";
import { v4 as uuidv4 } from "uuid";
import { addStockAction } from "@/actions/product/update-product";
import { useStoreEnvironment } from "./use-store-environment";
import { FiscalEnvironment } from "@/lib/fiscal/environment";

export type StockSyncStatus = "pending" | "failed" | "synced";

export interface PendingStockUpdate {
  id: string;
  productId: string;
  storeId: string;
  environment: FiscalEnvironment;
  employeeId: string;
  qty: number;
  cost: number;
  expirationDate: string | null;
  status: StockSyncStatus;
  createdAt: string;
  error?: string | null;
}

interface POSStockSyncState {
  pending: PendingStockUpdate[];
  addPending: (
    input: Omit<
      PendingStockUpdate,
      "id" | "status" | "createdAt" | "environment"
    >,
  ) => string;
  updatePending: (id: string, patch: Partial<PendingStockUpdate>) => void;
  removePending: (id: string) => void;
  syncPending: (storeId: string, productId?: string) => Promise<void>;
  clearAll: () => Promise<void>;
}

export const usePOSStockSync = create<POSStockSyncState>()(
  persist(
    (set, get) => ({
      pending: [],

      addPending: (input) => {
        const id = uuidv4();
        const environment = useStoreEnvironment
          .getState()
          .getEnvironment(input.storeId);
        const next: PendingStockUpdate = {
          id,
          productId: input.productId,
          storeId: input.storeId,
          environment,
          qty: input.qty,
          cost: input.cost,
          expirationDate: input.expirationDate,
          status: "pending",
          createdAt: new Date().toISOString(),
          error: null,
          employeeId: input.employeeId,
        };
        set((state) => ({ pending: [next, ...state.pending].slice(0, 200) }));
        return id;
      },

      updatePending: (id, patch) =>
        set((state) => ({
          pending: state.pending.map((p) =>
            p.id === id ? { ...p, ...patch } : p,
          ),
        })),

      removePending: (id) =>
        set((state) => ({
          pending: state.pending.filter((p) => p.id !== id),
        })),

      syncPending: async (storeId, productId) => {
        const environment = useStoreEnvironment
          .getState()
          .getEnvironment(storeId);
        const list = get().pending.filter(
          (p) =>
            p.storeId === storeId &&
            p.environment === environment &&
            (p.status === "pending" || p.status === "failed") &&
            (!productId || p.productId === productId),
        );

        for (const item of list) {
          try {
            if (!item.employeeId) {
              get().updatePending(item.id, {
                status: "failed",
                error: "missing_employee_id",
              });
              continue;
            }

            if (typeof navigator !== "undefined" && !navigator.onLine) {
              get().updatePending(item.id, { status: "pending" });
              continue;
            }

            const result = await addStockAction({
              product_id: item.productId,
              store_id: item.storeId,
              environment: item.environment,
              qty: item.qty,
              cost: item.cost,
              has_expiration: !!item.expirationDate,
              expiration_date: item.expirationDate,
              employee_id: item.employeeId,
            });

            if (result.error) throw result.error;

            get().removePending(item.id);
          } catch (error: any) {
            get().updatePending(item.id, {
              status: "failed",
              error: error?.message || "sync_failed",
            });
          }
        }
      },

      clearAll: async () => {
        set({ pending: [] });
        await del("pos-stock-sync");
      },
    }),
    {
      name: "pos-stock-sync",
      storage: {
        getItem: async (name) =>
          (await get<StorageValue<POSStockSyncState>>(name)) || null,
        setItem: async (name, value) => await idbSet(name, value),
        removeItem: async (name) => await del(name),
      },
      partialize: (state: POSStockSyncState) => ({
        pending: state.pending,
      }),
    },
  ),
);
