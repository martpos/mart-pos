"use client";

import POSHeader from "@/components/pos/pos-header";
import { useMposCoreBridgeController } from "@/lib/mpos-core/bridge-controller";
import { useTranslation } from "react-i18next";

export function PrintersHeader() {
  const { t } = useTranslation("settings");
  const {
    handleRefreshAll,
  } = useMposCoreBridgeController();

  return (
    <POSHeader
      buttons={[
        {
          title: t("agent-card.printers_refresh"),
          icon: "IconRefresh" as const,
          onClick: () => void handleRefreshAll(),
        },
        {
          title: t("actions.goToStore"),
          icon: "IconBuildingStore" as const,
          href: "/store/dashboard",
          isPrimary: true,
          separatorBefore: true,
        },
      ]}
    />
  );
}
