"use client";

import * as React from "react";
import { Store } from "lucide-react";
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

interface StoreInfoProps {
  store: Store;
  currentEmployee?: Employee | null;
}

export function StoreInfo({ store, currentEmployee }: StoreInfoProps) {
  return (
    <div className={cn("flex items-center gap-3")}>
      {/* 🏬 Logo o ícono de tienda */}
      <div className="flex items-center justify-center bg-secondary/60 rounded-md size-10">
        <Store className="h-5 w-5 text-muted-foreground" />
      </div>

      {/* 🏪 Información de la tienda */}
      <div className="flex flex-col">
        <span className="font-semibold text-sm text-foreground">
          {store?.name || "Tienda sin nombre"} - {store.currency_code}
        </span>
        <span className="text-xs text-muted-foreground flex items-center gap-1">
          {currentEmployee ? (
            <>
              {currentEmployee.full_name} —{" "}
              <span className="uppercase">{currentEmployee.role}</span>
            </>
          ) : (
            "Empleado desconocido"
          )}
        </span>
      </div>
    </div>
  );
}
