"use server";

import { SidebarInset } from "@/components/ui/sidebar";
import { createServer } from "@/lib/supabase/server";
import { OpenSessionView } from "./_components/cash-register-views";
import SearchProductos from "./_components/search-productos";
import { SidebarRight } from "./sidebar-right";
import { SelectStoreView } from "./_components/select-store-view";
import { SelectCashRegisterView } from "./_components/select-cash-register-view";
import { HeaderPOS } from "./_components/header";
import { errorView, messageView } from "./_components/views";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default async function Page({
  searchParams,
  params,
}: {
  searchParams: Promise<{ cj?: string; store?: string }>;
  params: Promise<{ lang: string }>;
}) {
  const supabase = await createServer();
  const { lang } = await params;

  const { data: stores, error: storesError } =
    await supabase.rpc("get_user_stores");
  if (storesError)
    return errorView(`Error al cargar tiendas: ${storesError.message}`);
  if (!stores?.length)
    return messageView("No tienes tiendas asociadas a tu cuenta.");

  const { store: selectedStoreId } = await searchParams;
  if (!selectedStoreId && stores.length > 1) {
    return <SelectStoreView stores={stores} />;
  }

  const activeStore =
    stores.find((s: any) => s.id === selectedStoreId) || stores[0];
  if (!activeStore.is_active) {
    return messageView(
      "La tienda está desactivada. Contacta al administrador."
    );
  }

  const { data: currentEmployee, error: employeeError } = await supabase.rpc(
    "current_employee_in_store",
    {
      p_store_id: activeStore.id,
    }
  );

  if (employeeError) {
    return errorView(
      `Error obteniendo empleado actual: ${employeeError.message}`
    );
  }

  if (!currentEmployee.is_active) {
    return messageView(
      "Tu cuenta de empleado está desactivada. Contacta al administrador."
    );
  }

  const { data: registers, error: registersError } = await supabase.rpc(
    "get_cash_registers_by_employee",
    {
      p_store_id: activeStore.id,
    }
  );

  if (registersError)
    return errorView(`Error cargando cajas: ${registersError.message}`);

  const { cj: selectedCashId } = await searchParams;
  if (!selectedCashId && registers.length > 1) {
    return <SelectCashRegisterView store={activeStore} registers={registers} />;
  }

  const activeCashRegister =
    registers.find((r: any) => r.id === selectedCashId) || registers[0];
  if (!activeCashRegister) {
    return <div>No tienes cajas registradoras activas o creadas aún</div>;
  }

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

  return (
    <>
      <SidebarInset className="h-screen overflow-hidden">
        <HeaderPOS
          store={activeStore}
          currentEmployee={currentEmployee}
          cashRegister={activeCashRegister}
          sessionId={openSession.session_id}
        />

        <Separator className="my-2" />

        <ScrollArea className="h-[calc(100vh-100px)] px-4 pb-4">
          <Card className="shadow-md">
            <CardContent className="py-6 px-4">
              <SearchProductos
                currentEmployee={currentEmployee}
                cashRegisterName={activeCashRegister.name}
                cashRegisterId={activeCashRegister.id}
                storeId={activeStore.id}
              />
            </CardContent>
          </Card>
        </ScrollArea>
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
