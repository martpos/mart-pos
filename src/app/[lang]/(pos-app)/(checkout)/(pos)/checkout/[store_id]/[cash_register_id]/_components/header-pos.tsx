"use client";

import { cn } from "@/lib/utils";
import { IconChevronLeft, IconBuildingStore } from "@tabler/icons-react";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { CloseCashDialog } from "./close-cash-dialog";
import Image from "next/image";

export function HeaderPOS({
  cashRegister,
  currentEmployee,
  sessionId,
  store,
}: {
  store: any;
  currentEmployee: any;
  cashRegister: any;
  sessionId: any;
}) {
  const { t } = useTranslation("checkout", { keyPrefix: "headerPOS" });

  return (
    <header className="border-b px-7 h-20 py-5 flex items-center justify-between">
      <div className={cn("flex items-center gap-3")}>
        {store.logo_url ? (
          <Image
            height={48}
            width={48}
            src={store.logo_url}
            alt={store.name}
            className="h-10 w-10 rounded-md border object-cover"
          />
        ) : (
          <div className="flex items-center justify-center h-11 w-11 bg-muted rounded-md size-12">
            <IconBuildingStore className="h-5 w-5 stroke-[1.5px] text-muted-foreground" />
          </div>
        )}

        {/* ICONO MÓVIL */}
        <div className="flex md:hidden items-center justify-center bg-secondary/60 rounded-md size-8">
          <Link href={"/stores"}>
            <IconChevronLeft className="h-5 w-5 text-muted-foreground" />
          </Link>
        </div>

        {/* INFORMACIÓN TIENDA / EMPLEADO */}
        <div className="flex flex-col">
          <span className="font-semibold text-sm text-foreground">
            {store?.name || t("storeWithoutName")} - {store.currency_code}
          </span>

          <span className="text-xs text-muted-foreground flex items-center gap-1">
            {currentEmployee ? (
              <>
                {currentEmployee.full_name} {t("roleSeparator")}{" "}
                <span className="capitalize">{currentEmployee.role}</span>
              </>
            ) : (
              t("unknownEmployee")
            )}
          </span>
        </div>
      </div>

      {/* Cerrar Caja */}
      <div className="flex items-center gap-4">
        <CloseCashDialog
          storeId={store.id}
          cashRegisterName={cashRegister.name}
          sessionId={sessionId}
          requirePin={currentEmployee.requieres_pin_cash_register}
        />
      </div>
    </header>
  );
}
