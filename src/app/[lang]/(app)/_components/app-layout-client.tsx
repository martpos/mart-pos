"use client";

import { useEffect, useRef } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import { AuthSessionSync } from "@/components/auth/auth-session-sync";
import { POSRoleGuard } from "@/components/guards/pos-role-guard";
import { POSLockOverlay } from "@/app/[lang]/(app)/(operations)/sell/_components/pos-lock-overlay";
import {
  usePOSSession,
  usePOSDeviceMode,
  type POSSessionEmployee,
} from "@features/pos";
import { useStore, type StoreData } from "@features/stores";
import { StoresHydrator } from "@features/pos";
import { POSSalesSyncBootstrap } from "@features/pos";
import { RPCMetricsBootstrap } from "@/components/metrics/rpc-metrics-bootstrap";
import { FocusModeProvider } from "@/providers/focus-mode-provider";
import { BillingUsageBootstrap } from "@features/billing";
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
  const { config, hasStoredConfig } = usePOSDeviceMode();
  const { activeStore: storeActive, setActiveStoreLocal } = useStore();
  const didHydrateEmployee = useRef(false);
  const pathname = usePathname();
  const router = useRouter();
  const params = useParams();
  const lang = Array.isArray(params?.lang)
    ? params?.lang[0]
    : (params?.lang as string | undefined) || "es";

  useEffect(() => {
    if (activeStore && (!storeActive || storeActive.id !== activeStore.id)) {
      setActiveStoreLocal(activeStore);
    }
  }, [activeStore, setActiveStoreLocal, storeActive]);

  useEffect(() => {
    if (!currentEmployee) return;
    if (didHydrateEmployee.current) return;
    hydrateEmployee(currentEmployee);
    didHydrateEmployee.current = true;
  }, [currentEmployee, activeStore, hydrateEmployee]);

  useEffect(() => {
    const sellBasePath = `/${lang}/sell`;
    const storeBasePath = `/${lang}/store`;
    const employeeBasePath = `/${lang}/employee`;
    const isSellRoute =
      pathname === sellBasePath || pathname.startsWith(`${sellBasePath}/`);
    const isStoreRoute =
      pathname === storeBasePath || pathname.startsWith(`${storeBasePath}/`);
    const isEmployeeRoute =
      pathname === employeeBasePath ||
      pathname.startsWith(`${employeeBasePath}/`);

    if (config.preferredEntryMode === "admin" && isSellRoute) {
      router.replace(`/${lang}/store/dashboard`);
      return;
    }

    if (!hasStoredConfig && !isStoreRoute && !isEmployeeRoute) {
      router.replace(`/${lang}/store`);
    }
  }, [config.preferredEntryMode, hasStoredConfig, lang, pathname, router]);

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;

    const previousHtmlOverflow = html.style.overflow;
    const previousHtmlOverscroll = html.style.overscrollBehavior;
    const previousHtmlHeight = html.style.height;
    const previousBodyOverflow = body.style.overflow;
    const previousBodyOverscroll = body.style.overscrollBehavior;
    const previousBodyHeight = body.style.height;

    html.style.overflow = "hidden";
    html.style.overscrollBehavior = "none";
    html.style.height = "100%";
    body.style.overflow = "hidden";
    body.style.overscrollBehavior = "none";
    body.style.height = "100%";

    return () => {
      html.style.overflow = previousHtmlOverflow;
      html.style.overscrollBehavior = previousHtmlOverscroll;
      html.style.height = previousHtmlHeight;
      body.style.overflow = previousBodyOverflow;
      body.style.overscrollBehavior = previousBodyOverscroll;
      body.style.height = previousBodyHeight;
    };
  }, []);

  return (
    <FocusModeProvider>
      <AuthSessionSync />
      <BillingUsageBootstrap />
      <StoresHydrator />
      <POSSalesSyncBootstrap />
      <RPCMetricsBootstrap />
      <POSRoleGuard currentEmployee={currentEmployee}>
        <div className="fixed inset-0 h-dvh min-h-0 overflow-hidden overscroll-none">
          {children}
        </div>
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
