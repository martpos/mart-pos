"use client";

import POSNav from "@/components/pos/pos-nav";
import POSHeader from "@/components/pos/pos-header";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  type ElectronicInvoiceStatusFilter,
  useElectronicInvoicingFilters,
} from "@/hooks/pos/use-electronic-invoicing-filters";

export function HeaderNavElectronicInvoicing() {
  const { status, search, setSearch, setStatus } =
    useElectronicInvoicingFilters();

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
      <POSNav
        items={[
          {
            id: "status-filter",
            type: "slot",
            region: "left",
            order: 2,
            component: (
              <Select
                value={status}
                onValueChange={(value) =>
                  setStatus(value as ElectronicInvoiceStatusFilter)
                }
              >
                <SelectTrigger className="h-10! w-full">
                  <SelectValue placeholder="Estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="submitted">Submitted</SelectItem>
                  <SelectItem value="validated">Validated</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
            ),
          },
          {
            id: "search-filter",
            type: "slot",
            region: "center",
            order: 1,
            component: (
              <Input
                placeholder="Buscar por número de venta, número de factura, CUFE, cliente, cajero o error..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="h-10!"
              />
            ),
          },
        ]}
      />
    </div>
  );
}
