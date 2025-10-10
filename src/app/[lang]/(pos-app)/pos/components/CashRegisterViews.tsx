import { CashRegisterSwitcher } from "./CashRegisterSwitcher";
import { OpenCashDialog } from "./OpenCashDialog";

// 🏧 Vista: sin caja seleccionada
export function noCashRegisterView(registers: any[]) {
  return (
    <div className="flex flex-col w-full items-center justify-center h-[80vh] space-y-6">
      <h2 className="text-xl font-semibold">Caja no seleccionada</h2>
      <p className="text-sm text-muted-foreground">
        Selecciona una caja registradora para continuar con las ventas.
      </p>
      <div className="w-72">
        <CashRegisterSwitcher registers={registers} />
      </div>
    </div>
  );
}

// 🏦 Vista: caja cerrada
export function noOpenSessionView(
  cashRegisterName: string,
  cashRegisterId: string,
  storeId?: string,
  requiresPin: boolean = false
) {
  return (
    <div className="flex flex-col w-full items-center justify-center h-[80vh] space-y-5">
      <h2 className="text-xl font-semibold">Caja cerrada</h2>
      <p className="text-sm text-muted-foreground">
        No hay una sesión abierta actualmente para <b>{cashRegisterName}</b>.
      </p>
      <p className="text-xs text-muted-foreground">
        Abre una sesión antes de iniciar ventas.
      </p>
      <div className="mt-4">
        <OpenCashDialog
          cashRegisterId={cashRegisterId}
          cashRegisterName={cashRegisterName}
          storeId={storeId!}
          requirePin={requiresPin}
        />
      </div>
    </div>
  );
}
