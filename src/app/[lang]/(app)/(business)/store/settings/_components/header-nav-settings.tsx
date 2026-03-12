"use client";

import POSHeader from "@/components/pos/pos-header";
import { useTranslation } from "react-i18next";

export function HeaderNavStoreSettings() {
  const { t } = useTranslation("app-business-nav");

  return (
    <div className="sticky top-0 z-30">
      <POSHeader
        buttons={[
          {
            title: t("actions.createProduct"),
            icon: "IconPlus",
            isPrimary: true,
            separatorBefore: true,
            href: "/store/products",
          },
          {
            title: t("actions.goToSell"),
            icon: "IconShoppingCart",
            href: "/sell",
          },
        ]}
      />
    </div>
  );
}
