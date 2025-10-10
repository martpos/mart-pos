import { SidebarInset } from "@/components/ui/sidebar";
import { createServer } from "@/lib/supabase/server";
import {
  noCashRegisterView,
  noOpenSessionView,
} from "./components/CashRegisterViews";
import { Header } from "./components/Header";
import { errorView, messageView } from "./components/Views";
import SearchProductos from "./components/search-productos";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ cj?: string }>;
}) {
  const supabase = await createServer();

  // 🏬 1️⃣ Tienda activa
  const { data: stores, error: storesError } =
    await supabase.rpc("get_user_stores");
  if (storesError)
    return errorView(`Error al cargar tiendas: ${storesError.message}`);
  if (!stores?.length)
    return messageView("No tienes tiendas asociadas a tu cuenta.");
  if (stores.length > 1)
    return messageView(
      "Selecciona una tienda antes de acceder al punto de venta."
    );
  const activeStore = stores[0];

  if (activeStore.is_active === false) {
    return messageView(
      "La tienda está desactivada. Contacta al administrador."
    );
  }

  // 👤 2️⃣ Empleado actual
  const { data: currentEmployee, error: employeeError } = await supabase.rpc(
    "current_employee_in_store",
    {
      p_store_id: activeStore.id,
    }
  );

  if (employeeError)
    return errorView(
      `Error obteniendo empleado actual: ${employeeError.message}`
    );

  if (currentEmployee.is_active === false) {
    return messageView(
      "Tu cuenta de empleado está desactivada. Contacta al administrador."
    );
  }

  // 💵 3️⃣ Cajas disponibles
  const { data: registers, error: registersError } = await supabase.rpc(
    "get_cash_registers_by_employee",
    {
      p_store_id: activeStore.id,
    }
  );
  if (registersError)
    return errorView(`Error cargando cajas: ${registersError.message}`);

  // 🧭 4️⃣ Caja seleccionada
  const { cj: cashRegisterId } = await searchParams;
  const activeCashRegister =
    registers?.find((r: any) => r.id === cashRegisterId) || null;
  if (!activeCashRegister) return noCashRegisterView(registers);

  // 🔓 5️⃣ Sesión abierta
  const { data: openSession, error: sessionError } = await supabase.rpc(
    "get_open_cash_session",
    {
      p_store_id: activeStore.id,
      p_cash_register_id: activeCashRegister.id,
    }
  );
  if (sessionError)
    return errorView(`Error verificando sesión: ${sessionError.message}`);
  if (!openSession || openSession.status !== "open")
    return noOpenSessionView(
      activeCashRegister.name,
      activeCashRegister.id,
      activeStore.id,
      currentEmployee.requieres_pin_cash_register
    );

  // ✅ 6️⃣ Render principal POS
  return (
    <SidebarInset>
      <Header
        store={activeStore}
        currentEmployee={currentEmployee}
        cashRegister={activeCashRegister}
        sessionId={openSession.session_id}
      />
      <div className="px-5">
        <SearchProductos storeId={activeStore.id} />
      </div>
    </SidebarInset>
  );
}
