"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import type { QueryClient } from "@tanstack/react-query";
import { create } from "zustand";
import { useStore } from "@features/stores";
import { useActiveStoreEnvironment } from "@features/stores";
import {
  getStoreBusinessOverviewAction,
  type StoreBusinessOverview,
  type StoreBusinessOverviewEnvironmentSummary,
} from "@features/stores";
import { trackRpcCall } from "@/lib/metrics/rpc-metrics";

type TeamSetupStep = "product" | "sale" | "profile" | null;

type StoreAccessSummary = {
  overview: StoreBusinessOverview | null;
  currentEnvironmentSummary: StoreBusinessOverviewEnvironmentSummary | null;
  hasCreatedProduct: boolean;
  hasCompletedSale: boolean;
  basicProfileCompleted: boolean;
  onboardingCompleted: boolean;
  teamSetupUnlocked: boolean;
  salesHistoryUnlocked: boolean;
  stockHistoryUnlocked: boolean;
  canSwitchToProduction: boolean;
  nextTeamSetupStep: TeamSetupStep;
};

type StoreAccessOverviewCacheState = {
  overviews: Record<string, StoreBusinessOverview | null>;
  setOverview: (
    storeId: string,
    overview: StoreBusinessOverview | null,
  ) => void;
};

const STORE_ACCESS_CACHE_PREFIX = "store-business-overview:";

export const getStoreBusinessOverviewQueryKey = (storeId?: string | null) =>
  ["store-business-overview", storeId ?? null] as const;

const useStoreAccessOverviewCache = create<StoreAccessOverviewCacheState>(
  (set) => ({
    overviews: {},
    setOverview: (storeId, overview) =>
      set((state) => ({
        overviews: {
          ...state.overviews,
          [storeId]: overview,
        },
      })),
  }),
);

function persistStoreBusinessOverview(
  storeId: string,
  overview: StoreBusinessOverview | null,
) {
  useStoreAccessOverviewCache.getState().setOverview(storeId, overview);

  if (typeof window === "undefined") return;
  window.localStorage.setItem(
    `${STORE_ACCESS_CACHE_PREFIX}${storeId}`,
    JSON.stringify(overview),
  );
}

function readPersistedStoreBusinessOverview(storeId: string) {
  const cached = useStoreAccessOverviewCache.getState().overviews[storeId];
  if (cached !== undefined) return cached;
  if (typeof window === "undefined") return undefined;

  const raw = window.localStorage.getItem(`${STORE_ACCESS_CACHE_PREFIX}${storeId}`);
  if (!raw) return undefined;

  try {
    const parsed = JSON.parse(raw) as StoreBusinessOverview | null;
    useStoreAccessOverviewCache.getState().setOverview(storeId, parsed);
    return parsed;
  } catch {
    return undefined;
  }
}

export function applyOptimisticSaleToStoreBusinessOverview(
  storeId: string,
  environment: "sandbox" | "production",
  saleDate?: string | null,
) {
  const current = readPersistedStoreBusinessOverview(storeId);
  if (!current) return;

  const targetKey = environment === "production" ? "live" : "sandbox";
  const currentSummary = current[targetKey];
  const hasCreatedProduct = Boolean(currentSummary?.has_created_product);
  const nextSaleCount = Math.max(1, Number(currentSummary?.sale_count ?? 0) + 1);
  const nextSaleDate = saleDate ?? new Date().toISOString();

  const nextOverview: StoreBusinessOverview = {
    ...current,
    can_switch_to_live:
      targetKey === "sandbox"
        ? Boolean(current.can_switch_to_live || hasCreatedProduct)
        : current.can_switch_to_live,
    [targetKey]: {
      ...currentSummary,
      sale_count: nextSaleCount,
      has_completed_sale: true,
      sales_history_unlocked: true,
      team_setup_unlocked:
        currentSummary?.team_setup_unlocked ?? hasCreatedProduct,
      last_sale_at: nextSaleDate,
    },
  };

  persistStoreBusinessOverview(storeId, nextOverview);
}

export function rollbackOptimisticSaleToStoreBusinessOverview(
  storeId: string,
  environment: "sandbox" | "production",
) {
  const current = readPersistedStoreBusinessOverview(storeId);
  if (!current) return;

  const targetKey = environment === "production" ? "live" : "sandbox";
  const currentSummary = current[targetKey];
  const currentSaleCount = Number(currentSummary?.sale_count ?? 0);
  const nextSaleCount = Math.max(0, currentSaleCount - 1);
  const hasCompletedSale = nextSaleCount > 0;

  const nextOverview: StoreBusinessOverview = {
    ...current,
    [targetKey]: {
      ...currentSummary,
      sale_count: nextSaleCount,
      has_completed_sale: hasCompletedSale,
      sales_history_unlocked: hasCompletedSale,
      last_sale_at: hasCompletedSale ? currentSummary?.last_sale_at ?? null : null,
    },
  };

  persistStoreBusinessOverview(storeId, nextOverview);
}

