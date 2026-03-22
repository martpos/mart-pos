"use client";

import { useEffect, useRef } from "react";
import { AuthSessionSync } from "@/components/auth/auth-session-sync";
import { POSRoleGuard } from "@/components/guards/pos-role-guard";
import { POSLockOverlay } from "@/app/[lang]/(app)/(operations)/sell/_components/pos-lock-overlay";
import {
  usePOSSession,
  type POSSessionEmployee,
} from "@/hooks/pos/use-pos-session";
import { useStore, type StoreData } from "@/hooks/pos/use-stores";
import { StoresHydrator } from "@/components/pos/stores-hydrator";
import { FocusModeProvider } from "@/providers/focus-mode-provider";
import { BillingUsageBootstrap } from "@/components/billing/billing-usage-bootstrap";
import { QueryProvider } from "@/providers/query-provider";

function AppLayoutClientContent({
  children,
  currentEmployee,
  activeStore,
}: {
  children: React.ReactNode;
  currentEmployee?: POSSessionEmployee | null;
  activeStore?: StoreData | null;
}) {
  const { hydrateEmployee } = usePOSSession();
  const { setActiveStoreLocal } = useStore();
  const didHydrateEmployee = useRef(false);

  useEffect(() => {
    if (activeStore) {
      setActiveStoreLocal(activeStore);
    }
  }, [activeStore, setActiveStoreLocal]);

  useEffect(() => {
    if (!currentEmployee) return;
    if (didHydrateEmployee.current) return;
    hydrateEmployee(currentEmployee);
    didHydrateEmployee.current = true;
  }, [currentEmployee, activeStore, hydrateEmployee]);

  return (
    <FocusModeProvider>
      <AuthSessionSync />
      <BillingUsageBootstrap />
      <StoresHydrator />
      <POSRoleGuard currentEmployee={currentEmployee}>
        {children}
      </POSRoleGuard>
      <POSLockOverlay currentEmployee={currentEmployee} />
    </FocusModeProvider>
  );
}

export default function AppLayoutClient(props: {
  children: React.ReactNode;
  currentEmployee?: POSSessionEmployee | null;
  activeStore?: StoreData | null;
}) {
  return (
    <QueryProvider>
      <AppLayoutClientContent {...props} />
    </QueryProvider>
  );
}
