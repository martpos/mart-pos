"use client";

import POSNav from "@/pos/components/pos-nav";
import POSHeader from "@pos/components/pos-header";
import { NavSearch } from "./nav-search";
import { StatusFilter } from "./status-filter-products";
import { useQueryState } from "nuqs";

export function HeaderNav() {
  const [, setIsCreate] = useQueryState("create");

  return (
    <div className="sticky top-0 z-30">
      <POSHeader
        buttons={[
          {
            title: "Crear Producto",
            icon: "IconPlus",
            isPrimary: true,
            separatorBefore: true,
            onClick: () => setIsCreate("true"),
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
