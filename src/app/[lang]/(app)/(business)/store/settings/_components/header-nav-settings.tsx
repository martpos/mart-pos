"use client";

import POSHeader from "@/components/pos/pos-header";

export function HeaderNavStoreSettings() {
  return (
    <div className="sticky top-0 z-30">
      <POSHeader
        buttons={[
          {
            title: "Create Product",
            icon: "IconPlus",
            isPrimary: true,
            separatorBefore: true,
            href: "/store/products",
          },
          {
            title: "Go to sell",
            icon: "IconShoppingCart",
            href: "/sell",
          },
        ]}
      />
    </div>
  );
}
