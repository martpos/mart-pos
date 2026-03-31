"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useStore } from "@/hooks/pos/use-stores";
import { useActiveStoreEnvironment } from "@/hooks/pos/use-store-environment";
import {
  getStoreBusinessOverviewAction,
  type StoreBusinessOverview,
  type StoreBusinessOverviewEnvironmentSummary,
} from "@/actions/store/get-store-business-overview";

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
  const hasCompletedSale = Boolean(currentEnvironmentSummary?.has_completed_sale);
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
    salesHistoryUnlocked: Boolean(
      currentEnvironmentSummary?.sales_history_unlocked,
    ),
    stockHistoryUnlocked: Boolean(
      currentEnvironmentSummary?.sales_history_unlocked,
    ),
    canSwitchToProduction: Boolean(overview?.can_switch_to_live),
    nextTeamSetupStep,
  };
}

export function useStoreAccess() {
  const activeStore = useStore((state) => state.activeStore);
  const { environment, hasHydrated } = useActiveStoreEnvironment(activeStore?.id);
  const cacheKey = activeStore?.id
    ? `store-business-overview:${activeStore.id}`
    : null;

  const query = useQuery({
    queryKey: ["store-business-overview", activeStore?.id],
    queryFn: async () => {
      if (!activeStore?.id) return null;
      const { data, error } = await getStoreBusinessOverviewAction(activeStore.id);
      if (error) {
        throw error;
      }

      if (cacheKey && typeof window !== "undefined") {
        window.localStorage.setItem(cacheKey, JSON.stringify(data));
      }

      return data;
    },
    enabled: Boolean(activeStore?.id) && hasHydrated,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
    placeholderData: (previousData) => previousData,
    initialData: () => {
      if (!cacheKey || typeof window === "undefined") return undefined;

      const cached = window.localStorage.getItem(cacheKey);
      if (!cached) return undefined;

      try {
        return JSON.parse(cached) as StoreBusinessOverview;
      } catch {
        return undefined;
      }
    },
  });

  return useMemo(() => {
    const summary = buildSummary(query.data ?? null, environment);

    return {
      loading: query.isLoading && !query.data,
      ...summary,
    };
  }, [environment, query.data, query.isLoading]);
}
