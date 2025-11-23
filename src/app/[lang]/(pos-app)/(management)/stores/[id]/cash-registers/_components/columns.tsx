/* eslint-disable react-hooks/rules-of-hooks */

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
import { EditCashRegisterDialog } from "./edit-cash-register-dialog";
import { ChangePinDialog } from "./change-pin-dialog";
import { ToggleCashRegisterDialog } from "./toggle-cash-register-dialog";
import { DeleteCashRegisterDialog } from "./delete-cash-register-dialog";
import { useTranslation } from "react-i18next";

export type CashRegister = {
  id: string;
  name: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export const columns: ColumnDef<CashRegister>[] = [
  {
    accessorKey: "name",
    header: () => {
      const { t } = useTranslation("store-cash-registers", {
        keyPrefix: "cash-registers-table",
      });
      return t("header_name");
    },
    cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
  },
  {
    accessorKey: "is_active",
    header: () => {
      const { t } = useTranslation("store-cash-registers", {
        keyPrefix: "cash-registers-table",
      });
      return t("header_status");
    },
    cell: ({ row }) => {
      const { t } = useTranslation("store-cash-registers", {
        keyPrefix: "cash-registers-table",
      });

      return (
        <Badge
          variant={row.original.is_active ? "default" : "secondary"}
          className="capitalize"
        >
          {row.original.is_active ? t("status_active") : t("status_inactive")}
        </Badge>
      );
    },
  },
  {
    accessorKey: "created_at",
    header: () => {
      const { t } = useTranslation("store-cash-registers", {
        keyPrefix: "cash-registers-table",
      });
      return t("header_created");
    },
    cell: ({ row }) => {
      const { t } = useTranslation("store-cash-registers", {
        keyPrefix: "cash-registers-table",
      });

      return row.original.created_at
        ? new Date(row.original.created_at).toLocaleDateString()
        : t("na");
    },
  },
  {
    accessorKey: "updated_at",
    header: () => {
      const { t } = useTranslation("store-cash-registers", {
        keyPrefix: "cash-registers-table",
      });
      return t("header_updated");
    },
    cell: ({ row }) => {
      const { t } = useTranslation("store-cash-registers", {
        keyPrefix: "cash-registers-table",
      });

      return row.original.updated_at
        ? new Date(row.original.updated_at).toLocaleDateString()
        : t("na");
    },
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => {
      return <CellAction {...row.original} />;
    },
  },
];

function CellAction(row: CashRegister) {
  const register = row;
  const [menuOpen, setMenuOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isToggleDialogOpen, setIsToggleDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isChangePinDialogOpen, setIsChangePinDialogOpen] = useState(false);

  const { t } = useTranslation("store-cash-registers", {
    keyPrefix: "cash-registers-table",
  });

  return (
    <>
      <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end">
          <DropdownMenuLabel>{t("actions_label")}</DropdownMenuLabel>

          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              setTimeout(() => setIsEditDialogOpen(true), 80);
            }}
          >
            <IconPencil className="mr-2 h-4 w-4" /> {t("actions_edit")}
          </DropdownMenuItem>

          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              setTimeout(() => setIsChangePinDialogOpen(true), 80);
            }}
          >
            <IconKey className="mr-2 h-4 w-4" /> {t("actions_change_pin")}
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              setTimeout(() => setIsToggleDialogOpen(true), 80);
            }}
          >
            {register.is_active ? (
              <>
                <IconCircleOff className="mr-2 h-4 w-4" />{" "}
                {t("actions_deactivate")}
              </>
            ) : (
              <>
                <IconCircleCheck className="mr-2 h-4 w-4" />{" "}
                {t("actions_activate")}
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
            <IconTrash className="mr-2 h-4 w-4" /> {t("actions_delete")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <EditCashRegisterDialog
        register={register}
        open={isEditDialogOpen}
        onOpenChange={(open) => {
          setIsEditDialogOpen(open);
          if (!open) setMenuOpen(false);
        }}
      />

      <ChangePinDialog
        register={register}
        open={isChangePinDialogOpen}
        onOpenChange={(open) => {
          setIsChangePinDialogOpen(open);
          if (!open) setMenuOpen(false);
        }}
      />

      <ToggleCashRegisterDialog
        register={register}
        open={isToggleDialogOpen}
        onOpenChange={(open) => {
          setIsToggleDialogOpen(open);
          if (!open) setMenuOpen(false);
        }}
      />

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
