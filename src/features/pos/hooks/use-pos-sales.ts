"use client";

import { create } from "zustand";
import { persist, StorageValue } from "zustand/middleware";
import { del, get, set as idbSet } from "idb-keyval";
import { v4 as uuidv4 } from "uuid";
import {
  createSalePOSAction,
  CreateSaleItem,
} from "@features/pos";
import { processFiscalInvoiceForSaleSafeAction } from "@features/fiscal";
import { getPOSContextAction } from "@features/pos";
import { supportsElectronicInvoicingByCountry } from "@features/fiscal";
import { useCashRegisterStore } from "@features/cash-registers";
import { useStore } from "@features/stores";
import { toast } from "sonner";
import { useStoreEnvironment } from "@features/stores";
import {
  rollbackOptimisticSaleToStoreBusinessOverview,
  refreshStoreBusinessOverview,
} from "@features/stores";
import { trackRpcCall } from "@/lib/metrics/rpc-metrics";

function parseFiscalErrorMessage(input: unknown) {
  const raw =
    typeof input === "string"
      ? input
      : input && typeof input === "object" && "message" in input
        ? String((input as { message?: unknown }).message ?? "")
        : "";

  if (!raw) return "No se pudo emitir la factura electronica.";

  try {
    const parsed = JSON.parse(raw) as { message?: string };
    if (parsed?.message === "FISCAL_NUMBERING_RANGE_NOT_FOUND") {
      return "No hay rango de numeracion activo (tipo 21) para esta tienda en sandbox.";
    }
    if (parsed?.message === "FISCAL_PROFILE_NOT_FOUND") {
      return "La tienda no tiene perfil fiscal configurado para este ambiente.";
    }
    return parsed?.message || raw;
  } catch {
    if (raw.includes("FISCAL_NUMBERING_RANGE_NOT_FOUND")) {
      return "No hay rango de numeracion activo (tipo 21) para esta tienda en sandbox.";
    }
    if (raw.includes("FISCAL_PROFILE_NOT_FOUND")) {
      return "La tienda no tiene perfil fiscal configurado para este ambiente.";
    }
    return raw;
  }
}

function extractSaleId(value: unknown): string | null {
  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  const pick = (input: unknown): string | null => {
    if (!input) return null;
    if (typeof input === "string") {
      return uuidPattern.test(input) ? input : null;
    }
    if (Array.isArray(input)) {
      for (const item of input) {
        const found = pick(item);
        if (found) return found;
      }
      return null;
    }
    if (typeof input === "object") {
      for (const key of ["id", "sale_id", "saleId"]) {
        const found = pick((input as Record<string, unknown>)[key]);
        if (found) return found;
      }
    }
    return null;
  };

  return pick(value);
}

export type SaleStatus = "pending" | "syncing" | "synced" | "failed";

export interface LocalSale {
  id: string;
  storeId: string;
  environment: "sandbox" | "production";
  cashRegisterId: string;
  sessionId: string | null;
  invoiceId: number;
  employeeId: string | null;
  employeeName: string | null;
  customerId?: string | null;
  customerName?: string | null;
  method: "cash" | "card";
  receiptType: "none" | "ticket" | "pdf";
  issueElectronicInvoice?: boolean;
  fiscalStatus?: "not_requested" | "pending" | "validated" | "failed";
  fiscalError?: string | null;
  items: CreateSaleItem[];
  moneyReceived: number | null;
  changeAmount: number;
  isOffline: boolean;
  saleDate: string | null;
  saleTimeZone?: string | null;
  subtotal: number;
  tax: number;
  total: number;
  status: SaleStatus;
  createdAt: string;
  syncedAt?: string | null;
  remoteSaleId?: string | null;
  error?: string | null;
  optimisticSaleCountApplied?: boolean;
}

interface POSSalesState {
  salesByKey: Record<string, LocalSale[]>;
  addSale: (sale: LocalSale) => void;
  updateSale: (saleId: string, patch: Partial<LocalSale>) => void;
  getSales: (cashRegisterId: string, sessionId?: string | null) => LocalSale[];
  syncSale: (saleId: string) => Promise<void>;
  syncPending: (cashRegisterId: string) => Promise<void>;
  syncAllPending: () => Promise<void>;
  clearAll: () => Promise<void>;
}

