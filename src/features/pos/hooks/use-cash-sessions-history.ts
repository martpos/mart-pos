"use client";

import { useQuery } from "@tanstack/react-query";
import { getCashSessionsHistoryAction } from "@features/pos";
import { create } from "zustand";
import { usePOSSession } from "@features/pos";
import { useActiveStoreEnvironment, useStore, useStoreEnvironment } from "@features/stores";
import { trackRpcCall } from "@/lib/metrics/rpc-metrics";

type CashSessionsFilterKey = "status" | "search";

interface CashSessionsFiltersScopeState {
  status: "all" | "open" | "closed";
  search: string;
}

interface CashSessionsFilters {
  status: "all" | "open" | "closed";
  search: string;
  activeScopeKey: string | null;
  scopes: Record<string, CashSessionsFiltersScopeState>;
  setFilter: (key: CashSessionsFilterKey, value: string) => void;
  syncScope: (storeId?: string | null) => void;
}

function createEmptyScope(): CashSessionsFiltersScopeState {
  return { status: "all", search: "" };
}

function getScopeKey(storeId?: string | null) {
  const normalizedStoreId = storeId ?? "global";
  const environment = useStoreEnvironment.getState().getEnvironment(storeId);
  return `${normalizedStoreId}:${environment}`;
}

function readScope(
  state: CashSessionsFilters,
  scopeKey: string,
): CashSessionsFiltersScopeState {
  return state.scopes[scopeKey] ?? createEmptyScope();
}

function applyScope(
  state: CashSessionsFilters,
  scopeKey: string,
  scopeState: CashSessionsFiltersScopeState,
) {
  return {
    activeScopeKey: scopeKey,
    scopes: { ...state.scopes, [scopeKey]: scopeState },
    status: scopeState.status,
    search: scopeState.search,
  };
}

export const useCashSessionsFilters = create<CashSessionsFilters>((set) => ({
  status: "all",
  search: "",
  activeScopeKey: null,
  scopes: {},
  syncScope: (storeId) =>
    set((state) => {
      const scopeKey = getScopeKey(
        storeId ?? useStore.getState().activeStore?.id ?? null,
      );
      return applyScope(state, scopeKey, readScope(state, scopeKey));
    }),
  setFilter: (key, value) =>
    set((state) => {
      const scopeKey = getScopeKey(
        useStore.getState().activeStore?.id ?? null,
      );
      const scopeState = readScope(state, scopeKey);
      return applyScope(state, scopeKey, { ...scopeState, [key]: value });
    }),
}));

interface UseCashSessionsHistoryProps {
  storeId: string;
  status: "all" | "open" | "closed";
  search: string;
  page: number;
  limit: number;
  enabled?: boolean;
}

export function useCashSessionsHistory({
  storeId,
  status,
  search,
  page,
  limit,
  enabled = true,
}: UseCashSessionsHistoryProps) {
  const { environment } = useActiveStoreEnvironment(storeId);
  const { currentEmployee } = usePOSSession();
  const offset = (page - 1) * limit;
  const actorEmployeeId = currentEmployee?.id ?? null;

  return useQuery({
    queryKey: [
      "cash-sessions-history",
      storeId,
      environment,
      status,
      search,
      actorEmployeeId,
      page,
    ],
    queryFn: async () => {
      if (!storeId) return [];

      const result = await trackRpcCall("get_cash_sessions_history", () =>
        getCashSessionsHistoryAction({
          store_id: storeId,
          environment,
          actor_employee_id: actorEmployeeId,
          status,
          search: search || null,
          limit,
          offset,
        }),
      );

      if (result.error) throw new Error(result.error.message);
      return result.data || [];
    },
    enabled: enabled && !!storeId,
    staleTime: 30_000,
    refetchOnMount: true,
    refetchOnReconnect: true,
    refetchOnWindowFocus: false,
    placeholderData: (previousData) => previousData,
  });
}
