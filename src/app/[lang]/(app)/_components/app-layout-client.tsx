"use client";

import { useEffect, useRef } from "react";
import { POSRoleGuard } from "@/components/guards/pos-role-guard";
import { POSLockOverlay } from "@/app/[lang]/(app)/(operations)/sell/_components/pos-lock-overlay";
import {
  usePOSSession,
  type POSSessionEmployee,
} from "@/pos/hooks/use-pos-session";
import { useStore, type StoreData } from "@/pos/hooks/use-stores";
import { StoresHydrator } from "@/pos/components/stores-hydrator";
import { FocusModeProvider } from "@/providers/focus-mode-provider";
import { BillingUsageBootstrap } from "@/components/billing/billing-usage-bootstrap";

export default function AppLayoutClient({
  children,
  currentEmployee,
  activeStore,
}: {
  children: React.ReactNode;
  currentEmployee?: POSSessionEmployee | null;
  activeStore?: StoreData | null;
}) {
  const { hydrateEmployee } = usePOSSession();
  const { setActiveStoreLocal, activeStore: storeActive, _hasHydrated, isLoaded, fetchStores } =
    useStore();
  const didHydrateEmployee = useRef(false);
  const didFetchStores = useRef(false);

  useEffect(() => {
    if (activeStore) {
      setActiveStoreLocal(activeStore);
    }
  }, [activeStore, setActiveStoreLocal]);

  useEffect(() => {
    if (didFetchStores.current) return;
    if (!_hasHydrated || isLoaded) return;
    if (storeActive) return;
    fetchStores();
    didFetchStores.current = true;
  }, [_hasHydrated, isLoaded, storeActive, fetchStores]);

  useEffect(() => {
    if (!currentEmployee) return;
    if (didHydrateEmployee.current) return;
    hydrateEmployee(currentEmployee);
    didHydrateEmployee.current = true;
  }, [currentEmployee, activeStore, hydrateEmployee]);

  return (
    <FocusModeProvider>
      <BillingUsageBootstrap />
      <StoresHydrator />
      <POSRoleGuard currentEmployee={currentEmployee}>
        {children}
      </POSRoleGuard>
      <POSLockOverlay currentEmployee={currentEmployee} />
    </FocusModeProvider>
  );
}
