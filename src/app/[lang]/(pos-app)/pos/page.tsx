"use server";

import { createServer } from "@/lib/supabase/server";
import { POSFlowManager } from "./_components/POSFlowManager";

export default async function Page({
  searchParams,
  params,
}: {
  searchParams: Promise<{ cj?: string; store?: string }>;
  params: Promise<{ lang: string }>;
}) {
  const supabase = await createServer();
  const { lang } = await params;
  const { cj, store: storeParam } = await searchParams;

  // 1. Stores
  const { data: stores, error: storesError } =
    await supabase.rpc("get_user_stores");
  if (storesError)
    return (
      <POSFlowManager
        state={{ status: "error", message: storesError.message }}
        lang={lang}
      />
    );
  if (!stores?.length)
    return <POSFlowManager state={{ status: "no-stores" }} lang={lang} />;

  const activeStore = stores.find((s: any) => s.id === storeParam) || stores[0];

  if (!storeParam && stores.length > 1)
    return (
      <POSFlowManager state={{ status: "select-store", stores }} lang={lang} />
    );

  if (!activeStore.is_active)
    return (
      <POSFlowManager
        state={{
          status: "store-inactive",
          message: "La tienda está desactivada.",
        }}
        lang={lang}
      />
    );

  // 2. Employee
  const { data: employee, error: employeeError } = await supabase.rpc(
    "current_employee_in_store",
    { p_store_id: activeStore.id }
  );
  if (employeeError)
    return (
      <POSFlowManager
        state={{ status: "error", message: employeeError.message }}
        lang={lang}
      />
    );

  if (!employee.is_active)
    return (
      <POSFlowManager
        state={{
          status: "employee-inactive",
          message: "Empleado desactivado.",
        }}
        lang={lang}
      />
    );

  // 3. Registers
  const { data: registers, error: registersError } = await supabase.rpc(
    "get_cash_registers_by_employee",
    { p_store_id: activeStore.id }
  );
  if (registersError)
    return (
      <POSFlowManager
        state={{ status: "error", message: registersError.message }}
        lang={lang}
      />
    );

  if (!cj && registers.length > 1)
    return (
      <POSFlowManager
        state={{
          status: "select-cash-register",
          store: activeStore,
          registers,
        }}
        lang={lang}
      />
    );

  const activeCashRegister =
    registers.find((r: any) => r.id === cj) || registers[0];
  if (!activeCashRegister)
    return (
      <POSFlowManager state={{ status: "no-cash-registers" }} lang={lang} />
    );

  // 4. Session
  const { data: session, error: sessionError } = await supabase.rpc(
    "get_open_cash_session",
    {
      p_store_id: activeStore.id,
      p_cash_register_id: activeCashRegister.id,
    }
  );
  if (sessionError)
    return (
      <POSFlowManager
        state={{ status: "error", message: sessionError.message }}
        lang={lang}
      />
    );

  if (!session || session.status !== "open")
    return (
      <POSFlowManager
        state={{
          status: "open-session",
          cashRegister: activeCashRegister,
          employee,
          total_registers: registers.length,
        }}
        lang={lang}
      />
    );

  // FINAL
  return (
    <POSFlowManager
      state={{
        status: "ready",
        store: activeStore,
        employee,
        cashRegister: activeCashRegister,
        session,
      }}
      lang={lang}
    />
  );
}
