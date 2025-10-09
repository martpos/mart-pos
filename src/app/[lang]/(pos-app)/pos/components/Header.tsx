import { CloseCashDialog } from "./CloseCashDialog";
import { StoreSwitcher } from "./store-switcher";

export function Header({
  store,
  currentEmployee,
  cashRegister,
  sessionId,
}: any) {
  return (
    <div className="border-b px-5 py-3 flex justify-between items-center bg-card/30 backdrop-blur-sm">
      <StoreSwitcher stores={[store]} currentEmployee={currentEmployee} />
      <div>
        <div className="text-right text-sm leading-tight">
          <span className="block font-medium text-foreground">
            {cashRegister.name}
          </span>
          <span className="text-xs text-muted-foreground">
            Caja Registradora
          </span>
        </div>
        <CloseCashDialog
          cashRegisterName={cashRegister.name}
          sessionId={sessionId}
          requirePin={currentEmployee.requieres_pin_cash_register}
        />
      </div>
    </div>
  );
}
