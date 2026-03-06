"use client";

import {
  changeCashRegisterPinAction,
  editCashRegisterAction,
  toggleCashRegisterStatusAction,
} from "@/pos/actions/cash-registers";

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
