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
  IconUser,
} from "@tabler/icons-react";
import { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { ChangeRoleDialog } from "./change-role-dialog";
import { EditEmployeeDialog } from "./edit-employee-dialog";
import { ToggleEmployeeStatusDialog } from "./toggle-employee-status-dialog";

export type Employee = {
  id: string;
  full_name: string;
  email: string | null;
  role: "owner" | "admin" | "cashier";
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
  phone_number?: string | null;
  photo?: string | null;
};

export const columns: ColumnDef<Employee>[] = [
  {
    accessorKey: "photo_url",
    header: "",
    cell: ({ row }) => {
      const photo = row.original.photo;
      return (
        <div className="flex items-center justify-center">
          {photo ? (
            <Image
              src={photo}
              alt={row.original.full_name}
              width={36}
              height={36}
              className="rounded-full object-cover"
            />
          ) : (
            <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 text-sm font-semibold">
              {row.original.full_name.charAt(0).toUpperCase()}
            </div>
          )}
        </div>
      );
    },
  },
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
    cell: ({ row }) => row.original.email ?? "None",
  },
  {
    accessorKey: "phone",
    header: "Teléfono",
    cell: ({ row }) => row.original.phone_number ?? "None",
  },
  {
    accessorKey: "role",
    header: "Rol",
    cell: ({ row }) => (
      <Badge variant="secondary" className="capitalize">
        {row.original.role}
      </Badge>
    ),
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
  {
    id: "actions",
    header: "",
    cell: ({ row }) => {
      const employee = row.original;

      return <CellAction {...employee} />;
    },
  },
];

function CellAction(row: Employee) {
  const employee = row;
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false);
  const [isToggleDialogOpen, setIsToggleDialogOpen] = useState(false);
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
              setTimeout(() => setIsEditDialogOpen(true), 80);
            }}
          >
            <IconPencil className="mr-2 h-4 w-4" /> Editar información
          </DropdownMenuItem>

          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              setTimeout(() => setIsRoleDialogOpen(true), 80);
            }}
          >
            <IconUser className="mr-2 h-4 w-4" /> Cambiar rol
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              setTimeout(() => setIsToggleDialogOpen(true), 80);
            }}
            variant={employee.is_active ? "destructive" : "default"}
          >
            {employee.is_active ? (
              <>
                <IconCircleOff className="mr-2 h-4 w-4" /> Desactivar
              </>
            ) : (
              <>
                <IconCircleCheck className="mr-2 h-4 w-4" /> Activar
              </>
            )}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Modales externos */}
      <EditEmployeeDialog
        employee={employee}
        open={isEditDialogOpen}
        onOpenChange={(open) => {
          setIsEditDialogOpen(open);
          if (!open) setMenuOpen(false);
        }}
      />

      <ChangeRoleDialog
        employee={{
          role: employee.role as "admin" | "cashier",
          id: employee.id,
          full_name: employee.full_name,
        }}
        open={isRoleDialogOpen}
        onOpenChange={(open) => {
          setIsRoleDialogOpen(open);
          if (!open) setMenuOpen(false);
        }}
      />

      <ToggleEmployeeStatusDialog
        employee={employee}
        open={isToggleDialogOpen}
        onOpenChange={(open) => {
          setIsToggleDialogOpen(open);
          if (!open) setMenuOpen(false);
        }}
      />
    </>
  );
}
