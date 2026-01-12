"use client";

import * as React from "react";
import { useRefreshStore } from "@/hooks/use-refresh";
import { useProgressStore } from "@/hooks/use-progress-store";
import { WelcomeModal } from "@/components/onboarding/welcome-modal";
import { FirstProductModal } from "@/components/onboarding/first-product-modal";
import { SecondProductModal } from "@/components/onboarding/second-product-modal";
import { ProgressFirstSaleModal } from "@/components/onboarding/first-sale-modal";
import { ProgressSecondSaleModal } from "@/components/onboarding/second-sale-modal";
import { ProgressCashClosedModal } from "@/components/onboarding/cash-closed-modal";
import { useCheckoutStore } from "@/hooks/use-checkout-store";

interface ProgressProviderProps {
  children: React.ReactNode;
}

export const ProgressProvider = ({ children }: ProgressProviderProps) => {
  const fetchProgress = useProgressStore((state) => state.fetchProgress);
  const progress = useProgressStore();
  const refreshKey = useRefreshStore((state) => state.refreshKey);
  const storeId = useCheckoutStore((s) => s.storeId);

  React.useEffect(() => {
    fetchProgress();
  }, [fetchProgress, refreshKey]);

  return (
    <>
      {progress.productsCompleted === 0 &&
        progress.salesCompleted === 0 &&
        progress.closedCashRegisterCompleted === 0 && (
          <WelcomeModal
            productsCompleted={progress.productsCompleted}
            salesCompleted={progress.salesCompleted}
            closedCashCompleted={progress.closedCashRegisterCompleted}
            loading={progress.loading}
          />
        )}

      {progress.productsCompleted === 1 && (
        <FirstProductModal
          lastProductDate={progress.lastProductDate}
          productsCompleted={progress.productsCompleted}
        />
      )}

      {progress.productsCompleted === 2 && (
        <SecondProductModal
          lastProductDate={progress.lastProductDate}
          productsCompleted={progress.productsCompleted}
        />
      )}

      {progress.salesCompleted === 1 && (
        <ProgressFirstSaleModal
          lastSaleDate={progress.lastSaleDate}
          storeId={storeId!}
        />
      )}

      {progress.salesCompleted === 2 && (
        <ProgressSecondSaleModal
          salesCompleted={progress.salesCompleted}
          lastSaleDate={progress.lastSaleDate}
        />
      )}

      {progress.closedCashRegisterCompleted === 1 && (
        <ProgressCashClosedModal
          closedCashCompleted={progress.closedCashRegisterCompleted}
          lastCashClosedDate={progress.lastCashClosedDate}
        />
      )}
      {children}
    </>
  );
};
