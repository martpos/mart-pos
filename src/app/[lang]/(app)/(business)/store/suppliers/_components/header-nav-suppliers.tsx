"use client";

import POSHeader from "@/components/pos/pos-header";
import { useTranslation } from "react-i18next";

export function HeaderNavSuppliers() {
  const { t } = useTranslation("app-business-nav");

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
