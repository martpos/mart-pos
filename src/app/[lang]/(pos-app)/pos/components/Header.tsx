import { CloseCashDialog } from "./CloseCashDialog";
import { StoreInfo } from "./store-info";

export function Header({
  store,
  currentEmployee,
  cashRegister,
  sessionId,
}: any) {
  return (
    <header className="border-b bg-background/70 backdrop-blur-md px-7 h-20 py-5 flex items-center justify-between">
      {/* 🏬 Tienda y empleado */}
      <StoreInfo store={store} currentEmployee={currentEmployee} />

      {/* 📦 Caja activa + acción */}
      <div className="flex items-center gap-4">
        <CloseCashDialog
          cashRegisterName={cashRegister.name}
          sessionId={sessionId}
          requirePin={currentEmployee.requieres_pin_cash_register}
        />
      </div>
    </header>
  );
}
