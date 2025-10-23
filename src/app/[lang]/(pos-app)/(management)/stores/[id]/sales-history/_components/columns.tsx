"use client";

import { ColumnDef } from "@tanstack/react-table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreHorizontal } from "lucide-react";
import { useState } from "react";
import { CancelSaleDialog } from "./cancel-sale-dialog";
import { ReturnSaleDialog } from "./return-sale-dialog";

export type Sale = {
  sale_id: string;
  created_at: string;
  employee_name: string;
  payment_method: string;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  status: string;
  store_id: string;
  cash_register_id: string;
  cash_register_name: string;
};

export const columns: ColumnDef<Sale>[] = [
  {
    accessorKey: "created_at",
    header: "Fecha",
    cell: ({ getValue }) =>
      new Date(getValue<string>()).toLocaleString("es-ES"),
  },
  {
    accessorKey: "employee_name",
    header: "Empleado",
  },
  {
    accessorKey: "payment_method",
    header: "Método de Pago",
    cell: ({ getValue }) => getValue(),
  },
  {
    accessorKey: "subtotal",
    header: "Subtotal",
    cell: ({ getValue }) => `$${Number(getValue()).toFixed(2)}`,
  },
  {
    accessorKey: "discount",
    header: "Descuento",
    cell: ({ getValue }) => `$${Number(getValue()).toFixed(2)}`,
  },
  {
    accessorKey: "tax",
    header: "Impuesto",
    cell: ({ getValue }) => `$${Number(getValue()).toFixed(2)}`,
  },
  {
    accessorKey: "total",
    header: "Total",
    cell: ({ getValue }) => `$${Number(getValue()).toFixed(2)}`,
  },
  {
    accessorKey: "status",
    header: "Estado",
    cell: ({ getValue }) => {
      const status = getValue<string>();
      const color =
        status === "completed"
          ? "text-green-600"
          : status === "canceled"
            ? "text-red-600"
            : "text-yellow-600";
      return <span className={color}>{status}</span>;
    },
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => {
      const sale = row.original;
      return <SaleActions sale={sale} />;
    },
  },
];

function SaleActions({ sale }: { sale: Sale }) {
  const [openCancel, setOpenCancel] = useState(false);
  const [openReturn, setOpenReturn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Acciones</DropdownMenuLabel>

          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              setTimeout(() => setOpenCancel(true), 80);
            }}
          >
            Cancelar factura
          </DropdownMenuItem>

          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              setTimeout(() => setOpenReturn(true), 80);
            }}
          >
            Marcar como devolución
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <CancelSaleDialog
        cashRegisterName={sale.cash_register_name}
        saleId={sale.sale_id}
        storeId={sale.store_id}
        cashRegisterId={sale.cash_register_id}
        open={openCancel}
        onOpenChange={setOpenCancel}
      />

      <ReturnSaleDialog
        cash_register_name={sale.cash_register_name}
        saleId={sale.sale_id}
        storeId={sale.store_id}
        cashRegisterId={sale.cash_register_id}
        open={openReturn}
        onOpenChange={setOpenReturn}
      />
    </>
  );
}
