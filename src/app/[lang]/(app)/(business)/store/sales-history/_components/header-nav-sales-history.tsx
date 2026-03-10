"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import POSNav from "@/components/pos/pos-nav";
import { useSalesFilters } from "@/hooks/pos/use-sales-history";
import POSHeader from "@/components/pos/pos-header";
import { usePOSSession } from "@/hooks/pos/use-pos-session";
import { getRolePermissionPolicy } from "@/lib/pos/pos-role-access";
import { Input } from "@/components/ui/input";

export function HeaderNavSalesHistory() {
  const { status, search, setFilter } = useSalesFilters();
  const { currentEmployee } = usePOSSession();
  const salesPermissions = getRolePermissionPolicy(currentEmployee?.role).sales;

  return (
    <div className="sticky top-0 z-30">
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

      {salesPermissions.view && salesPermissions.viewHistory && (
        <POSNav
          items={[
            {
              id: "search-filter",
              type: "slot",
              region: "center",
              order: 1,
              grow: true,
              component: (
                <Input
                  placeholder="Buscar por # venta, factura, referencia, CUFE, cliente, correo o cajero..."
                  value={search}
                  onChange={(event) => setFilter("search", event.target.value)}
                  className="h-10!"
                />
              ),
            },
            {
              id: "select-status",
              type: "slot",
              region: "left",
              order: 2,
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
      )}
    </div>
  );
}
