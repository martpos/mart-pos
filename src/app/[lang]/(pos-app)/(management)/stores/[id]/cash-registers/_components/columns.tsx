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
  IconKey,
} from "@tabler/icons-react";
import { MoreHorizontal } from "lucide-react";
import { EditCashRegisterDialog } from "./EditCashRegisterDialog";
import { ChangePinDialog } from "./ChangePinDialog";
import { ToggleCashRegisterDialog } from "./ToggleCashRegisterDialog";
import { DeleteCashRegisterDialog } from "./DeleteCashRegisterDialog";

// =====================
// 🔹 Tipado base
// =====================
export type CashRegister = {
  id: string;
  name: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

// =====================
// 📊 Columnas
// =====================
export const columns: ColumnDef<CashRegister>[] = [
  {
    accessorKey: "name",
    header: "Nombre",
    cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
  },
  {
    accessorKey: "is_active",
    header: "Estado",
    cell: ({ row }) => (
      <Badge
        variant={row.original.is_active ? "default" : "secondary"}
        className="capitalize"
      >
        {row.original.is_active ? "Activa" : "Inactiva"}
      </Badge>
    ),
  },
  {
    accessorKey: "created_at",
    header: "Creada",
    cell: ({ row }) =>
      row.original.created_at
        ? new Date(row.original.created_at).toLocaleDateString("es-CO")
        : "N/A",
  },
  {
    accessorKey: "updated_at",
    header: "Actualizada",
    cell: ({ row }) =>
      row.original.updated_at
        ? new Date(row.original.updated_at).toLocaleDateString("es-CO")
        : "N/A",
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => {
      const register = row.original;
      return <CellAction {...register} />;
    },
  },
];

// =====================
// ⚙️ Menú de acciones
// =====================
function CellAction(row: CashRegister) {
  const register = row;
  const [menuOpen, setMenuOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isToggleDialogOpen, setIsToggleDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isChangePinDialogOpen, setIsChangePinDialogOpen] = useState(false);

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
            <IconPencil className="mr-2 h-4 w-4" /> Editar caja
          </DropdownMenuItem>

          {/* 🔑 Cambiar PIN */}
          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              setTimeout(() => setIsChangePinDialogOpen(true), 80);
            }}
          >
            <IconKey className="mr-2 h-4 w-4" /> Cambiar PIN
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          {/* 🚫 Activar/Desactivar */}
          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              setTimeout(() => setIsToggleDialogOpen(true), 80);
            }}
          >
            {register.is_active ? (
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
        </DropdownMenuContent>
      </DropdownMenu>

      {/* ✏️ Editar */}
      <EditCashRegisterDialog
        register={register}
        open={isEditDialogOpen}
        onOpenChange={(open) => {
          setIsEditDialogOpen(open);
          if (!open) setMenuOpen(false);
        }}
      />

      {/* 🔑 Cambiar PIN */}
      <ChangePinDialog
        register={register}
        open={isChangePinDialogOpen}
        onOpenChange={(open) => {
          setIsChangePinDialogOpen(open);
          if (!open) setMenuOpen(false);
        }}
      />

      {/* 🚫 Activar/Desactivar */}
      <ToggleCashRegisterDialog
        register={register}
        open={isToggleDialogOpen}
        onOpenChange={(open) => {
          setIsToggleDialogOpen(open);
          if (!open) setMenuOpen(false);
        }}
      />

      {/* 🗑 Eliminar */}
      <DeleteCashRegisterDialog
        register={register}
        open={isDeleteDialogOpen}
        onOpenChange={(open) => {
          setIsDeleteDialogOpen(open);
          if (!open) setMenuOpen(false);
        }}
      />
    </>
  );
}
