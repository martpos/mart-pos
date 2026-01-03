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
import { IconMenu } from "@tabler/icons-react";
import { useState } from "react";
import { CancelSaleDialog } from "./cancel-sale-dialog";
import { ReturnSaleDialog } from "./return-sale-dialog";
import { useTranslation } from "react-i18next";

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
    header: function Header() {
      const { t } = useTranslation("store-history-sales", {
        keyPrefix: "columns",
      });
      return t("header_date");
    },
    cell: ({ getValue }) =>
      new Date(getValue<string>()).toLocaleString("es-ES"),
  },
  {
    accessorKey: "employee_name",
    header: function Header() {
      const { t } = useTranslation("store-history-sales", {
        keyPrefix: "columns",
      });
      return t("header_employee");
    },
  },
  {
    accessorKey: "payment_method",
    header: function Header() {
      const { t } = useTranslation("store-history-sales", {
        keyPrefix: "columns",
      });
      return t("header_payment_method");
    },
    cell: ({ getValue }) => getValue(),
  },
  {
    accessorKey: "subtotal",
    header: function Header() {
      const { t } = useTranslation("store-history-sales", {
        keyPrefix: "columns",
      });
      return t("header_subtotal");
    },
    cell: ({ getValue }) => `$${Number(getValue()).toLocaleString()}`,
  },
  {
    accessorKey: "discount",
    header: function Header() {
      const { t } = useTranslation("store-history-sales", {
        keyPrefix: "columns",
      });
      return t("header_discount");
    },
    cell: ({ getValue }) => `$${Number(getValue()).toLocaleString()}`,
  },
  {
    accessorKey: "tax",
    header: function Header() {
      const { t } = useTranslation("store-history-sales", {
        keyPrefix: "columns",
      });
      return t("header_tax");
    },
    cell: ({ getValue }) => `$${Number(getValue()).toLocaleString()}`,
  },
  {
    accessorKey: "total",
    header: function Header() {
      const { t } = useTranslation("store-history-sales", {
        keyPrefix: "columns",
      });
      return t("header_total");
    },
    cell: ({ getValue }) => `$${Number(getValue()).toLocaleString()}`,
  },
  {
    accessorKey: "status",
    header: function Header() {
      const { t } = useTranslation("store-history-sales", {
        keyPrefix: "columns",
      });
      return t("header_status");
    },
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
    header: function Header() {
      const { t } = useTranslation("store-history-sales", {
        keyPrefix: "columns",
      });
      return t("header_actions");
    },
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

  const { t } = useTranslation("store-history-sales", {
    keyPrefix: "columns",
  });

  return (
    <>
      <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <IconMenu className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end">
          <DropdownMenuLabel>{t("menu_label")}</DropdownMenuLabel>

          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              setTimeout(() => setOpenCancel(true), 80);
            }}
          >
            {t("action_cancel")}
          </DropdownMenuItem>

          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              setTimeout(() => setOpenReturn(true), 80);
            }}
          >
            {t("action_return")}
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
