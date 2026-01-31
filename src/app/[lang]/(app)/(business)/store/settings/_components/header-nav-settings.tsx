"use client";

import POSHeader from "@pos/components/pos-header";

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
          },
          {
            title: "Go to sell",
            icon: "IconShoppingCart",
          },
        ]}
      />
    </div>
  );
}