function resolveSalesKey(cashRegisterId: string) {
  const storeId = useStore.getState().activeStore?.id ?? "global";
  const environment = useStoreEnvironment.getState().getEnvironment(storeId);
  return `${storeId}:${cashRegisterId}:${environment}`;
}

export const usePOSSales = create<POSSalesState>()(
  persist(
    (set, get) => ({
      salesByKey: {},

      addSale: (sale) =>
        set((state) => {
          const key = `${sale.storeId}:${sale.cashRegisterId}:${sale.environment}`;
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
        const rollbackOptimisticSaleCountIfNeeded = () => {
          const latest = Object.values(get().salesByKey).reduce<LocalSale | null>(
            (acc, list) => acc ?? list.find((sale) => sale.id === saleId) ?? null,
            null,
          );
          if (!latest?.optimisticSaleCountApplied) return;
          rollbackOptimisticSaleToStoreBusinessOverview(
            latest.storeId,
            latest.environment,
          );
          updateSale(saleId, { optimisticSaleCountApplied: false });
        };
        const storeCountry = useStore.getState().activeStore?.country;
        const canUseElectronicInvoicing =
          supportsElectronicInvoicingByCountry(storeCountry);
        console.info("[SALE_SYNC] start", {
          localSaleId: saleId,
          storeId: target.storeId,
          sessionId: target.sessionId,
          issueElectronicInvoice: Boolean(target.issueElectronicInvoice),
          hasCustomer: Boolean(target.customerId),
        });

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
              .getSession(
                target.storeId,
                target.cashRegisterId,
                target.environment,
              );
            if (stored?.sessionId) sessionId = stored.sessionId;
          }
          if (!sessionId) {
            const { data } = await trackRpcCall("get_pos_context", () =>
              getPOSContextAction({
                storeId: target.storeId,
                cashRegisterId: target.cashRegisterId,
                environment: target.environment,
              }),
            );
            if (data?.sessionStatus === "SESSION_OPEN" && data.sessionId) {
              sessionId = data.sessionId;
              updateSale(target.id, { sessionId });
            } else {
              rollbackOptimisticSaleCountIfNeeded();
              updateSale(target.id, { status: "failed", error: "cash_closed" });
              return;
            }
          }

          if (!sessionId) {
            rollbackOptimisticSaleCountIfNeeded();
            updateSale(target.id, {
              status: "failed",
              error: "cash_session_missing",
            });
            return;
          }

          const employeeId = target.employeeId;
          if (!employeeId) {
            rollbackOptimisticSaleCountIfNeeded();
            updateSale(target.id, {
              status: "failed",
              error: "employee_missing",
            });
            return;
          }

          const { data, error } = await trackRpcCall("create_sale_pos", () =>
            createSalePOSAction({
              storeId: target.storeId,
              environment: target.environment,
              sessionId,
              employeeId,
              customerId: target.customerId ?? null,
              items: target.items,
              method: target.method,
              amount: target.total,
              invoiceId: target.invoiceId,
              moneyReceived: target.moneyReceived,
              saleDate: target.saleDate,
              isOffline: target.isOffline,
              changeAmount: target.changeAmount,
            }),
          );

          if (error) throw error;
          const remoteSaleId = extractSaleId(data);
          console.info("[SALE_SYNC] sale rpc success", {
            localSaleId: target.id,
            remoteSaleId,
            rawType: Array.isArray(data) ? "array" : typeof data,
          });

          updateSale(target.id, {
            status: "synced",
            syncedAt: new Date().toISOString(),
            remoteSaleId: remoteSaleId ?? String(data),
            error: null,
          });
          void refreshStoreBusinessOverview(target.storeId);
          if (typeof window !== "undefined") {
            window.dispatchEvent(
              new CustomEvent("pos:sale-synced", {
                detail: { storeId: target.storeId },
              }),
            );
          }

          if (
            canUseElectronicInvoicing &&
            target.issueElectronicInvoice &&
            target.customerId &&
            remoteSaleId
          ) {
            console.info("[SALE_SYNC][FISCAL] start", {
              localSaleId: target.id,
              remoteSaleId,
              environment: target.environment,
            });
            updateSale(target.id, {
              fiscalStatus: "pending",
              fiscalError: null,
            });
            try {
              const fiscalResult = await processFiscalInvoiceForSaleSafeAction({
                storeId: target.storeId,
                saleId: remoteSaleId,
                environment: target.environment,
                saleItemsOverride: target.items,
              });
              if (!fiscalResult.ok) {
                throw new Error(
                  fiscalResult.code
                    ? `${fiscalResult.code}: ${fiscalResult.error}`
                    : fiscalResult.error,
                );
              }
              if (fiscalResult.pending) {
                updateSale(target.id, {
                  fiscalStatus: "pending",
                  fiscalError: fiscalResult.message || null,
                });
                toast.warning(
                  fiscalResult.message ||
                    "Factura pendiente por procesamiento en DIAN.",
                );
                return;
              }
              updateSale(target.id, {
                fiscalStatus: "validated",
                fiscalError: null,
              });
              console.info("[SALE_SYNC][FISCAL] validated", {
                localSaleId: target.id,
                remoteSaleId,
              });
            } catch (fiscalError: any) {
              const fiscalMessage = parseFiscalErrorMessage(fiscalError);
              console.warn("[SALE_SYNC][FISCAL] failed", {
                localSaleId: target.id,
                remoteSaleId,
                message: fiscalMessage,
                rawError: fiscalError,
              });
              updateSale(target.id, {
                fiscalStatus: "failed",
                fiscalError: fiscalMessage,
              });
              toast.error(fiscalMessage);
            }
          } else if (target.issueElectronicInvoice) {
            console.warn("[SALE_SYNC][FISCAL] skipped", {
              localSaleId: target.id,
              canUseElectronicInvoicing,
              hasCustomer: Boolean(target.customerId),
              remoteSaleId,
            });
          }
        } catch (err: any) {
          console.warn("[SALE_SYNC] failed", {
            localSaleId: target.id,
            message: err?.message || "sync_failed",
            rawError: err,
          });
          rollbackOptimisticSaleCountIfNeeded();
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

      syncAllPending: async () => {
        const pending = Object.values(get().salesByKey)
          .flat()
          .filter((sale) => sale.status === "pending" || sale.status === "failed");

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
  receiptType: "none" | "ticket" | "pdf";
  issueElectronicInvoice?: boolean;
  items: CreateSaleItem[];
  moneyReceived: number | null;
  changeAmount: number;
  isOffline: boolean;
  saleDate: string | null;
  saleTimeZone?: string | null;
  optimisticSaleCountApplied?: boolean;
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
    environment: useStoreEnvironment.getState().getEnvironment(input.storeId),
    cashRegisterId: input.cashRegisterId,
    sessionId: input.sessionId,
    invoiceId: input.invoiceId,
    employeeId: input.employeeId,
    employeeName: input.employeeName,
    customerId: input.customerId ?? null,
    customerName: input.customerName ?? null,
    method: input.method,
    receiptType: input.receiptType,
    issueElectronicInvoice: input.issueElectronicInvoice ?? false,
    fiscalStatus: (
      input.issueElectronicInvoice ? "pending" : "not_requested"
    ) as LocalSale["fiscalStatus"],
    fiscalError: null,
    items: input.items,
    moneyReceived: input.moneyReceived,
    changeAmount: input.changeAmount,
    isOffline: input.isOffline,
    saleDate: input.saleDate,
    saleTimeZone: input.saleTimeZone ?? null,
    subtotal,
    tax,
    total,
    status: "pending" as const,
    createdAt: new Date().toISOString(),
    optimisticSaleCountApplied: input.optimisticSaleCountApplied ?? false,
  };
}
