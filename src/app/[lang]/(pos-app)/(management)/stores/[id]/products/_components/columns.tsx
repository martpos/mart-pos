"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";

export type Product = {
  id: string;
  name: string;
  sku: string | null;
  barcode: string | null;
  price: number;
  cost: number | null;
  status: "active" | "inactive";
  created_at: string;
  updated_at: string;
};

export const columns: ColumnDef<Product>[] = [
  {
    accessorKey: "name",
    header: "Nombre",
    cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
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
    accessorKey: "cost",
    header: "Costo",
    cell: ({ row }) =>
      row.original.cost
        ? `$${Number(row.original.cost).toLocaleString("es-CO")}`
        : "—",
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
      new Date(row.original.created_at).toLocaleDateString("es-CO"),
  },
  {
    accessorKey: "updated_at",
    header: "Actualizado",
    cell: ({ row }) =>
      new Date(row.original.updated_at).toLocaleDateString("es-CO"),
  },
];
