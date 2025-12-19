"use client";

import { useEffect } from "react";
import { setLastCashRegisterId } from "../_actions/set-last-cash-register";
import { useCheckoutStore } from "@/hooks/use-checkout-store";

export function PersistLastCashRegister({
  cashRegisterId,
}: {
  cashRegisterId: string;
}) {
  const setRegisterIdLocal = useCheckoutStore((s) => s.setRegisterId);

  useEffect(() => {
    setRegisterIdLocal(cashRegisterId);
    setLastCashRegisterId(cashRegisterId);
  }, [cashRegisterId, setRegisterIdLocal]);

  return null;
}
