"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import { AuthSessionSync } from "@/components/auth/auth-session-sync";
import { POSRoleGuard } from "@/components/guards/pos-role-guard";
import { POSLockOverlay } from "@/app/[lang]/(app)/(operations)/sell/_components/pos-lock-overlay";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  usePOSSession,
  usePOSDeviceMode,
  type POSSessionEmployee,
} from "@features/pos";
import { useEmployees } from "@features/employees";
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
  const { config, hasStoredConfig, setPreferredEntryMode, update } = usePOSDeviceMode();
  const { activeStore: storeActive, setActiveStoreLocal } = useStore();
  const storeId = storeActive?.id ?? activeStore?.id;
  const {
    data: employees = [],
    isLoading: isEmployeesLoading,
    isFetching: isEmployeesFetching,
    status: employeesStatus,
  } = useEmployees(storeId);
  const didHydrateEmployee = useRef(false);
  const pathname = usePathname();
  const router = useRouter();
  const [rememberChoice, setRememberChoice] = useState(true);
  const [sessionEntryMode, setSessionEntryMode] = useState<"pos" | "admin" | null>(
    null,
  );
  const params = useParams();
  const lang = Array.isArray(params?.lang)
    ? params?.lang[0]
    : (params?.lang as string | undefined) || "es";
  const productsPath = `/${lang}/store/products`;
  const sellBasePath = `/${lang}/sell`;
  const storeRootPath = `/${lang}/store`;
  const isSellRoute =
    pathname === sellBasePath || pathname.startsWith(`${sellBasePath}/`);
  const isStoreRootRoute = pathname === storeRootPath;
  const employeesResolved =
    Boolean(storeId) &&
    (employeesStatus === "success" || employeesStatus === "error") &&
    !isEmployeesLoading &&
    !isEmployeesFetching;
  const activeEmployeesCount = useMemo(
    () =>
      employees.filter((employee) => employee?.is_active && !employee?.is_fired)
        .length,
    [employees],
  );
  const hasSingleActiveEmployee = employeesResolved && activeEmployeesCount <= 1;
  const effectiveEntryMode =
    hasSingleActiveEmployee
      ? "pos"
      : (sessionEntryMode ?? (hasStoredConfig ? config.preferredEntryMode : null));
  const shouldAskDeviceMode =
    employeesResolved &&
    activeEmployeesCount > 1 &&
    !hasStoredConfig &&
    !sessionEntryMode;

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
    if (!employeesResolved) return;
    if (activeEmployeesCount <= 1) {
      if (
        config.preferredEntryMode !== "pos" ||
        config.usageMode !== "personal" ||
        config.requireEmployeePin
      ) {
        update({
          preferredEntryMode: "pos",
          usageMode: "personal",
          requireEmployeePin: false,
        });
      } else {
        setPreferredEntryMode("pos");
      }

      if (isStoreRootRoute || isSellRoute) {
        router.replace(productsPath);
      }
      return;
    }

    if (effectiveEntryMode === "admin" && isSellRoute) {
      router.replace(productsPath);
      return;
    }

    if (effectiveEntryMode === "pos" && isStoreRootRoute) {
      router.replace(productsPath);
    }
  }, [
    activeEmployeesCount,
    effectiveEntryMode,
    employeesResolved,
    hasStoredConfig,
    isSellRoute,
    isStoreRootRoute,
    lang,
    productsPath,
    router,
    sessionEntryMode,
    update,
    setPreferredEntryMode,
    config.preferredEntryMode,
    config.usageMode,
    config.requireEmployeePin,
  ]);

  const handlePickDeviceMode = (mode: "pos" | "admin") => {
    if (rememberChoice) {
      setPreferredEntryMode(mode);
    } else {
      setSessionEntryMode(mode);
    }

    if (isSellRoute || isStoreRootRoute) {
      router.replace(productsPath);
      return;
    }
    router.replace(productsPath);
  };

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
      <AlertDialog open={shouldAskDeviceMode} onOpenChange={() => {}}>
        <AlertDialogContent className="sm:max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle>Como deseas usar este dispositivo?</AlertDialogTitle>
            <AlertDialogDescription>
              Elige el modo principal para este navegador. Puedes cambiarlo luego.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-3">
            <Button
              className="w-full justify-start"
              size="lg"
              onClick={() => handlePickDeviceMode("pos")}
            >
              POS operativo
            </Button>
            <Button
              className="w-full justify-start"
              variant="outline"
              size="lg"
              onClick={() => handlePickDeviceMode("admin")}
            >
              Administracion
            </Button>
          </div>
          <AlertDialogFooter className="items-start justify-start">
            <div className="flex items-center gap-2 pt-1">
              <Checkbox
                id="remember-device-mode-global"
                checked={rememberChoice}
                onCheckedChange={(checked) => setRememberChoice(checked === true)}
              />
              <Label htmlFor="remember-device-mode-global">
                Recordar en este dispositivo
              </Label>
            </div>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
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
