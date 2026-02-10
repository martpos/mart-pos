"use client";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import POSNav from "@/pos/components/pos-nav";
import POSHeader from "@pos/components/pos-header";
import { IconSearch } from "@tabler/icons-react";

export function HeaderNavEmployee() {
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
            href: "/sell",
          },
        ]}
      />
    </div>
  );
}
