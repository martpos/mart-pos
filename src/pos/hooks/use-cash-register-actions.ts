"use client";

import { editCashRegisterAction } from "@/pos/actions/cash_register/set-cash-register-data";
import { changeCashRegisterPinAction } from "@/pos/actions/cash_register/change-cash-register-pin";
import { toggleCashRegisterStatusAction } from "@/pos/actions/cash_register/set-cash-register-status";

export function useCashRegisterActions() {
  const editName = async (
    cashRegisterId: string,
    name: string,
    employeeId: string,
  ) => {
    return await editCashRegisterAction(cashRegisterId, name, employeeId);
  };

  const changePin = async (
    cashRegisterId: string,
    newPin: string,
    employee_id: string,
  ) => {
    return await changeCashRegisterPinAction(
      cashRegisterId,
      newPin,
      employee_id,
    );
  };

  const toggleStatus = async (
    cashRegisterId: string,
    active: boolean,
    employee_id: string,
  ) => {
    return await toggleCashRegisterStatusAction(
      cashRegisterId,
      active,
      employee_id,
    );
  };

  return { editName, changePin, toggleStatus };
}
