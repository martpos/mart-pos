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
import { SidebarRight } from "./_components/sidebar-right";
import { HeaderPOS } from "./_components/header-pos";
import SearchProductos from "./_components/search-products-pos";
import initTranslations from "@/i18n";
import { getError } from "@/lib/errors";
import { PersistLastCashRegister } from "@/app/[lang]/(pos-app)/_components/persist-last-cash-register";
import { PersistLastStore } from "@/app/[lang]/(pos-app)/_components/persist-last-store";
import BackStores from "../../../../_components/back-stores";

export default async function PagePOS({
  params,
}: {
  params: Promise<{ store_id: string; cash_register_id: string; lang: string }>;
}) {
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value === "true";

  const { store_id, cash_register_id, lang } = await params;
  const supabase = await createServer();

  const { t } = await initTranslations(lang, ["checkout"]);
  const tp = (key: string) => t(`pos.${key}`);

  const { data: employee, error: employeeError } = await supabase.rpc(
    "current_employee_in_store",
    { p_store_id: store_id }
  );

  if (employeeError) {
    const err = getError(employeeError.message, lang);

    return (
      <>
        <PersistLastCashRegister cashRegisterId={""} />
        <PersistLastStore storeId={""} />
        <ErrorCard
          title={err.title}
          description={err.detail}
          serenity={err.serenity}
          backUrl={`/${lang}/checkout`}
          actionLabel={tp("viewStore")}
          details={employeeError.message}
          lang={lang}
        />
      </>
    );
  }

  if (!employee?.is_active) {
    const err = getError("EMPLOYEE_INACTIVE", lang);

    return (
      <>
        <PersistLastCashRegister cashRegisterId={""} />
        <PersistLastStore storeId={""} />
        <ErrorCard
          title={err.title}
          description={err.detail}
          serenity={err.serenity}
          backUrl={`/${lang}/checkout`}
          actionLabel={tp("viewStore")}
          lang={lang}
        />
      </>
    );
  }

  const { data: session, error: sessionError } = await supabase.rpc(
    "get_open_cash_session",
    {
      p_store_id: store_id,
      p_cash_register_id: cash_register_id,
    }
  );

  if (sessionError) {
    const err = getError(sessionError.message, lang);

    return (
      <>
        <PersistLastCashRegister cashRegisterId={""} />
        <PersistLastStore storeId={""} />
        <ErrorCard
          title={err.title}
          description={err.detail}
          serenity={err.serenity}
          backUrl={`/checkout/${store_id}`}
          actionLabel={tp("viewStore")}
          details={sessionError.message}
          lang={lang}
        />
      </>
    );
  }

  const { data: store, error: storeError } = await supabase.rpc(
    "get_store_by_id",
    { p_store_id: store_id }
  );

  if (storeError) {
    const err = getError(storeError.message, lang);

    return (
      <>
        <PersistLastCashRegister cashRegisterId={""} />
        <PersistLastStore storeId={""} />
        <ErrorCard
          title={err.title}
          description={err.detail}
          serenity={err.serenity}
          backUrl={`/checkout`}
          actionLabel={tp("viewStore")}
          details={storeError.message}
          lang={lang}
        />
      </>
    );
  }

  if (!store) {
    const err = getError("STORE_NOT_FOUND", lang);

    return (
      <>
        <PersistLastCashRegister cashRegisterId={""} />
        <PersistLastStore storeId={""} />
        <ErrorCard
          title={err.title}
          description={err.detail}
          serenity={err.serenity}
          backUrl={`/checkout`}
          actionLabel={tp("viewStore")}
          lang={lang}
        />
      </>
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
    const err = getError(cashRegisterError.message, lang);

    return (
      <>
        <PersistLastCashRegister cashRegisterId={""} />
        <PersistLastStore storeId={""} />
        <ErrorCard
          title={err.title}
          description={err.detail}
          serenity={err.serenity}
          backUrl={`/checkout/${store_id}`}
          actionLabel={tp("viewStore")}
          details={cashRegisterError.message}
          lang={lang}
        />
      </>
    );
  }

  if (!cashRegister) {
    const err = getError("CASH_REGISTER_NOT_FOUND", lang);

    return (
      <>
        <PersistLastCashRegister cashRegisterId={""} />
        <ErrorCard
          title={err.title}
          description={err.detail}
          serenity={err.serenity}
          backUrl={`/checkout/${store_id}`}
          actionLabel={tp("viewStore")}
          lang={lang}
        />
      </>
    );
  }

  /* ===========================================================
        5. SESSION CLOSED → OPEN SESSION UI
  ============================================================ */
  if (!session || session.status !== "SESSION_OPEN") {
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
        <PersistLastCashRegister cashRegisterId={cash_register_id} />

        <ContainerWidth>
          <SiteHeader>{tp("posHeader")}</SiteHeader>

          <div className="flex items-center justify-center w-full h-full">
            <div className="p-6 mt-10 space-y-6 w-full max-w-3xl mx-auto">
              <BackStores />
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl font-semibold">
                    {tp("sessionClosedTitle")} - {cashRegister.name}
                  </CardTitle>

                  <CardDescription>
                    {tp("sessionClosedDescription")}
                  </CardDescription>
                </CardHeader>

                <CardContent className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="flex w-full flex-col items-start gap-4">
                    <Badge variant="secondary">
                      {tp("sessionClosedBadge")}
                    </Badge>

                    <div className="flex items-center gap-2">
                      <IconBuildingStore className="w-5 h-5 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">
                        {store?.name}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <IconCashRegister className="w-5 h-5 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">
                        {cashRegister.name}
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
      <PersistLastCashRegister cashRegisterId={cash_register_id} />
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
