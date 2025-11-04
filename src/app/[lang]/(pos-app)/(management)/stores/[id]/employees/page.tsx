"use server";

import { Button } from "@/components/ui/button";
import { createServer } from "@/lib/supabase/server";
import { HeaderSection } from "../components/header-section";
import { columns } from "./_components/columns";
import { DataTable } from "./_components/data-table";
import CreateEmployeeModal from "./_components/create-employee-modal";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { getPlans } from "@/lib/getPlans";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { IconArrowLeft, IconShieldOff } from "@tabler/icons-react";

export default async function EmployeesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const supabase = await createServer();
  const { id: storeId } = await params;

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

  const { data: plan } = await supabase
    .rpc("get_subscription", {
      use_test_mode: process.env.SUPABASE_TEST_MODE || false,
    })
    .select("plan_name")
    .single();

  const { data: planUsage } = await supabase.rpc("get_plan_usage", {
    p_store_id: storeId,
  });

  const planLimits = getPlans().find((p) => p.name === plan?.plan_name);
  const maxEmployees = planLimits?.max_employees ?? 0;
  const usedEmployees = planUsage?.employees ?? 0;
  const hasReachedLimit = usedEmployees >= maxEmployees && maxEmployees > 0;
  const canUpgradePlan = singleStore?.current_user_role === "owner";

  if (singleStore?.current_user_role === "cashier") {
    return (
      <Empty>
        <EmptyHeader>
          <div className="bg-red-100 dark:bg-red-900/20 rounded-full p-3 w-fit mx-auto">
            <IconShieldOff className="h-10 w-10 text-red-500 dark:text-red-400" />
          </div>
          <EmptyTitle>Acceso restringido</EmptyTitle>
          <EmptyDescription>
            No tienes permisos para gestionar empleados. Solo el{" "}
            <b>propietario</b> o un <b>administrador</b> puede acceder a esta
            sección.
          </EmptyDescription>
        </EmptyHeader>

        <EmptyContent>
          <Button asChild variant="outline">
            <Link href={`/stores/${storeId}`}>
              <IconArrowLeft className="mr-2 h-4 w-4" />
              Volver al panel
            </Link>
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  // 👥 Obtener empleados
  const { data: empData, error: empError } = await supabase.rpc(
    "get_store_employees",
    { p_store_id: storeId }
  );

  if (empError) {
    return (
      <div className="text-red-600 p-4 bg-red-100 rounded-lg">
        <h2 className="font-semibold">No se pudieron cargar los empleados.</h2>
        <p className="text-sm">{empError.message}</p>
      </div>
    );
  }

  const employees = empData ?? [];
  const hasEmployees = employees.length > 0;

  return (
    <div className="space-y-6">
      {/* 🚨 Banner de límite de plan */}
      {hasReachedLimit && (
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
            <p className="font-semibold text-sm">Límite del plan alcanzado</p>
            {canUpgradePlan ? (
              <p className="text-sm leading-tight opacity-90">
                Has alcanzado el máximo de empleados permitidos por tu plan
                actual (<b>{usedEmployees}</b> de <b>{maxEmployees}</b>).{" "}
                <Link
                  href="/billing"
                  className="underline font-medium hover:text-amber-900"
                >
                  Actualiza tu plan
                </Link>{" "}
                para agregar más empleados.
              </p>
            ) : (
              <p className="text-sm leading-tight opacity-90">
                Has alcanzado el máximo de empleados permitidos por el plan
                actual (<b>{usedEmployees}</b> de <b>{maxEmployees}</b>).
                Contacta al <b>propietario</b> para actualizar el plan si deseas
                agregar más empleados.
              </p>
            )}
          </div>
        </div>
      )}

      {/* 🧾 Cabecera */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
        <HeaderSection
          title="Empleados"
          description="Administra los usuarios que tienen acceso a esta tienda."
        />

        <CreateEmployeeModal storeId={storeId}>
          <Button size="sm" disabled={hasReachedLimit}>
            + Crear empleado
          </Button>
        </CreateEmployeeModal>
      </div>

      {/* 📋 Tabla o estado vacío */}
      {hasEmployees ? (
        <DataTable columns={columns} data={employees} />
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>No hay empleados</EmptyTitle>
            <EmptyDescription>
              Actualmente no hay empleados asignados a esta tienda. Comienza
              agregando uno nuevo.
            </EmptyDescription>
          </EmptyHeader>

          <EmptyContent>
            <CreateEmployeeModal storeId={storeId}>
              <Button disabled={hasReachedLimit}>+ Crear empleado</Button>
            </CreateEmployeeModal>
          </EmptyContent>
        </Empty>
      )}
    </div>
  );
}
