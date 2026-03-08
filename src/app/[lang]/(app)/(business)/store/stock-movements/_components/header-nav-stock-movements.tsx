"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import POSNav from "@/components/pos/pos-nav";
import { useStockFilters } from "@/hooks/pos/use-stock-movements";
import POSHeader from "@/components/pos/pos-header";

export function HeaderNavStock() {
  const { type, setFilter } = useStockFilters();

  return (
    <div className="sticky top-0 z-30 bg-background">
      <POSHeader
        buttons={[
          {
            title: "Ir a Vender",
            icon: "IconShoppingCart",
            href: "/sell",
            isPrimary: true,
          },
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
