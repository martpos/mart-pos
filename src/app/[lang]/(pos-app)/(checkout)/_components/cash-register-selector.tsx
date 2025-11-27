"use client";

import { Badge } from "@/components/ui/badge";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { IconCashRegister } from "@tabler/icons-react";
import { ChevronRightIcon } from "lucide-react";
import Link from "next/link";

export function CashRegisterSelector({
  cash_registers,
}: {
  cash_registers: any[];
}) {
  return (
    <div className="space-y-6 w-full">
      <div>
        <h2 className="font-semibold">Selecciona una caja registradora</h2>
        <p className="text-muted-foreground text-sm">
          Elige una de las cajas disponibles para comenzar a vender.
        </p>
      </div>

      <ItemGroup>
        {cash_registers.map((cash_register) => (
          <Item
            className="px-0 [a]:hover:bg-transparent group rounded-none not-last:border-b-input"
            asChild
            key={cash_register.id}
          >
            <Link
              href={`/checkout/${cash_register.store_id}/${cash_register.id}`}
            >
              <>
                <ItemMedia className="max-md:hidden" variant="icon">
                  <IconCashRegister className="w-5 h-5" />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>{cash_register.name}</ItemTitle>
                  <ItemDescription>
                    <Badge
                      variant={cash_register.is_active ? "green" : "outline"}
                    >
                      {cash_register.is_active ? "Activada" : "Inactiva"}
                    </Badge>
                  </ItemDescription>
                </ItemContent>
                <ItemActions>
                  <ChevronRightIcon className="size-4 transition-all relative -left-1 group-hover:left-0 group-hover:size-5" />
                </ItemActions>
              </>
            </Link>
          </Item>
        ))}
      </ItemGroup>
    </div>
  );
}
