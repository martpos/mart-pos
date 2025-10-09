"use client";

import * as React from "react";
import { ChevronsUpDown, Store, User, Check } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Store {
  id: string;
  name: string;
  logo_url?: string | null;
  currency_code?: string;
}

interface Employee {
  full_name: string;
  role: string;
}

interface StoreSwitcherProps {
  stores: Store[];
  currentEmployee?: Employee | null;
  onSelectStore?: (store: Store) => void;
}

/**
 * 🏬 Componente: StoreSwitcher
 * Muestra la tienda activa y permite cambiar entre tiendas (si hay varias)
 */
export function StoreSwitcher({
  stores,
  currentEmployee,
  onSelectStore,
}: StoreSwitcherProps) {
  const [activeStore, setActiveStore] = React.useState<Store | null>(
    stores?.[0] || null
  );
  const [open, setOpen] = React.useState(false);

  const handleSelect = (store: Store) => {
    setActiveStore(store);
    onSelectStore?.(store);
    setOpen(false);
  };

  if (!stores || stores.length === 0) {
    return (
      <div className="text-muted-foreground text-sm p-3 border rounded-md">
        No tienes tiendas asociadas
      </div>
    );
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="lg"
          className={cn(
            "w-fit justify-start gap-3 text-left",
            "data-[state=open]:bg-accent data-[state=open]:text-accent-foreground"
          )}
        >
          <div className="bg-primary text-primary-foreground flex aspect-square size-8 items-center justify-center rounded-md">
            <Store className="size-4" />
          </div>
          <div className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-medium">{activeStore?.name}</span>
            {currentEmployee ? (
              <span className="truncate text-xs text-muted-foreground">
                {currentEmployee.full_name} —{" "}
                {currentEmployee.role.toUpperCase()}
              </span>
            ) : (
              <span className="truncate text-xs text-muted-foreground">
                Cargando empleado...
              </span>
            )}
          </div>
          <ChevronsUpDown className="ml-auto size-4 opacity-60" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        className="w-[280px] rounded-lg"
        align="start"
        side="bottom"
        sideOffset={8}
      >
        <DropdownMenuLabel className="text-xs text-muted-foreground">
          Tus tiendas
        </DropdownMenuLabel>
        {stores.map((store) => (
          <DropdownMenuItem
            key={store.id}
            onClick={() => handleSelect(store)}
            className="gap-2 p-2 cursor-pointer"
          >
            <div className="flex size-6 items-center justify-center rounded-md border">
              <Store className="size-3.5 shrink-0" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-medium">{store.name}</span>
              {store.currency_code && (
                <span className="text-xs text-muted-foreground">
                  {store.currency_code}
                </span>
              )}
            </div>
            {activeStore?.id === store.id && (
              <Check className="ml-auto size-4 text-green-600" />
            )}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled className="gap-2 p-2 opacity-60">
          <User className="size-4" />
          {currentEmployee
            ? `${currentEmployee.full_name} (${currentEmployee.role})`
            : "Empleado no encontrado"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
