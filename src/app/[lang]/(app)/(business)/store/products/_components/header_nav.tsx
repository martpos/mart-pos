"use client";

import { POSNav } from "@features/pos";
import { POSHeader } from "@features/pos";
import { useState } from "react";
import { NavSearch } from "./nav-search";
import { StatusFilter } from "./status-filter-products";
import ProductSheet from "./create-product-modal";
import { CreateQuickProductSheet } from "./create-quick-product-sheet";
import { usePOSSession } from "@features/pos";
import { getRolePermissionPolicy } from "@features/pos";
import { usePlanLimit } from "@features/billing";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { useStore } from "@features/stores";
import { useActiveStoreEnvironment } from "@features/stores";
import { useSandboxProductsCount } from "@features/inventory";
import { CreateProductDropdownButton } from "./create-product-dropdown-button";

export function HeaderNav() {
  const { t } = useTranslation("app-business-nav");
  const [isQuickCreateOpen, setIsQuickCreateOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const { currentEmployee } = usePOSSession();
  const activeStoreId = useStore((state) => state.activeStore?.id);
  const activeStoreCountry = useStore((state) => state.activeStore?.country);
  const { environment } = useActiveStoreEnvironment(activeStoreId);
  const productPermissions = getRolePermissionPolicy(currentEmployee?.role).products;
  const productLimit = usePlanLimit("products");
  const sandboxProductsCountQuery = useSandboxProductsCount(activeStoreId);
  const isCreateDisabled =
    environment === "sandbox" &&
    ((sandboxProductsCountQuery.data ?? 0) >= 10 ||
      (productLimit.isReady &&
        productLimit.hasLimit &&
        productLimit.reached));

  const validateCanCreate = () => {
    if (!productPermissions.create) return;
    if (isCreateDisabled) {
      toast.error(
        t("limits.productsReached", {
          used: productLimit.used,
          limit: productLimit.limit,
        }),
      );
      return false;
    }
    return true;
  };

  const openQuickCreateProduct = () => {
    if (!validateCanCreate()) return;
    setIsQuickCreateOpen(true);
  };

  const openDetailedCreateProduct = () => {
    if (!validateCanCreate()) return;
    setIsCreateModalOpen(true);
  };

  const headerButtons = [
    {
      title: t("actions.goToSell"),
      icon: "IconShoppingCart" as const,
      href: "/sell",
    },
  ];

  return (
    <div className="sticky top-0 z-30">
      {productPermissions.create && (
        <>
          <CreateQuickProductSheet
            isOpen={isQuickCreateOpen}
            onClose={() => setIsQuickCreateOpen(false)}
            storeCountry={activeStoreCountry ?? "US"}
          />
          <ProductSheet
            isOpen={isCreateModalOpen}
            onClose={() => setIsCreateModalOpen(false)}
            storeCountry={activeStoreCountry ?? "US"}
          />
        </>
      )}
      <POSHeader
        buttons={headerButtons}
        customActions={
          productPermissions.create ? (
            <CreateProductDropdownButton
              disabled={isCreateDisabled}
              onQuickCreate={openQuickCreateProduct}
              onCreateUnit={openDetailedCreateProduct}
            />
          ) : null
        }
      />

      <POSNav
        items={[
          {
            id: "product-search",
            type: "slot",
            region: "left",
            order: 1,
            grow: true,
            component: <NavSearch />,
          },
          {
            id: "status-filter-slot",
            type: "slot",
            region: "right",
            order: 2,
            component: <StatusFilter />,
          },
        ]}
      />
    </div>
  );
}
