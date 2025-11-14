import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { SidebarRight } from "../sidebar-right";
import { HeaderPOS } from "./header";
import { OpenSessionView } from "./open-session-view";
import SearchProductos from "./search-productos";
import { SelectCashRegisterView } from "./select-cash-register-view";
import { SelectStoreView } from "./select-store-view";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";

export function MiniHeader() {
  return (
    <header className="h-14 flex items-center justify-between px-4 border-b bg-background sticky top-0 z-50">
      <div className="flex items-center gap-4">
        <div className="flex items-center justify-center bg-secondary/60 rounded-md size-8">
          <Link href={"/stores"}>
            <ChevronLeft className="h-4 w-4 text-muted-foreground" />
          </Link>
        </div>

        <h1 className="text-base font-medium">Checkout</h1>
      </div>
    </header>
  );
}

export function FlowScreen({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col w-full h-screen">
      <MiniHeader />
      <div className="h-screen w-full">{children}</div>
    </div>
  );
}

type POSState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "no-stores" }
  | { status: "select-store"; stores: any[] }
  | { status: "store-inactive"; message: string }
  | { status: "employee-inactive"; message: string }
  | { status: "select-cash-register"; store: any; registers: any[] }
  | { status: "no-cash-registers" }
  | {
      status: "open-session";
      cashRegister: any;
      employee: any;
      total_registers: number;
    }
  | {
      status: "ready";
      store: any;
      employee: any;
      cashRegister: any;
      session: any;
    };

export function POSFlowManager({
  state,
  lang,
}: {
  state: POSState;
  lang: string;
}) {
  // 🔴 ERRORES Y ESTADOS SIMPLES ENVUELTOS EN MiniHeader
  if (state.status === "error")
    return (
      <FlowScreen>
        <div>{state.message}</div>
      </FlowScreen>
    );

  if (state.status === "no-stores")
    return (
      <FlowScreen>
        <div>No tienes tiendas asociadas.</div>
      </FlowScreen>
    );

  if (state.status === "store-inactive")
    return (
      <FlowScreen>
        <div>{state.message}</div>
      </FlowScreen>
    );

  if (state.status === "employee-inactive")
    return (
      <FlowScreen>
        <div>{state.message}</div>
      </FlowScreen>
    );

  if (state.status === "select-store")
    return (
      <FlowScreen>
        <SelectStoreView stores={state.stores} />
      </FlowScreen>
    );

  if (state.status === "select-cash-register")
    return (
      <FlowScreen>
        <SelectCashRegisterView
          store={state.store}
          registers={state.registers}
        />
      </FlowScreen>
    );

  if (state.status === "no-cash-registers")
    return (
      <FlowScreen>
        <div>No tienes cajas registradoras activas.</div>
      </FlowScreen>
    );

  if (state.status === "open-session")
    return (
      <FlowScreen>
        <OpenSessionView
          cashRegisterId={state.cashRegister.id}
          requirePin={state.employee.requieres_pin_cash_register}
          cashRegisterName={state.cashRegister.name}
          total_registers={state.total_registers}
        />
      </FlowScreen>
    );

  // 🔵 ESTADO FINAL → Layout completo del POS (sin MiniHeader)
  if (state.status === "ready") {
    const { store, employee, cashRegister, session } = state;

    return (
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
            store={store}
            currentEmployee={employee}
            cashRegister={cashRegister}
            sessionId={session.session_id}
          />

          <div className="py-5 w-full pb-0 h-full overflow-scroll">
            <SearchProductos
              currentEmployee={employee}
              cashRegisterName={cashRegister.name}
              cashRegisterId={cashRegister.id}
              storeId={store.id}
            />
          </div>
        </SidebarInset>

        <SidebarRight
          storeId={store.id}
          sessionId={session.session_id}
          cashRegisterId={cashRegister.id}
          currency={store.currency_code}
          locale={lang}
          side="right"
        />
      </SidebarProvider>
    );
  }

  return null;
}
