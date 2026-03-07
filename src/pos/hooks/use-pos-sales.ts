"use client";

import { create } from "zustand";
import { persist, StorageValue } from "zustand/middleware";
import { del, get, set as idbSet } from "idb-keyval";
import { v4 as uuidv4 } from "uuid";
import {
  createSalePOSAction,
  CreateSaleItem,
} from "@/pos/actions/sales";
import { getPOSContextAction } from "@/pos/actions/sales";
import { useCashRegisterStore } from "@/pos/hooks/use-cash-register-store";
import { useStore } from "@/pos/hooks/use-stores";

export type SaleStatus = "pending" | "syncing" | "synced" | "failed";

export interface LocalSale {
  id: string;
  storeId: string;
  cashRegisterId: string;
  sessionId: string | null;
  invoiceId: number;
  employeeId: string | null;
  employeeName: string | null;
  customerId?: string | null;
  customerName?: string | null;
  method: "cash" | "card";
  receiptType: "ticket" | "pdf";
  items: CreateSaleItem[];
  moneyReceived: number | null;
  changeAmount: number;
  isOffline: boolean;
  saleDate: string | null;
  subtotal: number;
  tax: number;
  total: number;
  status: SaleStatus;
  createdAt: string;
  syncedAt?: string | null;
  remoteSaleId?: string | null;
  error?: string | null;
}

interface POSSalesState {
  salesByKey: Record<string, LocalSale[]>;
  addSale: (sale: LocalSale) => void;
  updateSale: (saleId: string, patch: Partial<LocalSale>) => void;
  getSales: (cashRegisterId: string, sessionId?: string | null) => LocalSale[];
  syncSale: (saleId: string) => Promise<void>;
  syncPending: (cashRegisterId: string) => Promise<void>;
  clearAll: () => Promise<void>;
}

function resolveSalesKey(cashRegisterId: string) {
  const storeId = useStore.getState().activeStore?.id ?? "global";
  return `${storeId}:${cashRegisterId}`;
}

export const usePOSSales = create<POSSalesState>()(
  persist(
    (set, get) => ({
      salesByKey: {},

      addSale: (sale) =>
        set((state) => {
          const key = `${sale.storeId}:${sale.cashRegisterId}`;
          const current = state.salesByKey[key] || [];
          return {
            salesByKey: {
              ...state.salesByKey,
              [key]: [sale, ...current].slice(0, 100),
            },
          };
        }),

      updateSale: (saleId, patch) =>
        set((state) => {
          const next: Record<string, LocalSale[]> = {};
          Object.entries(state.salesByKey).forEach(([key, list]) => {
            next[key] = list.map((sale) =>
              sale.id === saleId ? { ...sale, ...patch } : sale,
            );
          });
          return { salesByKey: next };
        }),

      getSales: (cashRegisterId, sessionId) => {
        const key = resolveSalesKey(cashRegisterId);
        const list = get().salesByKey[key] || [];
        if (!sessionId) return list;
        return list.filter((sale) => sale.sessionId === sessionId);
      },

      syncSale: async (saleId) => {
        const { updateSale } = get();
        const target = Object.values(get().salesByKey).reduce<LocalSale | null>(
          (acc, list) => acc ?? list.find((s) => s.id === saleId) ?? null,
          null,
        );

        if (!target) return;
        if (target.status === "synced" || target.status === "syncing") return;

        try {
          updateSale(target.id, { status: "syncing", error: null });
          if (typeof navigator !== "undefined" && !navigator.onLine) {
            updateSale(target.id, { status: "pending" });
            return;
          }

          let sessionId = target.sessionId;
          if (!sessionId) {
            const stored = useCashRegisterStore
              .getState()
              .getSession(target.storeId, target.cashRegisterId);
            if (stored?.sessionId) sessionId = stored.sessionId;
          }
          if (!sessionId) {
            const { data } = await getPOSContextAction({
              storeId: target.storeId,
              cashRegisterId: target.cashRegisterId,
            });
            if (data?.sessionStatus === "SESSION_OPEN" && data.sessionId) {
              sessionId = data.sessionId;
              updateSale(target.id, { sessionId });
            } else {
              updateSale(target.id, { status: "failed", error: "cash_closed" });
              return;
            }
          }

          if (!sessionId) {
            updateSale(target.id, {
              status: "failed",
              error: "cash_session_missing",
            });
            return;
          }

          if (!target.employeeId) {
            updateSale(target.id, {
              status: "failed",
              error: "employee_missing",
            });
            return;
          }

          const { data, error } = await createSalePOSAction({
            storeId: target.storeId,
            sessionId,
            employeeId: target.employeeId,
            customerId: target.customerId ?? null,
            items: target.items,
            method: target.method,
            amount: target.total,
            invoiceId: target.invoiceId,
            moneyReceived: target.moneyReceived,
            saleDate: target.saleDate,
            isOffline: target.isOffline,
            changeAmount: target.changeAmount,
          });

          if (error) throw error;

          updateSale(target.id, {
            status: "synced",
            syncedAt: new Date().toISOString(),
            remoteSaleId: data,
            error: null,
          });
        } catch (err: any) {
          updateSale(target.id, {
            status: "failed",
            error: err?.message || "sync_failed",
          });
        }
      },

      syncPending: async (cashRegisterId) => {
        const key = resolveSalesKey(cashRegisterId);
        const pending = (get().salesByKey[key] || []).filter(
          (s) => s.status === "pending" || s.status === "failed",
        );
        for (const sale of pending) {
          await get().syncSale(sale.id);
        }
      },

      clearAll: async () => {
        set({ salesByKey: {} });
        await del("pos-sales-database");
      },
    }),
    {
      name: "pos-sales-database",
      storage: {
        getItem: async (name) =>
          (await get<StorageValue<POSSalesState>>(name)) || null,
        setItem: async (name, value) => await idbSet(name, value),
        removeItem: async (name) => await del(name),
      },
      partialize: (state: POSSalesState) => ({
        salesByKey: state.salesByKey,
      }),
    },
  ),
);

export function buildLocalSale(input: {
  storeId: string;
  cashRegisterId: string;
  sessionId: string | null;
  invoiceId: number;
  employeeId: string | null;
  employeeName: string | null;
  customerId?: string | null;
  customerName?: string | null;
  method: "cash" | "card";
  receiptType: "ticket" | "pdf";
  items: CreateSaleItem[];
  moneyReceived: number | null;
  changeAmount: number;
  isOffline: boolean;
  saleDate: string | null;
}) {
  const subtotal = input.items.reduce(
    (acc, item) => acc + item.unit_price * item.qty,
    0,
  );
  const tax = input.items.reduce((acc, item) => acc + item.tax, 0);
  const total = subtotal + tax;

  return {
    id: uuidv4(),
    storeId: input.storeId,
    cashRegisterId: input.cashRegisterId,
    sessionId: input.sessionId,
    invoiceId: input.invoiceId,
    employeeId: input.employeeId,
    employeeName: input.employeeName,
    customerId: input.customerId ?? null,
    customerName: input.customerName ?? null,
    method: input.method,
    receiptType: input.receiptType,
    items: input.items,
    moneyReceived: input.moneyReceived,
    changeAmount: input.changeAmount,
    isOffline: input.isOffline,
    saleDate: input.saleDate,
    subtotal,
    tax,
    total,
    status: "pending" as const,
    createdAt: new Date().toISOString(),
  };
}
