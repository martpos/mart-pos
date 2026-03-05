"use client";

import { createCashRegisterAction } from "@/pos/actions/cash_register/create-cash-register";

export function useCreateCashRegister() {
  const createRegister = async (
    storeId: string,
    name: string,
    pin: string,
    employee_id: string,
  ) => {
    return await createCashRegisterAction(storeId, name, pin, employee_id);
  };

  return { createRegister };
}