export function applyOptimisticProductToStoreBusinessOverview(
  storeId: string,
  environment: "sandbox" | "production",
  productDate?: string | null,
) {
  const current = readPersistedStoreBusinessOverview(storeId);
  if (!current) return;

  const targetKey = environment === "production" ? "live" : "sandbox";
  const currentSummary = current[targetKey];
  const nextProductCount = Math.max(1, Number(currentSummary?.product_count ?? 0) + 1);
  const nextProductDate = productDate ?? new Date().toISOString();

  const nextOverview: StoreBusinessOverview = {
    ...current,
    [targetKey]: {
      ...currentSummary,
      product_count: nextProductCount,
      has_created_product: true,
      team_setup_unlocked: true,
      last_product_at: nextProductDate,
    },
  };

  persistStoreBusinessOverview(storeId, nextOverview);
}

export function rollbackOptimisticProductToStoreBusinessOverview(
  storeId: string,
  environment: "sandbox" | "production",
) {
  const current = readPersistedStoreBusinessOverview(storeId);
  if (!current) return;

  const targetKey = environment === "production" ? "live" : "sandbox";
  const currentSummary = current[targetKey];
  const currentProductCount = Number(currentSummary?.product_count ?? 0);
  const nextProductCount = Math.max(0, currentProductCount - 1);
  const hasCreatedProduct = nextProductCount > 0;

  const nextOverview: StoreBusinessOverview = {
    ...current,
    [targetKey]: {
      ...currentSummary,
      product_count: nextProductCount,
      has_created_product: hasCreatedProduct,
      team_setup_unlocked: hasCreatedProduct,
      last_product_at: hasCreatedProduct
        ? currentSummary?.last_product_at ?? null
        : null,
    },
  };

  persistStoreBusinessOverview(storeId, nextOverview);
}

export async function refreshStoreBusinessOverview(storeId: string) {
  const { data, error } = await trackRpcCall("get_store_business_overview", () =>
    getStoreBusinessOverviewAction(storeId),
  );
  if (!error) {
    persistStoreBusinessOverview(storeId, data);
  }

  return { data, error };
}

export async function invalidateStoreBusinessOverviewQuery(
  queryClient: QueryClient,
  storeId: string,
) {
  await queryClient.invalidateQueries({
    queryKey: getStoreBusinessOverviewQueryKey(storeId),
  });
}

function buildSummary(
  overview: StoreBusinessOverview | null,
  environment: "sandbox" | "production",
): StoreAccessSummary {
  const currentEnvironmentSummary = overview
    ? environment === "production"
      ? overview.live
      : overview.sandbox
    : null;
  const basicProfileCompleted = Boolean(overview?.basic_profile_completed);
  const hasCreatedProduct = Boolean(currentEnvironmentSummary?.has_created_product);
  const hasCompletedSale =
    Boolean(currentEnvironmentSummary?.has_completed_sale) ||
    Number(currentEnvironmentSummary?.sale_count ?? 0) > 0;
  const salesHistoryUnlocked =
    Boolean(currentEnvironmentSummary?.sales_history_unlocked) ||
    hasCompletedSale;
  const nextTeamSetupStep = !hasCreatedProduct
    ? "product"
    : !hasCompletedSale
      ? "sale"
      : !basicProfileCompleted
        ? "profile"
        : null;

  return {
    overview,
    currentEnvironmentSummary,
    hasCreatedProduct,
    hasCompletedSale,
    basicProfileCompleted,
    onboardingCompleted: hasCreatedProduct && hasCompletedSale,
    teamSetupUnlocked: Boolean(currentEnvironmentSummary?.team_setup_unlocked),
    salesHistoryUnlocked,
    stockHistoryUnlocked: salesHistoryUnlocked,
    canSwitchToProduction: Boolean(overview?.can_switch_to_live),
    nextTeamSetupStep,
  };
}

export function useStoreAccess() {
  const activeStore = useStore((state) => state.activeStore);
  const { environment, hasHydrated } = useActiveStoreEnvironment(activeStore?.id);
  const cachedOverview = useStoreAccessOverviewCache(
    (state) => (activeStore?.id ? state.overviews[activeStore.id] : undefined),
  );

  const query = useQuery({
    queryKey: getStoreBusinessOverviewQueryKey(activeStore?.id),
    queryFn: async () => {
      if (!activeStore?.id) return null;
      const { data, error } = await trackRpcCall(
        "get_store_business_overview",
        () => getStoreBusinessOverviewAction(activeStore.id),
      );
      if (error) {
        throw error;
      }

      persistStoreBusinessOverview(activeStore.id, data);

      return data;
    },
    enabled: Boolean(activeStore?.id) && hasHydrated,
    staleTime: 120_000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
    placeholderData: (previousData) => previousData,
    initialData: () => {
      if (!activeStore?.id) return undefined;
      return readPersistedStoreBusinessOverview(activeStore.id);
    },
  });

  return useMemo(() => {
    const resolvedOverview = cachedOverview ?? query.data ?? null;
    const summary = buildSummary(resolvedOverview, environment);
    const loading =
      Boolean(activeStore?.id) &&
      hasHydrated &&
      (query.isLoading || query.isFetching) &&
      !resolvedOverview;

    return {
      loading,
      ...summary,
    };
  }, [
    activeStore?.id,
    cachedOverview,
    environment,
    hasHydrated,
    query.data,
    query.isFetching,
    query.isLoading,
  ]);
}
