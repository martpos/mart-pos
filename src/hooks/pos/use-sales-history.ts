"use client";

import { useQuery } from "@tanstack/react-query";
import { getSalesHistoryAction } from "@/actions/sales";
import { create } from "zustand";
import { usePOSSession } from "@/hooks/pos/use-pos-session";
import { useActiveStoreEnvironment } from "./use-store-environment";
import { useStore } from "./use-stores";
import { useStoreEnvironment } from "./use-store-environment";
import { trackRpcCall } from "@/lib/metrics/rpc-metrics";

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
  search?: string;
  page: number;
  limit: number;
  employee_id?: string | null;
  sale_id?: string | null;
  enabled?: boolean;
}

export function useSalesHistory({
  storeId,
  status,
  search,
  page,
  limit,
  employee_id,
  sale_id,
  enabled = true,
}: UseSalesHistoryProps) {
  const { environment } = useActiveStoreEnvironment(storeId);
  const { currentEmployee } = usePOSSession();
  const offset = (page - 1) * limit;
  const actorEmployeeId = currentEmployee?.id ?? null;
  const effectiveEmployeeFilter = employee_id ?? null;

  return useQuery({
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
    enabled: enabled && !!storeId,
    staleTime: 5_000,
    refetchOnMount: "always",
    refetchOnReconnect: "always",
    refetchOnWindowFocus: "always",
    placeholderData: (previousData) => previousData,
  });
}
