"use client";

import { editCashRegisterAction } from "@/pos/actions/edit-cash-register";
import { changeCashRegisterPinAction } from "@/pos/actions/change-cash-register-pin";
import { toggleCashRegisterStatusAction } from "@/pos/actions/toggle-cash-register-status";

export function useCashRegisterActions() {
  const editName = async (cashRegisterId: string, name: string) => {
    return await editCashRegisterAction(cashRegisterId, name);
  };

  const changePin = async (cashRegisterId: string, newPin: string) => {
    return await changeCashRegisterPinAction(cashRegisterId, newPin);
  };

  const toggleStatus = async (cashRegisterId: string, active: boolean) => {
    return await toggleCashRegisterStatusAction(cashRegisterId, active);
  };

  return { editName, changePin, toggleStatus };
}
