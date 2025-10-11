"use client";

import * as React from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Check, ChevronsUpDown } from "lucide-react";
import { IconCashRegister } from "@tabler/icons-react";
import { useRouter } from "next/navigation";

interface CashRegister {
  id: string;
  name: string;
  is_active: boolean;
}

interface CashRegisterSwitcherProps {
  registers: CashRegister[];
  currentId?: string;
}

export function CashRegisterSwitcher({
  registers,
  currentId,
}: CashRegisterSwitcherProps) {
  const [selected, setSelected] = React.useState(currentId);
  const router = useRouter();

  const handleSelect = (registerId: string) => {
    setSelected(registerId);
    router.push(`/pos?cj=${registerId}`);
  };

  if (!registers?.length) {
    return (
      <div className="text-center text-sm text-muted-foreground">
        No hay cajas registradoras disponibles.
      </div>
    );
  }

  const current = registers.find((r) => r.id === selected) || registers[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="lg"
          className="flex items-center justify-between w-full"
        >
          <div className="flex items-center gap-2">
            <IconCashRegister className="size-4" />
            <span className="font-medium">{current?.name}</span>
          </div>
          <ChevronsUpDown className="size-4 opacity-60" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" className="w-60 rounded-lg">
        <DropdownMenuLabel className="text-xs text-muted-foreground">
          Cajas Registradoras
        </DropdownMenuLabel>

        {registers.map((r) => (
          <DropdownMenuItem
            key={r.id}
            onClick={() => handleSelect(r.id)}
            className="flex items-center justify-between p-2"
          >
            <div className="flex items-center gap-2">
              <IconCashRegister className="size-3.5" />
              {r.name}
            </div>
            {r.id === current?.id && (
              <Check className="size-4 text-green-600" />
            )}
          </DropdownMenuItem>
        ))}

        <DropdownMenuSeparator />
        <DropdownMenuItem disabled className="text-xs text-muted-foreground">
          Selecciona una caja para continuar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
