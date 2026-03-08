"use client";

import POSHeader from "@/components/pos/pos-header";

export function HeaderNavElectronicInvoicing() {
  return (
    <div className="sticky top-0 z-30">
      <POSHeader
        buttons={[
          {
            title: "Go to sell",
            icon: "IconShoppingCart",
            href: "/sell",
            isPrimary: true,
          },
        ]}
      />
    </div>
  );
}
