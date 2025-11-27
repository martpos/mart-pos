import { AppSidebar } from "@/components/app-sidebar";
import { ContainerWidth } from "@/components/container-width";
import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { createServer } from "@/lib/supabase/server";
import {
  IconBuildingStore,
  IconCashRegister,
  IconUser,
} from "@tabler/icons-react";
import { cookies } from "next/headers";
import { ErrorCard } from "../../../../_components/error-card";
import OpenCashSession from "../../../../_components/open-session";
import { SidebarRight } from "../../../../_components/sidebar-right";
import { HeaderPOS } from "./_components/header-pos";
import SearchProductos from "./_components/search-products-pos";

export default async function PagePOS({
  params,
}: {
  params: Promise<{ store_id: string; cash_register_id: string; lang: string }>;
}) {
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value === "true";

  const { store_id, cash_register_id, lang } = await params;
  const supabase = await createServer();

  const { data: employee, error: employeeError } = await supabase.rpc(
    "current_employee_in_store",
    { p_store_id: store_id }
  );

  if (employeeError)
    return (
      <ErrorCard
        title="Error al cargar tu información"
        description="No se pudo obtener tu estado de empleado en esta tienda."
        hideSidebar
        backUrl={`/checkout`}
        actionLabel="Volver a las tiendas"
        details={employeeError.message}
      />
    );

  if (!employee.is_active)
    return (
      <ErrorCard
        title="Acceso denegado"
        description="Tu cuenta de empleado está desactivada en esta tienda."
        actionLabel="Volver a las tiendas"
        hideSidebar
        backUrl={`/${lang}/checkout`}
      />
    );

  const { data: session, error: sessionError } = await supabase.rpc(
    "get_open_cash_session",
    {
      p_store_id: store_id,
      p_cash_register_id: cash_register_id,
    }
  );

  if (sessionError) {
    console.log("get_open_cash_session error:", sessionError);

    return (
      <ErrorCard
        title="Error al obtener la sesión de la caja"
        description="No se pudo verificar si la caja tiene una sesión abierta."
        details={sessionError.message}
        backUrl={`/checkout/${store_id}`}
        actionLabel="Ver la tienda"
      />
    );
  }

  const { data: store, error: storeError } = await supabase.rpc(
    "get_store_by_id",
    { p_store_id: store_id }
  );

  if (storeError) {
    console.log("get_store_by_id error:", storeError);

    return (
      <ErrorCard
        title="Error al cargar la tienda"
        description="Hubo un problema al cargar la información de la tienda."
        backUrl={`/checkout`}
        actionLabel="Volver a las tiendas"
        details={storeError.message}
      />
    );
  }

  if (!store) {
    return (
      <ErrorCard
        title="Tienda no encontrada"
        description="No existe una tienda asociada a este ID."
        backUrl={`/checkout`}
        actionLabel="Volver a las tiendas"
      />
    );
  }

  const { data: cashRegister, error: cashRegisterError } = await supabase.rpc(
    "get_cash_register_by_id",
    {
      p_store_id: store_id,
      p_cash_register_id: cash_register_id,
    }
  );

  if (cashRegisterError) {
    console.log("get_cash_register_by_id error:", cashRegisterError);

    return (
      <ErrorCard
        title="Error al cargar la caja registradora"
        description="No se pudo obtener la información de esta caja."
        backUrl={`/checkout/${store_id}`}
        actionLabel="Ver la tienda"
        details={cashRegisterError.message}
      />
    );
  }

  if (!cashRegister) {
    return (
      <ErrorCard
        title="Caja no encontrada"
        description="No existe una caja registradora asociada a este ID."
        backUrl={`/checkout/${store_id}`}
        actionLabel="Ver la tienda"
      />
    );
  }

  if (!session || session.status !== "open") {
    return (
      <SidebarProvider
        style={
          {
            "--sidebar-width": "calc(var(--spacing) * 72)",
            "--header-height": "calc(var(--spacing) * 12)",
          } as React.CSSProperties
        }
        defaultOpen={defaultOpen}
      >
        <AppSidebar variant="sidebar" collapsible="icon" />
        <ContainerWidth>
          <SiteHeader>Checkout</SiteHeader>
          <div className="flex items-center justify-center w-full h-full">
            <div className="p-6 mt-10 space-y-6 w-full max-w-3xl mx-auto">
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl font-semibold">
                    Caja Registradora
                  </CardTitle>
                  <CardDescription>
                    La caja registradora está actualmente{" "}
                    <span className="font-semibold">cerrada</span>. Debes abrir
                    una sesión para poder comenzar a vender y registrar
                    transacciones.
                  </CardDescription>
                </CardHeader>

                <CardContent className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="flex w-full flex-col items-start gap-4">
                    <Badge variant="secondary">Sesión cerrada</Badge>

                    <div className="flex items-center gap-2">
                      <IconBuildingStore className="w-5 h-5 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">
                        {store?.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <IconCashRegister className="w-5 h-5 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">
                        {cashRegister.name as any}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <IconUser className="w-5 h-5 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">
                        {store?.current_user_role}
                      </span>
                    </div>
                  </div>
                  <div className="w-full">
                    <OpenCashSession
                      requirePin={employee.requieres_pin_cash_register}
                      cash_register_id={cash_register_id}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </ContainerWidth>
      </SidebarProvider>
    );
  }

  return (
    <>
      <SidebarProvider
        style={
          {
            "--header-height": "calc(var(--spacing) * 12)",
          } as React.CSSProperties
        }
        defaultOpen={false}
        open={false}
        className="w-fit"
      >
        <AppSidebar variant="sidebar" collapsible="icon" />
      </SidebarProvider>
      <SidebarProvider
        style={
          {
            "--sidebar-width": "25rem",
            "--sidebar-width-mobile": "20rem",
            "--header-height": "calc(var(--spacing) * 12)",
          } as React.CSSProperties
        }
        defaultOpen={false}
        open={false}
      >
        <SidebarInset className="h-screen w-full">
          <HeaderPOS
            cashRegister={cashRegister}
            currentEmployee={employee}
            sessionId={session.session_id}
            store={store}
          />
          <SearchProductos
            currentEmployee={employee}
            cashRegisterName={cashRegister.name}
            cashRegisterId={cashRegister.id}
            storeId={store.id}
          />
        </SidebarInset>
        <SidebarRight
          storeId={store_id}
          sessionId={session.session_id}
          cashRegisterId={cash_register_id}
          locale={lang}
          side="right"
        />
      </SidebarProvider>
    </>
  );
}
