"use client";

import { useEffect, useMemo } from "react";
import { useStore } from "@/hooks/pos/use-stores";
import { useProgressStore } from "@/hooks/use-progress-store";

function hasValue(value: unknown) {
  return String(value ?? "").trim().length > 0;
}

export function useStoreAccess() {
  const activeStore = useStore((state) => state.activeStore);
  const {
    productsCompleted,
    salesCompleted,
    loading,
    fetchProgress,
  } = useProgressStore();

  useEffect(() => {
    void fetchProgress();
  }, [fetchProgress, activeStore?.id]);

  return useMemo(() => {
    const basicProfileCompleted =
      hasValue(activeStore?.name) &&
      hasValue(activeStore?.phone) &&
      hasValue(activeStore?.address);

    const hasCreatedProduct = productsCompleted > 0;
    const hasCompletedSale = salesCompleted > 0;

    return {
      loading,
      basicProfileCompleted,
      hasCreatedProduct,
      hasCompletedSale,
      onboardingCompleted: hasCreatedProduct && hasCompletedSale,
      teamSetupUnlocked:
        hasCreatedProduct && hasCompletedSale && basicProfileCompleted,
      salesHistoryUnlocked: hasCompletedSale,
      stockHistoryUnlocked: hasCompletedSale,
    };
  }, [
    activeStore?.address,
    activeStore?.name,
    activeStore?.phone,
    loading,
    productsCompleted,
    salesCompleted,
  ]);
}
