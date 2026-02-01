"use client";

import POSNav from "@/pos/components/pos-nav";
import POSHeader from "@pos/components/pos-header";
import { useState } from "react";
import { NavSearch } from "./nav-search";
import { StatusFilter } from "./status-filter-products";
import ProductSheet from "./create-product-modal";

export function HeaderNav() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const openCreateProduct = () => {
    setIsCreateModalOpen(true);
  };

  return (
    <div className="sticky top-0 z-30">
      <ProductSheet
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        storeCountry="CO"
      >
        <span className="hidden" />
      </ProductSheet>
      <POSHeader
        buttons={[
          {
            title: "Crear Producto",
            icon: "IconPlus",
            isPrimary: true,
            separatorBefore: true,
            onClick: () => openCreateProduct(),
          },
          {
            title: "Ir a Vender",
            icon: "IconShoppingCart",
            href: "/sell",
          },
        ]}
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
