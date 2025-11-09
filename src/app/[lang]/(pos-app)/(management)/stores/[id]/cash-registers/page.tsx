import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { getPlans } from "@/lib/getPlans";
import { createServer } from "@/lib/supabase/server";
import { IconFolderCode } from "@tabler/icons-react";
import { AlertCircle } from "lucide-react";
import Link from "next/link";
import { HeaderSection } from "../components/header-section";
import { columns } from "./_components/columns";
import { CreateCashRegisterDialog } from "./_components/create-cash-register-dialog";
import { DataTable } from "./_components/data-table";

export default async function CashRegistersPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const supabase = await createServer();
  const { id: storeId } = await params;

  // 🏬 Obtener tienda
  const { data: singleStore, error: storeError } = await supabase.rpc(
    "get_store_by_id",
    { p_store_id: storeId }
  );

  if (storeError) {
    return (
      <div className="text-red-600 p-4 bg-red-100 rounded-lg">
        <h2 className="font-semibold">No se pudo cargar la tienda.</h2>
        <p className="text-sm">{storeError.message}</p>
      </div>
    );
  }

  // 💳 Obtener plan actual
  const { data: plan } = await supabase
    .rpc("get_subscription_by_store", {
      p_store_id: storeId,
      use_test_mode: process.env.SUPABASE_TEST_MODE || false,
    })
    .select("plan_name")
    .single();

  // 📊 Obtener uso actual (empleados, cajas, etc.)
  const { data: planUsage } = await supabase.rpc("get_plan_usage", {
    p_store_id: storeId,
  });

  const planLimits = getPlans().find((p) => p.name === plan?.plan_name);
  const maxRegisters = planLimits?.max_cash_registers ?? 0;
  const usedRegisters = planUsage?.cashRegisters ?? 0;

  const hasReachedLimit =
    usedRegisters >= maxRegisters && (maxRegisters as number) > 0;
  const canUpgradePlan = singleStore?.current_user_role === "owner";

  const { data: cashRegisters, error } = await supabase.rpc(
    "get_store_cash_registers",
    { p_store_id: storeId }
  );

  if (error) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon" className="bg-red-100 dark:bg-red-900/20">
            <IconFolderCode className="h-10 w-10 text-red-500 dark:text-red-400" />
          </EmptyMedia>
          <EmptyTitle>Error al cargar las cajas</EmptyTitle>
          <EmptyDescription>
            {error.message ||
              "Ocurrió un problema al obtener las cajas registradoras."}
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  const hasCashRegisters = cashRegisters && cashRegisters.length > 0;

  return (
    <div className="space-y-6">
      {/* 🚨 Banner de límite de plan */}
      {hasReachedLimit && plan?.plan_name === "free" && (
        <div
          className={`${
            canUpgradePlan
              ? "bg-amber-100 border-amber-300 text-amber-800"
              : "bg-red-100 border-red-300 text-red-800"
          } border px-4 py-3 rounded-md flex items-start gap-3`}
        >
          <AlertCircle
            className={`w-5 h-5 mt-0.5 flex-shrink-0 ${
              canUpgradePlan ? "text-amber-700" : "text-red-700"
            }`}
          />
          <div>
            <p className="font-semibold text-sm">Límite de cajas alcanzado</p>
            {canUpgradePlan ? (
              <p className="text-sm leading-tight opacity-90">
                Has alcanzado el máximo de cajas registradoras permitidas por tu
                plan actual (<b>{usedRegisters}</b> de <b>{maxRegisters}</b>).{" "}
                <Link
                  href="/billing"
                  className="underline font-medium hover:text-amber-900"
                >
                  Actualiza tu plan
                </Link>{" "}
                para agregar más cajas.
              </p>
            ) : (
              <p className="text-sm leading-tight opacity-90">
                Has alcanzado el máximo de cajas registradoras permitidas por el
                plan actual (<b>{usedRegisters}</b> de <b>{maxRegisters}</b>).
                Contacta al <b>propietario</b> para actualizar el plan si deseas
                agregar más.
              </p>
            )}
          </div>
        </div>
      )}

      {/* 🧾 Cabecera */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
        <HeaderSection
          title="Cajas registradoras"
          description="Visualiza y gestiona las cajas activas de esta tienda."
        />

        <CreateCashRegisterDialog storeId={storeId}>
          <Button size="sm" disabled={hasReachedLimit}>
            + Nueva caja
          </Button>
        </CreateCashRegisterDialog>
      </div>

      {/* 📋 Tabla o estado vacío */}
      {hasCashRegisters ? (
        <DataTable columns={columns} data={cashRegisters} />
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <IconFolderCode className="h-10 w-10 text-muted-foreground" />
            </EmptyMedia>
            <EmptyTitle>No hay cajas registradoras</EmptyTitle>
            <EmptyDescription>
              Todavía no se ha creado ninguna caja registradora para esta
              tienda.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <CreateCashRegisterDialog storeId={storeId}>
              <Button disabled={hasReachedLimit}>+ Crear caja</Button>
            </CreateCashRegisterDialog>
          </EmptyContent>
        </Empty>
      )}
    </div>
  );
}
