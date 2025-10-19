"use server";

import { SidebarInset } from "@/components/ui/sidebar";
import { createServer } from "@/lib/supabase/server";
import { OpenSessionView } from "./components/CashRegisterViews";
import { Header } from "./components/Header";
import { errorView, messageView } from "./components/Views";
import SearchProductos from "./components/search-productos";
import { SidebarRight } from "./sidebar-right";
import { SelectStoreView } from "./components/SelectStoreView";
import { SelectCashRegisterView } from "./components/SelectCashRegisterView";

export default async function Page({
  searchParams,
  params,
}: {
  searchParams: Promise<{ cj?: string; store?: string }>;
  params: Promise<{ lang: string }>;
}) {
  const supabase = await createServer();
  const { lang } = await params;

  // 🏬 1️⃣ Obtener tiendas del usuario
  const { data: stores, error: storesError } =
    await supabase.rpc("get_user_stores");

  if (storesError)
    return errorView(`Error al cargar tiendas: ${storesError.message}`);

  if (!stores?.length)
    return messageView("No tienes tiendas asociadas a tu cuenta.");

  // ✅ 2️⃣ Selección de tienda (si hay más de una)
  const { store: selectedStoreId } = await searchParams;

  if (!selectedStoreId && stores.length > 1) {
    return <SelectStoreView stores={stores} />;
  }

  const activeStore =
    stores.find((s: any) => s.id === selectedStoreId) || stores[0];

  if (!activeStore.is_active)
    return messageView(
      "La tienda está desactivada. Contacta al administrador."
    );

  // 👤 3️⃣ Empleado actual
  const { data: currentEmployee, error: employeeError } = await supabase.rpc(
    "current_employee_in_store",
    { p_store_id: activeStore.id }
  );

  if (employeeError)
    return errorView(
      `Error obteniendo empleado actual: ${employeeError.message}`
    );

  if (!currentEmployee.is_active)
    return messageView(
      "Tu cuenta de empleado está desactivada. Contacta al administrador."
    );

  // 💵 4️⃣ Cajas disponibles
  const { data: registers, error: registersError } = await supabase.rpc(
    "get_cash_registers_by_employee",
    { p_store_id: activeStore.id }
  );

  if (registersError)
    return errorView(`Error cargando cajas: ${registersError.message}`);

  // ✅ 5️⃣ Si el usuario tiene más de una caja y no ha seleccionado ninguna
  const { cj: selectedCashId } = await searchParams;

  if (!selectedCashId && registers.length > 1) {
    return <SelectCashRegisterView store={activeStore} registers={registers} />;
  }

  const activeCashRegister =
    registers.find((r: any) => r.id === selectedCashId) || registers[0];

  // 🔓 6️⃣ Verificar sesión abierta
  const { data: openSession, error: sessionError } = await supabase.rpc(
    "get_open_cash_session",
    {
      p_store_id: activeStore.id,
      p_cash_register_id: activeCashRegister.id,
    }
  );

  if (sessionError)
    return errorView(`Error verificando sesión: ${sessionError.message}`);

  if (!openSession || openSession.status !== "open") {
    return (
      <OpenSessionView
        cashRegisterId={activeCashRegister.id}
        requirePin={currentEmployee.requieres_pin_cash_register}
        cashRegisterName={activeCashRegister.name}
      />
    );
  }

  // ✅ 7️⃣ Render principal POS
  return (
    <>
      <SidebarInset className="h-screen overflow-hidden">
        <Header
          store={activeStore}
          currentEmployee={currentEmployee}
          cashRegister={activeCashRegister}
          sessionId={openSession.session_id}
        />

        <div className="py-5 pb-0 h-full overflow-scroll">
          <SearchProductos
            currentEmployee={currentEmployee}
            cashRegisterName={activeCashRegister.name}
            cashRegisterId={activeCashRegister.id}
            storeId={activeStore.id}
          />
        </div>
      </SidebarInset>

      <SidebarRight
        storeId={activeStore.id}
        sessionId={openSession.session_id}
        cashRegisterId={activeCashRegister.id}
        currency={activeStore.currency_code}
        locale={lang}
        side="right"
      />
    </>
  );
}
