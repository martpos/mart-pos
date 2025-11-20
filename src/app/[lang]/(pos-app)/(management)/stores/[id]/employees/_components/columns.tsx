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
  IconCircleCheck,
  IconCircleOff,
  IconPencil,
  IconUser,
} from "@tabler/icons-react";
import { MoreHorizontal } from "lucide-react";
import Image from "next/image";

import { EditEmployeeDialog } from "./edit-employee-dialog";
import { ChangeRoleDialog } from "./change-role-dialog";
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

/* ------------------------------
📌 Columnas con internacionalización
-------------------------------- */
export const columns: ColumnDef<Employee>[] = [
  {
    accessorKey: "photo",
    header: "",
    cell: ({ row }) => {
      const employee = row.original;
      return (
        <div className="flex items-center justify-center">
          {employee.photo ? (
            <Image
              src={employee.photo}
              alt={employee.full_name}
              width={36}
              height={36}
              className="rounded-full object-cover"
            />
          ) : (
            <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 text-sm font-semibold">
              {employee.full_name.charAt(0).toUpperCase()}
            </div>
          )}
        </div>
      );
    },
  },

  {
    accessorKey: "full_name",
    header: () => {
      const { t } = useTranslation("store-employees");
      return t("table.columns.full_name");
    },
    cell: ({ row }) => (
      <span className="font-medium">{row.original.full_name}</span>
    ),
  },

  {
    accessorKey: "email",
    header: () => {
      const { t } = useTranslation("store-employees");
      return t("table.columns.email");
    },
    cell: ({ row }) =>
      row.original.email ?? (
        <span className="opacity-50">
          {useTranslation("store-employees").t("table.values.none")}
        </span>
      ),
  },

  {
    accessorKey: "phone_number",
    header: () => {
      const { t } = useTranslation("store-employees");
      return t("table.columns.phone");
    },
    cell: ({ row }) =>
      row.original.phone_number ?? (
        <span className="opacity-50">
          {useTranslation("store-employees").t("table.values.none")}
        </span>
      ),
  },

  {
    accessorKey: "role",
    header: () => {
      const { t } = useTranslation("store-employees");
      return t("table.columns.role");
    },
    cell: ({ row }) => (
      <Badge variant="secondary" className="capitalize">
        {row.original.role}
      </Badge>
    ),
  },

  {
    accessorKey: "is_active",
    header: () => {
      const { t } = useTranslation("store-employees");
      return t("table.columns.active");
    },
    cell: ({ row }) => {
      const { t } = useTranslation("store-employees");
      const isActive = row.original.is_active;

      return (
        <Badge variant={isActive ? "outline" : "destructive"}>
          {isActive ? t("table.values.yes") : t("table.values.no")}
        </Badge>
      );
    },
  },

  {
    accessorKey: "last_login_at",
    header: () => {
      const { t } = useTranslation("store-employees");
      return t("table.columns.last_login");
    },
    cell: ({ row }) => {
      const { t } = useTranslation("store-employees");
      return row.original.last_login_at
        ? new Date(row.original.last_login_at).toLocaleString()
        : t("table.values.never");
    },
  },

  {
    accessorKey: "created_at",
    header: () => {
      const { t } = useTranslation("store-employees");
      return t("table.columns.created");
    },
    cell: ({ row }) => new Date(row.original.created_at).toLocaleDateString(),
  },

  {
    id: "actions",
    header: "",
    cell: ({ row }) => <CellAction {...row.original} />,
  },
];

/* ------------------------------
📌 Acciones de cada fila (edit, role, activate)
-------------------------------- */
function CellAction(employee: Employee) {
  const { t } = useTranslation("store-employees");

  const [menuOpen, setMenuOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false);
  const [isToggleDialogOpen, setIsToggleDialogOpen] = useState(false);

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

          {/* Editar */}
          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              setTimeout(() => setIsEditDialogOpen(true), 80);
            }}
          >
            <IconPencil className="mr-2 h-4 w-4" />
            {t("table.actions.edit")}
          </DropdownMenuItem>

          {/* Cambiar rol */}
          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              setTimeout(() => setIsRoleDialogOpen(true), 80);
            }}
          >
            <IconUser className="mr-2 h-4 w-4" />
            {t("table.actions.change_role")}
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          {/* Activar / desactivar */}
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
        </DropdownMenuContent>
      </DropdownMenu>

      {/* ------------------ */}
      {/* Diálogos asociados */}
      {/* ------------------ */}

      <EditEmployeeDialog
        employee={employee}
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
      />

      <ChangeRoleDialog
        employee={{
          id: employee.id,
          full_name: employee.full_name,
          role: employee.role as "admin" | "cashier",
        }}
        open={isRoleDialogOpen}
        onOpenChange={setIsRoleDialogOpen}
      />

      <ToggleEmployeeStatusDialog
        employee={employee}
        open={isToggleDialogOpen}
        onOpenChange={setIsToggleDialogOpen}
      />
    </>
  );
}
