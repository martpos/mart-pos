"use client";

import { createCashRegisterAction } from "@/pos/actions/create-cash-register";

export function useCreateCashRegister() {
  const createRegister = async (storeId: string, name: string, pin: string) => {
    return await createCashRegisterAction(storeId, name, pin);
  };

  return { createRegister };
}
