"use client";

import POSNav from "@/components/pos/pos-nav";
import POSHeader from "@/components/pos/pos-header";
import { useState } from "react";
import { NavSearch } from "./nav-search";
import { StatusFilter } from "./status-filter-products";
import ProductSheet from "./create-product-modal";
import { usePOSSession } from "@/hooks/pos/use-pos-session";
import { getRolePermissionPolicy } from "@/lib/pos/pos-role-access";
import { usePlanLimit } from "@/hooks/use-plan-limits";
import { toast } from "sonner";

export function HeaderNav() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const { currentEmployee } = usePOSSession();
  const productPermissions = getRolePermissionPolicy(currentEmployee?.role).products;
  const productLimit = usePlanLimit("products");

  const openCreateProduct = () => {
    if (!productPermissions.create) return;
    if (productLimit.hasLimit && productLimit.reached) {
      toast.error(
        `Límite de productos alcanzado (${productLimit.used} de ${productLimit.limit}).`,
      );
      return;
    }
    setIsCreateModalOpen(true);
  };

  const headerButtons = [
    ...(productPermissions.create
      ? [
          {
            title: "Crear Producto",
            icon: "IconPlus" as const,
            isPrimary: true,
            separatorBefore: true,
            onClick: () => openCreateProduct(),
          },
        ]
      : []),
    {
      title: "Ir a Vender",
      icon: "IconShoppingCart" as const,
      href: "/sell",
    },
  ];

  return (
    <div className="sticky top-0 z-30">
      {productPermissions.create && (
        <ProductSheet
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          storeCountry="CO"
        />
      )}
      <POSHeader buttons={headerButtons} />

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
