"use client";

import POSNav from "@/pos/components/pos-nav";
import POSHeader from "@pos/components/pos-header";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useSalesFilters } from "@/pos/hooks/use-sales-history";
import { IconFilter } from "@tabler/icons-react";
import { useRouter } from "next/navigation";

export function HeaderNavSalesHistory() {
  const router = useRouter();
  const { status, setFilter } = useSalesFilters();

  return (
    <div className="sticky top-0 z-30">
      <POSHeader
        buttons={[
          {
            title: "Ir a vender",
            icon: "IconShoppingCart",
            isPrimary: true,
            onClick: () => router.push("/pos/sell"),
          },
        ]}
      />

      <POSNav
        items={[
          {
            id: "select-status",
            type: "slot",
            region: "left",
            order: 1,
            grow: false,
            component: (
              <Select
                value={status}
                onValueChange={(value) => setFilter("status", value)}
              >
                <SelectTrigger className="h-10! w-full">
                  <SelectValue placeholder="Estado de venta" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas las ventas</SelectItem>
                  <SelectItem value="completed">Completadas</SelectItem>
                  <SelectItem value="returned">Devoluciones</SelectItem>
                  <SelectItem value="canceled">Anuladas</SelectItem>
                </SelectContent>
              </Select>
            ),
          },
        ]}
      />
    </div>
  );
}
