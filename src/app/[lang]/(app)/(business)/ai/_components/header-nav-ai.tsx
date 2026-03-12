"use client";

import POSHeader from "@/components/pos/pos-header";
import { useTranslation } from "react-i18next";

export function HeaderNavAI() {
  const { t } = useTranslation("app-common");

  return (
    <div className="sticky top-0 z-30">
      <POSHeader
        buttons={[
          {
            title: t("actions.goToSell"),
            icon: "IconShoppingCart",
            href: "/sell",
            isPrimary: true,
          },
        ]}
      />
    </div>
  );
}
