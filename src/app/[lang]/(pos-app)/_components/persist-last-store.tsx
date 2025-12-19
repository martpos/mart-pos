"use client";

import { useEffect } from "react";
import { setLastStoreId } from "../_actions/set-last-store";
import { useCheckoutStore } from "@/hooks/use-checkout-store";

export function PersistLastStore({
  storeId,
  children,
}: {
  storeId: string;
  children?: React.ReactNode;
}) {
  const setStoreIdLocal = useCheckoutStore((s) => s.setStoreId);

  useEffect(() => {
    setStoreIdLocal(storeId);

    setLastStoreId(storeId);
  }, [storeId, setStoreIdLocal]);

  return <>{children}</>;
}
