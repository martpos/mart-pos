"use client";

import * as React from "react";
import { ChevronLeft, Store } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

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
      <div className="flex items-center max-md:hidden justify-center bg-secondary/60 rounded-md size-10">
        <Store className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="flex md:hidden items-center justify-center bg-secondary/60 rounded-md size-8">
        <Link href={"/stores"}>
          <ChevronLeft className="h-5 w-5 text-muted-foreground" />
        </Link>
      </div>

      <div className="flex flex-col">
        <span className="font-semibold text-sm text-foreground">
          {store?.name || "Tienda sin nombre"} - {store.currency_code}
        </span>
        <span className="text-xs text-muted-foreground flex items-center gap-1">
          {currentEmployee ? (
            <>
              {currentEmployee.full_name} —{" "}
              <span className="capitalize">{currentEmployee.role}</span>
            </>
          ) : (
            "Empleado desconocido"
          )}
        </span>
      </div>
    </div>
  );
}
