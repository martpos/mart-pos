"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import POSNav from "@/pos/components/pos-nav";
import { useStockFilters } from "@/pos/hooks/use-stock-movements";
import POSHeader from "@pos/components/pos-header";

export function HeaderNavStock() {
  const { type, setFilter } = useStockFilters();

  return (
    <div className="sticky top-0 z-30 bg-background">
      <POSHeader
        buttons={[
          {
            title: "Create Product",
            icon: "IconPlus",
            isPrimary: true,
            separatorBefore: true,
          },
          { title: "Go to sell", icon: "IconShoppingCart" },
        ]}
      />

      <POSNav
        items={[
          {
            id: "type-filter-slot",
            type: "slot",
            region: "right",
            order: 2,
            component: (
              <Select
                value={type}
                onValueChange={(val) => setFilter("type", val as any)}
              >
                <SelectTrigger className="h-10! w-full">
                  <SelectValue placeholder="Movement Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Movements</SelectItem>
                  <SelectItem value="in">Entry (+)</SelectItem>
                  <SelectItem value="out">Exit (-)</SelectItem>
                  <SelectItem value="adjust">Adjustment</SelectItem>
                </SelectContent>
              </Select>
            ),
          },
        ]}
      />
    </div>
  );
}
