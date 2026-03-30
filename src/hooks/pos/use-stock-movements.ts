"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getStockMovementsAction,
  StockMovements,
} from "@/actions/product/get-stock-movements";
import { useActiveStoreEnvironment } from "./use-store-environment";
import { useStore } from "./use-stores";
import { useStoreEnvironment } from "./use-store-environment";

interface UseStockMovementsProps {
  storeId: string;
  type: "all" | "in" | "out" | "adjust";
  productId?: string | null;
  page: number;
  limit: number;
}

import { create } from "zustand";

type StockFilterKey = "type" | "search";

interface StockFiltersScopeState {
  type: "all" | "in" | "out" | "adjust";
  search: string;
}

interface StockFilters {
  type: "all" | "in" | "out" | "adjust";
  search: string;
  activeScopeKey: string | null;
  scopes: Record<string, StockFiltersScopeState>;
  setFilter: (key: StockFilterKey, value: string) => void;
  syncScope: (storeId?: string | null) => void;
}

function createEmptyStockFiltersScope(): StockFiltersScopeState {
  return {
    type: "all",
    search: "",
  };
}

function getStockFiltersScopeKey(storeId?: string | null) {
  const normalizedStoreId = storeId ?? "global";
  const environment = useStoreEnvironment.getState().getEnvironment(storeId);
  return `${normalizedStoreId}:${environment}`;
}

function readStockFiltersScope(
  state: StockFilters,
  scopeKey: string,
): StockFiltersScopeState {
  return state.scopes[scopeKey] ?? createEmptyStockFiltersScope();
}

function applyStockFiltersScope(
  state: StockFilters,
  scopeKey: string,
  scopeState: StockFiltersScopeState,
) {
  return {
    activeScopeKey: scopeKey,
    scopes: {
      ...state.scopes,
      [scopeKey]: scopeState,
    },
    type: scopeState.type,
    search: scopeState.search,
  };
}

export const useStockFilters = create<StockFilters>((set) => ({
  type: "all",
  search: "",
  activeScopeKey: null,
  scopes: {},
  syncScope: (storeId) =>
    set((state) => {
      const scopeKey = getStockFiltersScopeKey(
        storeId ?? useStore.getState().activeStore?.id ?? null,
      );

      return applyStockFiltersScope(
        state,
        scopeKey,
        readStockFiltersScope(state, scopeKey),
      );
    }),
  setFilter: (key, value) =>
    set((state) => {
      const scopeKey = getStockFiltersScopeKey(
        useStore.getState().activeStore?.id ?? null,
      );
      const scopeState = readStockFiltersScope(state, scopeKey);

      return applyStockFiltersScope(state, scopeKey, {
        ...scopeState,
        [key]: value,
      });
    }),
}));

export function useStockMovements({
  storeId,
  type,
  productId,
  page,
  limit,
}: UseStockMovementsProps) {
  const { environment } = useActiveStoreEnvironment(storeId);
  const offset = (page - 1) * limit;

  return useQuery({
    queryKey: ["stock-movements", storeId, environment, type, productId, page],
    queryFn: async () => {
      if (!storeId) return [] as StockMovements[];

      const result = await getStockMovementsAction({
        store_id: storeId,
        environment,
        type,
        product_id: productId === "all" ? null : productId || null,
        limit,
        offset,
        min_qty: null,
        max_qty: null,
      });

      if (result.error) throw new Error(result.error.message);

      return result.data || [];
    },
    enabled: !!storeId,
    staleTime: 1000 * 60,
    placeholderData: (previousData) => previousData,
  });
}
