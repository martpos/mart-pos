"use client";
import { ColumnDef } from "@tanstack/react-table";

export type StockMovement = {
  id: string;
  date: string;
  type: string;
  quantity: number;
  unit_cost: number | null;
  reason: string | null;
  product_id: string;
  created_by: string;
};

export const columns: ColumnDef<StockMovement>[] = [
  {
    accessorKey: "date",
    header: "Fecha",
    cell: ({ getValue }) =>
      new Date(getValue<string>()).toLocaleString("es-ES"),
  },
  {
    accessorKey: "type",
    header: "Tipo",
    cell: ({ getValue }) => {
      const t = getValue<string>();
      const color =
        t === "in"
          ? "text-green-600"
          : t === "out"
            ? "text-red-600"
            : "text-yellow-600";
      const label = t === "in" ? "Entrada" : t === "out" ? "Salida" : "Ajuste";
      return <span className={color}>{label}</span>;
    },
  },
  {
    accessorKey: "product_id",
    header: "Producto ID",
  },
  {
    accessorKey: "quantity",
    header: "Cantidad",
    cell: ({ getValue }) => Number(getValue()).toFixed(2),
  },
  {
    accessorKey: "unit_cost",
    header: "Costo Unitario",
    cell: ({ getValue }) =>
      getValue() ? `$${Number(getValue()).toFixed(2)}` : "-",
  },
  {
    accessorKey: "reason",
    header: "Motivo",
    cell: ({ getValue }) => getValue() || "-",
  },
  // {
  //   accessorKey: "created_by",
  //   header: "Creado por",
  // },
];
