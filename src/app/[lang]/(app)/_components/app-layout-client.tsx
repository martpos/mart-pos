"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import i18nConfig from "@/i18n-config";
import { LocaleTipToast } from "./locale-tip-toast";
import { useTranslation } from "react-i18next";
import { AuthSessionSync } from "@/components/auth/auth-session-sync";
import { POSRoleGuard } from "@/components/guards/pos-role-guard";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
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
import { IconSettings, IconShoppingCart } from "@tabler/icons-react";
import { POSLockOverlay } from "../(operations)/sell/_components/pos-lock-overlay";

function AppLayoutClientContent({
  children,
  currentEmployee,
  activeStore,
  storesCount,
}: {
  children: React.ReactNode;
  currentEmployee?: POSSessionEmployee | null;
  activeStore?: StoreData | null;
  storesCount: number;
}) {
  const { t } = useTranslation("app-common");
  const { hydrateEmployee } = usePOSSession();
  const { config, hasStoredConfig, setPreferredEntryMode, update } =
    usePOSDeviceMode();
  const { activeStore: storeActive, setActiveStoreLocal } = useStore();
  const storeId = storeActive?.id ?? activeStore?.id;
  const {
    data: employees = [],
    isLoading: isEmployeesLoading,
    isFetching: isEmployeesFetching,
    status: employeesStatus,
  } = useEmployees(storeId);
  const didHydrateEmployee = useRef(false);
  const didShowLocaleTip = useRef(false);
  const pathname = usePathname();
  const router = useRouter();
  const [selectedDeviceMode, setSelectedDeviceMode] = useState<
    "pos" | "admin" | null
  >(null);
  const modeId = useId();
  const params = useParams();
  const lang = Array.isArray(params?.lang)
    ? params?.lang[0]
    : (params?.lang as string | undefined) || "es";
  const productsPath = `/${lang}/store/products`;
  const sellBasePath = `/${lang}/sell`;
  const storeRootPath = `/${lang}/store`;
  const selectStorePath = `/${lang}/select-store`;
  const isSellRoute =
    pathname === sellBasePath || pathname.startsWith(`${sellBasePath}/`);
  const isStoreRootRoute = pathname === storeRootPath;
  const isSelectStoreRoute =
    pathname === selectStorePath || pathname.startsWith(`${selectStorePath}/`);
  const shouldForceStoreSelection =
    storesCount > 1 && !storeActive?.id && !activeStore?.id;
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
  const hasSingleActiveEmployee =
    employeesResolved && activeEmployeesCount <= 1;
  const effectiveEntryMode = hasSingleActiveEmployee
    ? "pos"
    : hasStoredConfig
      ? config.preferredEntryMode
      : null;
  const shouldAskDeviceMode =
    employeesResolved && activeEmployeesCount > 1 && !hasStoredConfig;
  const isStoreContextReady = Boolean(storeActive?.id) && employeesResolved;

  useEffect(() => {
    if (!shouldForceStoreSelection || isSelectStoreRoute) return;
    router.replace(selectStorePath);
  }, [isSelectStoreRoute, router, selectStorePath, shouldForceStoreSelection]);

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
    if (didShowLocaleTip.current) return;
    if (!isStoreContextReady) return;
    const storeLocale = storeActive?.locale;
    if (!storeLocale) return;
    if (!i18nConfig.locales.includes(storeLocale)) return;
    if (storeLocale === lang) return;

    const storageKey = `locale-tip-dismissed:${storeLocale}`;
    if (typeof window !== "undefined") {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const dismissedAt = parseInt(raw, 10);
        if (Date.now() - dismissedAt < 24 * 60 * 60 * 1000) return;
      }
    }

    const localePattern = new RegExp(
      `^/(${i18nConfig.locales.join("|")})(?=/|$)`,
    );
    const LOCALE_STRINGS: Record<
      string,
      { message: string; action: string; dismiss: string }
    > = {
      en: {
        message: "Your store is set to English. Want to switch?",
        action: "Switch",
        dismiss: "Keep current",
      },
      es: {
        message: "Tu tienda está configurada en Español. ¿Deseas cambiar?",
        action: "Cambiar",
        dismiss: "Mantener actual",
      },
      "es-CO": {
        message:
          "Tu tienda está configurada en Español Colombia. ¿Deseas cambiar?",
        action: "Cambiar",
        dismiss: "Mantener actual",
      },
      pt: {
        message: "Sua loja está configurada em Português. Deseja mudar?",
        action: "Mudar",
        dismiss: "Manter atual",
      },
      fr: {
        message:
          "Votre boutique est configurée en Français. Voulez-vous changer ?",
        action: "Changer",
        dismiss: "Garder actuel",
      },
    };
    const strings = LOCALE_STRINGS[storeLocale] ?? LOCALE_STRINGS["en"]!;

    const nextPath = localePattern.test(pathname)
      ? pathname.replace(localePattern, `/${storeLocale}`)
      : `/${storeLocale}${pathname}`;

    router.prefetch(nextPath);

    const handleAction = () => {
      const date = new Date();
      date.setTime(date.getTime() + 30 * 24 * 60 * 60 * 1000);
      document.cookie = `NEXT_LOCALE=${storeLocale};expires=${date.toUTCString()};path=/`;
      router.replace(nextPath);
    };

    const handleDismiss = () => {
      if (typeof window !== "undefined") {
        localStorage.setItem(storageKey, String(Date.now()));
      }
    };

    const timeoutId = window.setTimeout(() => {
      didShowLocaleTip.current = true;
      toast.custom(
        (id) => (
          <LocaleTipToast
            toastId={id}
            message={strings.message}
            actionLabel={strings.action}
            dismissLabel={strings.dismiss}
            onAction={handleAction}
            onDismiss={handleDismiss}
          />
        ),
        {
          position: "bottom-center",
          duration: Infinity,
        },
      );
    }, 5_000);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [isStoreContextReady, storeActive?.locale, lang, pathname, router]);

  useEffect(() => {
    if (!employeesResolved) return;
    if (activeEmployeesCount <= 1) {
      const needsStoredConfigNormalization =
        hasStoredConfig &&
        (config.preferredEntryMode !== "pos" ||
          config.usageMode !== "personal" ||
          config.requireEmployeePin);

      if (needsStoredConfigNormalization) {
        update({
          preferredEntryMode: "pos",
          usageMode: "personal",
          requireEmployeePin: false,
        });
      } else if (hasStoredConfig) {
        setPreferredEntryMode("pos");
      }

      if (isStoreRootRoute) {
        router.replace(productsPath);
      }
      return;
    }

    if (!shouldAskDeviceMode && effectiveEntryMode === "admin" && isSellRoute) {
      router.replace(productsPath);
      return;
    }

    if (
      !shouldAskDeviceMode &&
      effectiveEntryMode === "pos" &&
      isStoreRootRoute
    ) {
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
    update,
    setPreferredEntryMode,
    config.preferredEntryMode,
    config.usageMode,
    config.requireEmployeePin,
    shouldAskDeviceMode,
  ]);

  const handleContinueDeviceMode = () => {
    if (!selectedDeviceMode) return;
    setPreferredEntryMode(selectedDeviceMode);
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
      {shouldForceStoreSelection && !isSelectStoreRoute ? null : isSelectStoreRoute ? (
        <div className="fixed inset-0 h-dvh min-h-0 overflow-hidden overscroll-none">
          {children}
        </div>
      ) : (
        <POSRoleGuard currentEmployee={currentEmployee}>
          <div className="fixed inset-0 h-dvh min-h-0 overflow-hidden overscroll-none">
            {children}
          </div>
        </POSRoleGuard>
      )}
      <AlertDialog open={shouldAskDeviceMode} onOpenChange={() => {}}>
        <AlertDialogContent className="sm:max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("deviceModeDialog.title", {
                defaultValue: "Como deseas usar este dispositivo?",
              })}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("deviceModeDialog.description", {
                defaultValue:
                  "Elige el modo principal para este navegador. Puedes cambiarlo luego.",
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-4">
            <RadioGroup
              className="gap-2"
              value={selectedDeviceMode ?? undefined}
              onValueChange={(value) => {
                if (value === "pos" || value === "admin") {
                  setSelectedDeviceMode(value);
                }
              }}
            >
              <div className="relative flex w-full items-start gap-2 rounded-md border border-input p-4 shadow-xs outline-none has-data-[state=checked]:border-primary/50">
                <RadioGroupItem
                  aria-describedby={`${modeId}-pos-description`}
                  className="order-1 after:absolute after:inset-0"
                  id={`${modeId}-pos`}
                  value="pos"
                />
                <div className="flex grow items-start gap-3">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <IconShoppingCart className="size-4" />
                  </div>
                  <div className="grid grow gap-2">
                    <Label htmlFor={`${modeId}-pos`}>
                      {t("deviceModeDialog.options.pos.label", {
                        defaultValue: "POS operativo",
                      })}{" "}
                      <span className="font-normal text-muted-foreground text-xs leading-[inherit]">
                        (
                        {t("deviceModeDialog.options.pos.badge", {
                          defaultValue: "Caja",
                        })}
                        )
                      </span>
                    </Label>
                    <p
                      className="text-muted-foreground text-xs"
                      id={`${modeId}-pos-description`}
                    >
                      {t("deviceModeDialog.options.pos.description", {
                        defaultValue:
                          "Venta diaria, flujo de caja, bloqueo por PIN y cambio de empleado.",
                      })}
                    </p>
                  </div>
                </div>
              </div>

              <div className="relative flex w-full items-start gap-2 rounded-md border border-input p-4 shadow-xs outline-none has-data-[state=checked]:border-primary/50">
                <RadioGroupItem
                  aria-describedby={`${modeId}-admin-description`}
                  className="order-1 after:absolute after:inset-0"
                  id={`${modeId}-admin`}
                  value="admin"
                />
                <div className="flex grow items-start gap-3">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600">
                    <IconSettings className="size-4" />
                  </div>
                  <div className="grid grow gap-2">
                    <Label htmlFor={`${modeId}-admin`}>
                      {t("deviceModeDialog.options.admin.label", {
                        defaultValue: "Administracion",
                      })}{" "}
                      <span className="font-normal text-muted-foreground text-xs leading-[inherit]">
                        (
                        {t("deviceModeDialog.options.admin.badge", {
                          defaultValue: "Gestion",
                        })}
                        )
                      </span>
                    </Label>
                    <p
                      className="text-muted-foreground text-xs"
                      id={`${modeId}-admin-description`}
                    >
                      {t("deviceModeDialog.options.admin.description", {
                        defaultValue:
                          "Panel administrativo para productos, clientes, seguridad y configuracion.",
                      })}
                    </p>
                  </div>
                </div>
              </div>
            </RadioGroup>
          </div>
          <AlertDialogFooter>
            <Button
              className="w-full sm:w-auto"
              onClick={handleContinueDeviceMode}
              disabled={!selectedDeviceMode}
            >
              {t("deviceModeDialog.continueAction", {
                defaultValue: "Continuar",
              })}
            </Button>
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
  storesCount: number;
}) {
  return (
    <QueryProvider>
      <AppLayoutClientContent {...props} />
    </QueryProvider>
  );
}
