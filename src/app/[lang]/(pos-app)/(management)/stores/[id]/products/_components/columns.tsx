/* eslint-disable react-hooks/rules-of-hooks */

"use client";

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
  IconCircleCheck,
  IconCircleOff,
  IconPencil,
  IconPhotoOff,
  IconTag,
} from "@tabler/icons-react";
import { ColumnDef } from "@tanstack/react-table";
import { IconMenu } from "@tabler/icons-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { AddStockDialog } from "./add-stock-dialog";
import { EditProductDialog } from "./edit-product-dialog";
import { RemoveStockDialog } from "./remove-stock-dialog";
import { ToggleProductDialog } from "./toggle-product-dialog";
import { ViewStockDialog } from "./view-stock-dialog";
import { RemoveStockWithExpDialog } from "./remove-stock-with-exp-dialog";
import Image from "next/image";

export type Product = {
  id: string;
  store_id: string;
  category_id: string | null;
  name: string;
  sku: string | null;
  barcode: string | null;
  image_url: string | null;

  price: number;
  secondary_price: number | null;
  tertiary_price: number | null;

  has_expiration: boolean;
  cost_price: number | null;
  tax: number | null;
  status: "active" | "inactive";
  created_at: string;
  updated_at: string;
  store_country: string;
};

export const columns: ColumnDef<Product>[] = [
  {
    accessorKey: "image_url",
    header: () => {
      return "Image";
    },
    cell: ({ row }) => {
      const imageUrl = row.original.image_url;
      const name = row.original.name;

      if (!imageUrl) {
        return (
          <div className="flex h-10 w-10 items-center justify-center rounded-md border bg-muted text-muted-foreground">
            <IconPhotoOff className="h-4 w-4 stroke-1" />
          </div>
        );
      }

      return (
        <Image
          src={imageUrl}
          alt={name}
          className="h-10 w-10 rounded-md object-cover"
          width={40}
          height={40}
        />
      );
    },
  },
  {
    accessorKey: "name",
    header: () => {
      const { t } = useTranslation("store-products");
      return t("table.headers.name");
    },
    cell: ({ row }) => (
      <span className="font-medium flex items-center gap-2">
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

  /* ───────────── COLUMNAS CALCULADAS ───────────── */

  {
    id: "final_price",
    header: () => {
      const { t } = useTranslation("store-products");
      return t("table.headers.final_price");
    },
    cell: ({ row }) => {
      const price = Number(row.original.price);
      const tax = Number(row.original.tax ?? 0);
      const finalPrice = price + price * (tax / 100);

      return `$${finalPrice.toLocaleString()}`;
    },
  },
  {
    id: "profit",
    header: () => {
      const { t } = useTranslation("store-products");
      return t("table.headers.profit");
    },
    cell: ({ row }) => {
      const price = Number(row.original.price);
      const tax = Number(row.original.tax ?? 0);
      const cost = row.original.cost_price;

      if (cost === null) return "—";

      const finalPrice = price + price * (tax / 100);
      const profit = finalPrice - cost;

      return `$${profit.toLocaleString()}`;
    },
  },

  /* ───────────── PRECIOS EXTRA ───────────── */

  {
    accessorKey: "secondary_price",
    header: () => {
      const { t } = useTranslation("store-products");
      return t("table.headers.secondary_price");
    },
    cell: ({ row }) =>
      row.original.secondary_price !== null
        ? `$${Number(row.original.secondary_price).toLocaleString()}`
        : "—",
  },
  {
    accessorKey: "tertiary_price",
    header: () => {
      const { t } = useTranslation("store-products");
      return t("table.headers.tertiary_price");
    },
    cell: ({ row }) =>
      row.original.tertiary_price !== null
        ? `$${Number(row.original.tertiary_price).toLocaleString()}`
        : "—",
  },

  /* ───────────── RESTO SIN CAMBIOS ───────────── */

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
  const [isAddStockDialogOpen, setIsAddStockDialogOpen] = useState(false);
  const [isRemoveStockDialogOpen, setIsRemoveStockDialogOpen] = useState(false);
  const [isViewStockDialogOpen, setIsViewStockDialogOpen] = useState(false);
  const [isRemoveStockWithExpOpen, setIsRemoveStockWithExpOpen] =
    useState(false);

  return (
    <>
      <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <IconMenu className="h-4 w-4" />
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
                <IconCircleOff className="mr-2 h-4 w-4" />
                {t("table.actions.deactivate")}
              </>
            ) : (
              <>
                <IconCircleCheck className="mr-2 h-4 w-4" />
                {t("table.actions.activate")}
              </>
            )}
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              setTimeout(() => setIsAddStockDialogOpen(true), 80);
            }}
          >
            <IconCircleCheck className="mr-2 h-4 w-4" />
            {t("table.actions.add_stock")}
          </DropdownMenuItem>

          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              setTimeout(() => {
                product.has_expiration
                  ? setIsRemoveStockWithExpOpen(true)
                  : setIsRemoveStockDialogOpen(true);
              }, 80);
            }}
          >
            <IconCircleOff className="mr-2 h-4 w-4" />
            {t("table.actions.remove_stock")}
          </DropdownMenuItem>

          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              setTimeout(() => setIsViewStockDialogOpen(true), 80);
            }}
          >
            <IconTag className="mr-2 h-4 w-4" />
            {t("table.actions.view_stock")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <EditProductDialog
        storeCountry={product.store_country}
        product={product}
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
      />

      <ToggleProductDialog
        product={product}
        open={isToggleDialogOpen}
        onOpenChange={setIsToggleDialogOpen}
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

      <RemoveStockWithExpDialog
        storeId={product.store_id}
        product={product}
        open={isRemoveStockWithExpOpen}
        onOpenChange={setIsRemoveStockWithExpOpen}
      />

      <ViewStockDialog
        product={product}
        open={isViewStockDialogOpen}
        onOpenChange={setIsViewStockDialogOpen}
      />
    </>
  );
}
