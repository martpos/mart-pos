"use client";

import { useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getSalesHistoryAction } from "@features/pos";
import { usePOSSales } from "./use-pos-sales";
import { create } from "zustand";
import { useActiveStoreEnvironment } from "@features/stores";
import { useStore } from "@features/stores";
import { useStoreEnvironment } from "@features/stores";
import { trackRpcCall } from "@/lib/metrics/rpc-metrics";
import { countSaleItemsQuantity } from "../lib/sale-item-quantity";

type SalesFilterKey = "status" | "search" | "employee_id" | "sale_id";

interface SalesFiltersScopeState {
  status: string;
  search: string;
  employee_id: string | null;
  sale_id: string | null;
}

interface SalesFilters {
  status: string;
  search: string;
  employee_id: string | null;
  sale_id: string | null;
  activeScopeKey: string | null;
  scopes: Record<string, SalesFiltersScopeState>;
  setFilter: (
    key: SalesFilterKey,
    value: any,
  ) => void;
  syncScope: (storeId?: string | null) => void;
}

function createEmptySalesFiltersScope(): SalesFiltersScopeState {
  return {
    status: "all",
    search: "",
    employee_id: null,
    sale_id: null,
  };
}

function getSalesFiltersScopeKey(storeId?: string | null) {
  const normalizedStoreId = storeId ?? "global";
  const environment = useStoreEnvironment.getState().getEnvironment(storeId);
  return `${normalizedStoreId}:${environment}`;
}

function readSalesFiltersScope(
  state: SalesFilters,
  scopeKey: string,
): SalesFiltersScopeState {
  return state.scopes[scopeKey] ?? createEmptySalesFiltersScope();
}

function applySalesFiltersScope(
  state: SalesFilters,
  scopeKey: string,
  scopeState: SalesFiltersScopeState,
) {
  return {
    activeScopeKey: scopeKey,
    scopes: {
      ...state.scopes,
      [scopeKey]: scopeState,
    },
    status: scopeState.status,
    search: scopeState.search,
    employee_id: scopeState.employee_id,
    sale_id: scopeState.sale_id,
  };
}

export const useSalesFilters = create<SalesFilters>((set) => ({
  status: "all",
  search: "",
  employee_id: null,
  sale_id: null,
  activeScopeKey: null,
  scopes: {},
  syncScope: (storeId) =>
    set((state) => {
      const scopeKey = getSalesFiltersScopeKey(
        storeId ?? useStore.getState().activeStore?.id ?? null,
      );

      return applySalesFiltersScope(
        state,
        scopeKey,
        readSalesFiltersScope(state, scopeKey),
      );
    }),
  setFilter: (key, value) =>
    set((state) => {
      const scopeKey = getSalesFiltersScopeKey(
        useStore.getState().activeStore?.id ?? null,
      );
      const scopeState = readSalesFiltersScope(state, scopeKey);

      return applySalesFiltersScope(state, scopeKey, {
        ...scopeState,
        [key]: value,
      });
    }),
}));

interface UseSalesHistoryProps {
  storeId: string;
  status: string;
  employee_id: string;
  actor_employee_id: string;
  search?: string;
  page: number;
  limit: number;
  sale_id?: string | null;
  enabled?: boolean;
}

