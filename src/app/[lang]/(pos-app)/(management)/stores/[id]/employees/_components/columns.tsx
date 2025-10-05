"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";

export type Employee = {
  id: string;
  full_name: string;
  email: string | null;
  role: "owner" | "admin" | "cashier";
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
};

export const columns: ColumnDef<Employee>[] = [
  {
    accessorKey: "full_name",
    header: "Nombre",
    cell: ({ row }) => (
      <span className="font-medium">{row.original.full_name}</span>
    ),
  },
  {
    accessorKey: "email",
    header: "Email",
    cell: ({ row }) => row.original.email ?? "—",
  },
  {
    accessorKey: "role",
    header: "Rol",
    cell: ({ row }) => <Badge variant={"secondary"}>{row.original.role}</Badge>,
  },
  {
    accessorKey: "is_active",
    header: "Activo",
    cell: ({ row }) =>
      row.original.is_active ? (
        <Badge variant="outline">Sí</Badge>
      ) : (
        <Badge variant="destructive">No</Badge>
      ),
  },
  {
    accessorKey: "last_login_at",
    header: "Último acceso",
    cell: ({ row }) =>
      row.original.last_login_at
        ? new Date(row.original.last_login_at).toLocaleString("es-CO")
        : "Nunca",
  },
  {
    accessorKey: "created_at",
    header: "Creado",
    cell: ({ row }) =>
      new Date(row.original.created_at).toLocaleDateString("es-CO"),
  },
];
