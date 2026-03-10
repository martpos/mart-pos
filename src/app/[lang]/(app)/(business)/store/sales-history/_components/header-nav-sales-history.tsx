"use client";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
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
import { IconSearch, IconX } from "@tabler/icons-react";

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

      <POSNav
        items={[
          {
            id: "search-filter",
            type: "slot",
            region: "center",
            order: 1,
            grow: true,
            component: (
                <InputGroup className="h-10!">
                  <InputGroupAddon align="inline-start">
                    <InputGroupText>
                      <IconSearch className="size-4" />
                    </InputGroupText>
                </InputGroupAddon>
                <InputGroupInput
                  placeholder="Buscar por # venta, factura, referencia, CUFE, cliente, correo o cajero..."
                    value={search}
                    onChange={(event) => setFilter("search", event.target.value)}
                    className="text-base"
                  />
                  {search.trim().length > 0 && (
                    <InputGroupAddon align="inline-end">
                      <InputGroupButton
                        size="icon-sm"
                        aria-label="Limpiar búsqueda"
                        onClick={() => setFilter("search", "")}
                      >
                        <IconX className="size-4" />
                      </InputGroupButton>
                    </InputGroupAddon>
                  )}
                </InputGroup>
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
    </div>
  );
}
