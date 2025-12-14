"use client";

import { cn } from "@/lib/utils";
import { IconChevronLeft, IconBuildingStore } from "@tabler/icons-react";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { CloseCashDialog } from "./close-cash-dialog";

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
        {/* ICONO ESCRITORIO */}
        <div className="flex items-center max-md:hidden justify-center bg-secondary/60 rounded-md size-10">
          <IconBuildingStore className="h-4 w-4 text-muted-foreground" />
        </div>

        {/* ICONO MÓVIL */}
        <div className="flex md:hidden items-center justify-center bg-secondary/60 rounded-md size-8">
          <Link href={"/checkout/"}>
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
