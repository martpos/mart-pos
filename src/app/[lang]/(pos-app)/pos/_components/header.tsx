import { CloseCashDialog } from "./close-cash-dialog";
import { StoreInfo } from "./store-info";

import React from "react";

export function HeaderPOS({
  cashRegister,
  currentEmployee,
  sessionId,
  store,
}: {
  store: any;
  currentEmployee: any;
  cashRegister: any;
  sessionId: any;
}) {
  return (
    <header className="border-b px-7 h-20 py-5 flex items-center justify-between">
      <StoreInfo store={store} currentEmployee={currentEmployee} />
      <div className="flex items-center gap-4">
        <CloseCashDialog
          storeId={store.id}
          cashRegisterName={cashRegister.name}
          sessionId={sessionId}
          requirePin={currentEmployee.requieres_pin_cash_register}
        />
      </div>
    </header>
  );
}
