"use client";

import { useMemo } from "react";
import POSNav, { type POSNavItem } from "@/components/pos/pos-nav";
import { useMposCoreBridgeController } from "@/lib/mpos-core/bridge-controller";
import { useTranslation } from "react-i18next";

export function PrintersNav() {
  const { t } = useTranslation("settings");
  const {
    defaultPrinter,
    handleForgetBridge,
    handlePrintSampleReceipt,
    handlePrintTest,
    isLinked,
    printReceiptPending,
    printTestPending,
    setIsManualPairDialogOpen,
  } = useMposCoreBridgeController();

  const items = useMemo<POSNavItem[]>(
    () => [
      ...(isLinked
        ? [
            {
              id: "print-test",
              type: "button" as const,
              region: "left" as const,
              order: 1,
              title: t("agent-card.test_print"),
              icon: "IconPrinter" as const,
              onClick: () => void handlePrintTest(defaultPrinter?.id ?? undefined),
              dataDemo: printTestPending ? "pending" : undefined,
            },
            {
              id: "print-receipt",
              type: "button" as const,
              region: "center" as const,
              order: 2,
              title: t("agent-card.sample_receipt"),
              icon: "IconReceipt" as const,
              onClick: () =>
                void handlePrintSampleReceipt(defaultPrinter?.id ?? undefined),
              dataDemo: printReceiptPending ? "pending" : undefined,
            },
            {
              id: "forget-bridge",
              type: "button" as const,
              region: "right" as const,
              order: 3,
              title: t("agent-card.forget_bridge"),
              icon: "IconPlugConnectedX" as const,
              onClick: handleForgetBridge,
            },
          ]
        : [
            {
              id: "manual-pair",
              type: "button" as const,
              region: "right" as const,
              order: 1,
              title: t("agent-card.manual_pair_action"),
              icon: "IconLink" as const,
              onClick: () => setIsManualPairDialogOpen(true),
            },
          ]),
    ],
    [
      defaultPrinter?.id,
      handleForgetBridge,
      handlePrintSampleReceipt,
      handlePrintTest,
      isLinked,
      printReceiptPending,
      printTestPending,
      setIsManualPairDialogOpen,
      t,
    ],
  );

  return <POSNav items={items} />;
}
