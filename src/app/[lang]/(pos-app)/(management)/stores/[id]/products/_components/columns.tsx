/* eslint-disable react-hooks/rules-of-hooks */

"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  IconPencil,
  IconTrash,
  IconCircleOff,
  IconCircleCheck,
  IconTag,
} from "@tabler/icons-react";
import { MoreHorizontal } from "lucide-react";

import { EditProductDialog } from "./edit-product-dialog";
import { ToggleProductDialog } from "./toggle-product-dialog";
import { DeleteProductDialog } from "./delete-product-dialog";
import { AddStockDialog } from "./add-stock-dialog";
import { RemoveStockDialog } from "./remove-stock-dialog";
import { ViewStockDialog } from "./view-stock-dialog";

export type Product = {
  id: string;
  store_id: string;
  category_id: string | null;
  name: string;
  sku: string | null;
  barcode: string | null;
  price: number;
  cost_price: number | null;
  tax: number | null;
  status: "active" | "inactive";
  created_at: string;
  updated_at: string;
};

// ✅ No se usa ningún hook fuera de funciones React
export const columns: ColumnDef<Product>[] = [
  {
    accessorKey: "name",
    header: () => {
      const { t } = useTranslation("store-products");
      return t("table.headers.name");
    },
    cell: ({ row }) => (
      <span className="font-medium flex items-center gap-2">
        <IconTag className="h-4 w-4 text-muted-foreground" />
        {row.original.name}
      </span>
    ),
  },
  {
    accessorKey: "sku",
    header: () => {
      const { t } = useTranslation("store-products");
      return t("table.headers.sku");
    },
    cell: ({ row }) => row.original.sku ?? "—",
  },
  {
    accessorKey: "barcode",
    header: () => {
      const { t } = useTranslation("store-products");
      return t("table.headers.barcode");
    },
    cell: ({ row }) => row.original.barcode ?? "—",
  },
  {
    accessorKey: "price",
    header: () => {
      const { t } = useTranslation("store-products");
      return t("table.headers.price");
    },
    cell: ({ row }) => `$${Number(row.original.price).toLocaleString()}`,
  },
  {
    accessorKey: "cost_price",
    header: () => {
      const { t } = useTranslation("store-products");
      return t("table.headers.cost");
    },
    cell: ({ row }) =>
      row.original.cost_price
        ? `$${Number(row.original.cost_price).toLocaleString()}`
        : "—",
  },
  {
    accessorKey: "tax",
    header: () => {
      const { t } = useTranslation("store-products");
      return t("table.headers.tax");
    },
    cell: ({ row }) => (row.original.tax ? `${row.original.tax}%` : "—"),
  },
  {
    accessorKey: "category_id",
    header: () => {
      const { t } = useTranslation("store-products");
      return t("table.headers.category");
    },
    cell: ({ row }) => row.original.category_id ?? "—",
  },
  {
    accessorKey: "status",
    header: () => {
      const { t } = useTranslation("store-products");
      return t("table.headers.status");
    },
    cell: ({ row }) => {
      const { t } = useTranslation("store-products");
      const isActive = row.original.status === "active";
      return (
        <Badge variant={isActive ? "default" : "secondary"}>
          {isActive ? t("table.status.active") : t("table.status.inactive")}
        </Badge>
      );
    },
  },
  {
    accessorKey: "created_at",
    header: () => {
      const { t } = useTranslation("store-products");
      return t("table.headers.created_at");
    },
    cell: ({ row }) => new Date(row.original.created_at).toLocaleDateString(),
  },
  {
    accessorKey: "updated_at",
    header: () => {
      const { t } = useTranslation("store-products");
      return t("table.headers.updated_at");
    },
    cell: ({ row }) => new Date(row.original.updated_at).toLocaleDateString(),
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => <CellAction {...row.original} />,
  },
];

function CellAction(row: Product) {
  const { t } = useTranslation("store-products");
  const product = row;
  const [menuOpen, setMenuOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isToggleDialogOpen, setIsToggleDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isAddStockDialogOpen, setIsAddStockDialogOpen] = useState(false);
  const [isRemoveStockDialogOpen, setIsRemoveStockDialogOpen] = useState(false);
  const [isViewStockDialogOpen, setIsViewStockDialogOpen] = useState(false);

  return (
    <>
      <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end">
          <DropdownMenuLabel>{t("table.actions.label")}</DropdownMenuLabel>

          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              setTimeout(() => setIsEditDialogOpen(true), 80);
            }}
          >
            <IconPencil className="mr-2 h-4 w-4" /> {t("table.actions.edit")}
          </DropdownMenuItem>

          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              setTimeout(() => setIsToggleDialogOpen(true), 80);
            }}
          >
            {product.status === "active" ? (
              <>
                <IconCircleOff className="mr-2 h-4 w-4" />{" "}
                {t("table.actions.deactivate")}
              </>
            ) : (
              <>
                <IconCircleCheck className="mr-2 h-4 w-4" />{" "}
                {t("table.actions.activate")}
              </>
            )}
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              setTimeout(() => setIsDeleteDialogOpen(true), 80);
            }}
            variant="destructive"
          >
            <IconTrash className="mr-2 h-4 w-4" /> {t("table.actions.delete")}
          </DropdownMenuItem>

          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              setTimeout(() => setIsAddStockDialogOpen(true), 80);
            }}
          >
            <IconCircleCheck className="mr-2 h-4 w-4" />{" "}
            {t("table.actions.add_stock")}
          </DropdownMenuItem>

          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              setTimeout(() => setIsRemoveStockDialogOpen(true), 80);
            }}
          >
            <IconCircleOff className="mr-2 h-4 w-4" />{" "}
            {t("table.actions.remove_stock")}
          </DropdownMenuItem>

          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              setTimeout(() => setIsViewStockDialogOpen(true), 80);
            }}
          >
            <IconTag className="mr-2 h-4 w-4" /> {t("table.actions.view_stock")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* ✅ Diálogos */}
      <EditProductDialog
        product={product}
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
      />

      <ToggleProductDialog
        product={product}
        open={isToggleDialogOpen}
        onOpenChange={setIsToggleDialogOpen}
      />

      <DeleteProductDialog
        product={product}
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      />

      <AddStockDialog
        product={product}
        open={isAddStockDialogOpen}
        onOpenChange={setIsAddStockDialogOpen}
      />

      <RemoveStockDialog
        product={product}
        open={isRemoveStockDialogOpen}
        onOpenChange={setIsRemoveStockDialogOpen}
      />

      <ViewStockDialog
        product={product}
        open={isViewStockDialogOpen}
        onOpenChange={setIsViewStockDialogOpen}
      />
    </>
  );
}
