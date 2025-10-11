"use client";

import { useState } from "react";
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

import { EditProductDialog } from "./EditProductDialog";
import { ToggleProductDialog } from "./ToggleProductDialog";
import { DeleteProductDialog } from "./DeleteProductDialog";
import { AddStockDialog } from "./AddStockDialog";
import { RemoveStockDialog } from "./RemoveStockDialog";
import { ViewStockDialog } from "./ViewStockDialog";

// =====================
// 🔹 Tipado base (refleja la tabla completa)
// =====================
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

// =====================
// 📊 Columnas
// =====================
export const columns: ColumnDef<Product>[] = [
  {
    accessorKey: "name",
    header: "Nombre",
    cell: ({ row }) => (
      <span className="font-medium flex items-center gap-2">
        <IconTag className="h-4 w-4 text-muted-foreground" />
        {row.original.name}
      </span>
    ),
  },
  {
    accessorKey: "sku",
    header: "SKU",
    cell: ({ row }) => row.original.sku ?? "—",
  },
  {
    accessorKey: "barcode",
    header: "Código de barras",
    cell: ({ row }) => row.original.barcode ?? "—",
  },
  {
    accessorKey: "price",
    header: "Precio",
    cell: ({ row }) => `$${Number(row.original.price).toLocaleString("es-CO")}`,
  },
  {
    accessorKey: "cost_price",
    header: "Costo",
    cell: ({ row }) =>
      row.original.cost_price
        ? `$${Number(row.original.cost_price).toLocaleString("es-CO")}`
        : "—",
  },
  {
    accessorKey: "tax",
    header: "Impuesto (%)",
    cell: ({ row }) => (row.original.tax ? `${row.original.tax}%` : "—"),
  },
  {
    accessorKey: "category_id",
    header: "Categoría",
    cell: ({ row }) =>
      row.original.category_id ? row.original.category_id : "—",
  },
  {
    accessorKey: "status",
    header: "Estado",
    cell: ({ row }) => (
      <Badge
        variant={row.original.status === "active" ? "default" : "secondary"}
      >
        {row.original.status === "active" ? "Activo" : "Inactivo"}
      </Badge>
    ),
  },
  {
    accessorKey: "created_at",
    header: "Creado",
    cell: ({ row }) =>
      new Date(row.original.created_at).toLocaleDateString("es-CO", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }),
  },
  {
    accessorKey: "updated_at",
    header: "Actualizado",
    cell: ({ row }) =>
      new Date(row.original.updated_at).toLocaleDateString("es-CO", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }),
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => {
      const product = row.original;
      return <CellAction {...product} />;
    },
  },
];

// =====================
// ⚙️ Componente de acciones
// =====================
function CellAction(row: Product) {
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
          <DropdownMenuLabel>Acciones</DropdownMenuLabel>

          {/* ✏️ Editar */}
          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              setTimeout(() => setIsEditDialogOpen(true), 80);
            }}
          >
            <IconPencil className="mr-2 h-4 w-4" /> Editar producto
          </DropdownMenuItem>

          {/* 🚫 Activar / Desactivar */}
          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              setTimeout(() => setIsToggleDialogOpen(true), 80);
            }}
          >
            {product.status === "active" ? (
              <>
                <IconCircleOff className="mr-2 h-4 w-4" /> Desactivar
              </>
            ) : (
              <>
                <IconCircleCheck className="mr-2 h-4 w-4" /> Activar
              </>
            )}
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          {/* 🗑 Eliminar */}
          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              setTimeout(() => setIsDeleteDialogOpen(true), 80);
            }}
            className="text-red-600 focus:text-red-600"
          >
            <IconTrash className="mr-2 h-4 w-4" /> Eliminar
          </DropdownMenuItem>
          {/* ➕ Agregar stock */}
          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              setTimeout(() => setIsAddStockDialogOpen(true), 80);
            }}
          >
            <IconCircleCheck className="mr-2 h-4 w-4" /> Agregar stock
          </DropdownMenuItem>

          {/* ➖ Quitar stock */}
          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              setTimeout(() => setIsRemoveStockDialogOpen(true), 80);
            }}
          >
            <IconCircleOff className="mr-2 h-4 w-4" /> Quitar stock
          </DropdownMenuItem>

          {/* 📦 Ver stock */}
          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              setTimeout(() => setIsViewStockDialogOpen(true), 80);
            }}
          >
            <IconTag className="mr-2 h-4 w-4" /> Ver stock
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* ✏️ Editar producto */}
      <EditProductDialog
        product={product}
        open={isEditDialogOpen}
        onOpenChange={(open) => {
          setIsEditDialogOpen(open);
          if (!open) setMenuOpen(false);
        }}
      />

      {/* 🚫 Activar/Desactivar */}
      <ToggleProductDialog
        product={product}
        open={isToggleDialogOpen}
        onOpenChange={(open) => {
          setIsToggleDialogOpen(open);
          if (!open) setMenuOpen(false);
        }}
      />

      {/* 🗑 Eliminar */}
      <DeleteProductDialog
        product={product}
        open={isDeleteDialogOpen}
        onOpenChange={(open) => {
          setIsDeleteDialogOpen(open);
          if (!open) setMenuOpen(false);
        }}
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