export function useSalesHistory({
  storeId,
  status,
  employee_id,
  actor_employee_id,
  search,
  page,
  limit,
  sale_id,
  enabled = true,
}: UseSalesHistoryProps) {
  const { environment } = useActiveStoreEnvironment(storeId);
  const offset = (page - 1) * limit;
  const actorEmployeeId = actor_employee_id;
  const effectiveEmployeeFilter = employee_id;

  const salesByKey = usePOSSales((state) => state.salesByKey);

  const serverQuery = useQuery({
    queryKey: [
      "sales-history",
      storeId,
      environment,
      status,
      search ?? "",
      effectiveEmployeeFilter,
      actorEmployeeId,
      sale_id,
      page,
    ],
    queryFn: async () => {
      if (!storeId) return [];

      const result = await trackRpcCall("get_sales_history", () =>
        getSalesHistoryAction({
          store_id: storeId,
          environment,
          status,
          search: search?.trim() || null,
          employee_id: effectiveEmployeeFilter,
          actor_employee_id: actorEmployeeId,
          sale_id,
          limit,
          offset,
          startDate: null,
          endDate: null,
        }),
      );

      if (result.error) throw new Error(result.error.message);
      return result.data || [];
    },
    enabled:
      enabled &&
      !!storeId &&
      !!effectiveEmployeeFilter &&
      !!actorEmployeeId,
    staleTime: 30_000,
    refetchOnMount: true,
    refetchOnReconnect: true,
    placeholderData: (previousData) => previousData,
  });

  // Refetch when a sale syncs successfully so the server list stays fresh
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<{ storeId: string }>).detail;
      if (detail?.storeId === storeId) {
        void serverQuery.refetch();
      }
    };
    window.addEventListener("pos:sale-synced", handler);
    return () => window.removeEventListener("pos:sale-synced", handler);
  }, [storeId, serverQuery]);

  // Merge local pending/syncing/failed sales into the server result for page 1
  const data = useMemo(() => {
    const serverData = serverQuery.data ?? [];

    // Only inject local sales on page 1, when not filtering by a specific status or sale_id
    const shouldInjectLocal =
      page === 1 &&
      (status === "all" || status === "completed") &&
      !sale_id;

    if (!shouldInjectLocal) return serverData;

    // Collect local non-synced sales for this store/environment
    const allLocal = Object.values(salesByKey).flat();
    const localPending = allLocal.filter(
      (s) =>
        s.storeId === storeId &&
        s.environment === environment &&
        s.status !== "synced",
    );

    if (localPending.length === 0) return serverData;

    // Deduplicate: skip local sales already returned by the server
    const serverInvoiceIds = new Set(
      serverData.map((s) => s.sale_number).filter(Boolean),
    );

    const searchLower = search?.trim().toLowerCase() ?? "";

    const filtered = localPending.filter((s) => {
      // Skip ones the server already knows about
      if (serverInvoiceIds.has(s.invoiceId)) return false;
      // Apply employee filter
      if (effectiveEmployeeFilter && s.employeeId !== effectiveEmployeeFilter)
        return false;
      // Apply search filter
      if (searchLower) {
        const matchesInvoice = String(s.invoiceId).includes(searchLower);
        const matchesEmployee =
          s.employeeName?.toLowerCase().includes(searchLower) ?? false;
        const matchesCustomer =
          s.customerName?.toLowerCase().includes(searchLower) ?? false;
        if (!matchesInvoice && !matchesEmployee && !matchesCustomer)
          return false;
      }
      return true;
    });

    if (filtered.length === 0) return serverData;

    const serverTotalCount = serverData[0]?.total_count ?? 0;

    const localAsSaleItems = filtered.map((s) => ({
      id: s.remoteSaleId || s.id,
      sale_id: s.remoteSaleId || s.id,
      sale_number: s.invoiceId,
      store_id: s.storeId,
      cash_register_id: s.cashRegisterId,
      cash_register_name: "",
      cash_session_id: s.sessionId,
      created_at: s.createdAt,
      sale_date: s.saleDate || s.createdAt,
      customer_id: s.customerId ?? null,
      customer_name: s.customerName ?? null,
      customer_email: null,
      employee_name: s.employeeName ?? "",
      payment_method: s.method,
      payment_amount: s.total,
      money_received: s.moneyReceived,
      change_amount: s.changeAmount,
      currency_code: null,
      subtotal: s.subtotal,
      discount: 0,
      tax: s.tax,
      total: s.total,
      total_items_quantity: countSaleItemsQuantity(s.items),
      status: s.status,
      has_electronic_invoice: false,
      electronic_invoice_status: null,
      fiscal_uid: null,
      is_refund: false,
      is_offline: s.isOffline,
      notes: null,
      sale_timezone: null,
      total_count: serverTotalCount,
    }));

    return [...localAsSaleItems, ...serverData];
  }, [
    serverQuery.data,
    salesByKey,
    storeId,
    environment,
    page,
    status,
    search,
    effectiveEmployeeFilter,
    sale_id,
  ]);

  // Maintain the same contract as useQuery: data is undefined during initial load
  // (when there are no local sales to show), so the page's skeleton check works correctly.
  const isInitialLoading = serverQuery.isLoading && data.length === 0;

  return {
    data: isInitialLoading ? undefined : data,
    isLoading: isInitialLoading,
    isFetching: serverQuery.isFetching,
    refetch: serverQuery.refetch,
  };
}
