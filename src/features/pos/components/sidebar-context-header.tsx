"use client";

import { Text } from "@/components/common/typography";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { shouldBypassNextImageOptimization } from "@/lib/image-utils";
import { syncMposCoreBridgePreferences } from "@/lib/mpos-core/preferences";
import { useActiveStoreEnvironment, useStoreAccess } from "@features/stores";
import { usePOSSession, type POSSessionEmployee } from "@features/pos";
import { clearClientPOSData } from "@/lib/auth/clear-client-pos-data";
import { createClient } from "@/lib/supabase/client";
import { clearPosEmployeeSessionAction } from "@features/employees";
import { clearActiveStoreSessionAction } from "@features/stores";
import { useStore, type StoreData } from "@features/stores";
import i18nConfig from "@/i18n-config";
import { cn } from "@/lib/utils";
import { getRoleRouteAccess } from "@features/pos";
import {
  IconBuildingStore,
  IconBug,
  IconCheck,
  IconClipboardList,
  IconDotsVertical,
  IconFlask,
  IconLanguage,
  IconMoon,
  IconPalette,
  IconLogout,
  IconSettings,
  IconSun,
  IconSwitchHorizontal,
} from "@tabler/icons-react";
import { useCurrentLocale } from "next-i18n-router/client";
import { useTheme } from "next-themes";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ReportBugDialog } from "./report-bug-dialog";
import { MyReportsDialog } from "./my-reports-dialog";
import { bgGradient } from "@/lib/ui/bg-gradient";
import { toast } from "sonner";

interface SidebarContextHeaderProps {
  config: any;
  activeStore?: StoreData | null;
  currentEmployee?: POSSessionEmployee | null;
  onClick?: () => void;
}

const LOCALE_TO_COUNTRY: Record<string, string> = {
  es: "es",
  "es-CO": "co",
  en: "us",
  pt: "br",
  fr: "fr",
};

const LOCALE_NAMES: Record<string, string> = {
  es: "Español",
  "es-CO": "Español (Colombia)",
  en: "English",
  pt: "Português",
  fr: "Français",
};

export function SidebarContextHeader({
  config,
  activeStore,
  onClick,
}: SidebarContextHeaderProps) {
  const { t } = useTranslation("app-sidebar");
  const { currentEmployee } = usePOSSession();
  const { activeStore: storeActive } = useStore();
  const activeStoreId = storeActive?.id;

  const { theme, setTheme } = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const currentLocale = useCurrentLocale(i18nConfig) ?? "es";
  const { environment, setEnvironment } =
    useActiveStoreEnvironment(activeStoreId);
  const storeAccess = useStoreAccess();

  const [reportBugOpen, setReportBugOpen] = useState(false);
  const [myReportsOpen, setMyReportsOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);

  const resolvedTheme = theme === "dark" ? "dark" : "light";
  const roleAccess = getRoleRouteAccess(
    currentEmployee?.role ?? storeActive?.employee_role ?? null,
  );
  const canOpenGeneralSettings = roleAccess.topLevel.includes("/general-settings");

  const localeOptions = i18nConfig.locales.map((locale) => ({
    value: locale,
    country:
      LOCALE_TO_COUNTRY[locale] ??
      locale.split("-").at(-1)?.toLowerCase() ??
      "us",
    label: LOCALE_NAMES[locale] ?? locale,
  }));

  const handleLocaleChange = (nextLocale: string) => {
    const date = new Date();
    date.setTime(date.getTime() + 30 * 24 * 60 * 60 * 1000);
    document.cookie = `NEXT_LOCALE=${nextLocale};expires=${date.toUTCString()};path=/`;
    const localePattern = new RegExp(
      `^/(${i18nConfig.locales.join("|")})(?=/|$)`,
    );
    const nextPath = localePattern.test(pathname)
      ? pathname.replace(localePattern, `/${nextLocale}`)
      : `/${nextLocale}${pathname.startsWith("/") ? pathname : `/${pathname}`}`;
    void syncMposCoreBridgePreferences({
      locale: nextLocale,
      theme: resolvedTheme,
    }).catch(() => {});
    router.replace(nextPath);
  };

  const handleThemeChange = (next: string) => {
    setTheme(next);
    void syncMposCoreBridgePreferences({
      locale: currentLocale,
      theme: next as "light" | "dark",
    }).catch(() => {});
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      const supabase = createClient();

      await clearClientPOSData();
      await Promise.allSettled([
        clearPosEmployeeSessionAction(),
        clearActiveStoreSessionAction(),
      ]);

      await supabase.auth.signOut();

      toast.success(
        t("context.logoutSuccess", {
          defaultValue: "Sesión cerrada correctamente",
        }),
      );
      setIsLogoutDialogOpen(false);
      router.replace(`/${currentLocale}`);
      router.refresh();
    } catch {
      toast.error(
        t("context.logoutError", {
          defaultValue: "No se pudo cerrar la sesión",
        }),
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  if (!config) return null;

  if (config.type === "switch" && !activeStore) {
    return (
      <div className="h-14 w-full px-4 flex items-center gap-3">
        <Skeleton className="size-8 rounded-md shrink-0" />
        <div className="flex-1 space-y-2 overflow-hidden">
          <Skeleton className="h-3 w-3/4 rounded" />
          <Skeleton className="h-2 w-1/2 rounded" />
        </div>
        <Skeleton className="size-4 shrink-0 rounded" />
      </div>
    );
  }

  if (config.type === "basic") {
    return (
      <div className="h-14 flex flex-col justify-center leading-tight px-1 text-center">
        <span className="text-sm font-medium truncate">{config.title}</span>
        {config.subtitle && (
          <span className="text-xs text-muted-foreground truncate">
            {config.subtitle}
          </span>
        )}
      </div>
    );
  }

  if (config.type === "switch") {
    return (
      <>
        <ReportBugDialog open={reportBugOpen} onOpenChange={setReportBugOpen} />
        <MyReportsDialog open={myReportsOpen} onOpenChange={setMyReportsOpen} />
        <AlertDialog
          open={isLogoutDialogOpen}
          onOpenChange={(value) => !isLoggingOut && setIsLogoutDialogOpen(value)}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t("context.signOutConfirmTitle")}</AlertDialogTitle>
              <AlertDialogDescription>
                {t("context.signOutConfirmDescription")}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isLoggingOut}>
                {t("environment.cancel", { defaultValue: "Cancelar" })}
              </AlertDialogCancel>
              <AlertDialogAction
                disabled={isLoggingOut}
                onClick={(event) => {
                  event.preventDefault();
                  void handleLogout();
                }}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {isLoggingOut ? t("context.signingOut") : t("context.signOut")}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <div className="flex items-center justify-between w-full">
          {/* Store logo + info */}
          <div className="flex gap-2 items-center min-w-0">
            <div className="w-9 shrink-0 rounded-md overflow-hidden">
              <AspectRatio ratio={1}>
                {storeActive?.logo_url ? (
                  <Image
                    alt={storeActive.name || ""}
                    src={storeActive.logo_url}
                    fill
                    priority
                    quality={100}
                    unoptimized={shouldBypassNextImageOptimization(
                      storeActive.logo_url,
                    )}
                    className="object-cover"
                  />
                ) : (
                  <div
                    className={cn(
                      "size-24 rounded-md",
                      bgGradient[storeActive?.name?.[0]?.toLowerCase() ?? ""] ??
                        bgGradient.default,
                    )}
                  />
                )}
              </AspectRatio>
            </div>
            <div className="min-w-0">
              <Text className="truncate text-sm font-medium leading-none">
                {storeActive?.name || "—"}
              </Text>
              <Text variant="caption" className="truncate">
                {currentEmployee?.full_name || "—"}
              </Text>
            </div>
          </div>

          {/* Dots menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="shrink-0">
                <IconDotsVertical className="size-4!" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56">
              {/* Preferences */}
              <DropdownMenuGroup>
                <DropdownMenuLabel>
                  {t("context.preferences", { defaultValue: "Preferencias" })}
                </DropdownMenuLabel>
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    <IconPalette className="size-4" />
                    {t("context.appearance", { defaultValue: "Apariencia" })}
                  </DropdownMenuSubTrigger>
                  <DropdownMenuPortal>
                    <DropdownMenuSubContent>
                      <DropdownMenuRadioGroup
                        value={resolvedTheme}
                        onValueChange={handleThemeChange}
                      >
                        <DropdownMenuRadioItem value="light">
                          <IconSun className="size-4" />
                          {t("theme.light" as any, { defaultValue: "Claro" })}
                        </DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="dark">
                          <IconMoon className="size-4" />
                          {t("theme.dark" as any, { defaultValue: "Oscuro" })}
                        </DropdownMenuRadioItem>
                      </DropdownMenuRadioGroup>
                    </DropdownMenuSubContent>
                  </DropdownMenuPortal>
                </DropdownMenuSub>
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    <IconLanguage className="size-4" />
                    {t("context.language", { defaultValue: "Idioma" })}
                  </DropdownMenuSubTrigger>
                  <DropdownMenuPortal>
                    <DropdownMenuSubContent>
                      {localeOptions.map((opt) => (
                        <DropdownMenuItem
                          key={opt.value}
                          onSelect={() => handleLocaleChange(opt.value)}
                          className="gap-2"
                        >
                          <span
                            className={cn(
                              "fi rounded-xs shrink-0",
                              `fi-${opt.country}`,
                            )}
                            aria-hidden="true"
                          />
                          <span className="flex-1">{opt.label}</span>
                          {opt.value === currentLocale && (
                            <IconCheck className="size-3.5 text-primary" />
                          )}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuSubContent>
                  </DropdownMenuPortal>
                </DropdownMenuSub>
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    <IconSwitchHorizontal className="size-4" />
                    {t("environment.openSwitcher")}
                  </DropdownMenuSubTrigger>
                  <DropdownMenuPortal>
                    <DropdownMenuSubContent>
                      <DropdownMenuLabel>
                        {t("environment.label")}
                      </DropdownMenuLabel>
                      <DropdownMenuRadioGroup
                        value={environment}
                        onValueChange={(v) => {
                          if (
                            v === "production" &&
                            !storeAccess.canSwitchToProduction
                          ) {
                            return;
                          }
                          setEnvironment(v as "sandbox" | "production");
                        }}
                      >
                        <DropdownMenuRadioItem
                          value="production"
                          disabled={!storeAccess.canSwitchToProduction}
                        >
                          <IconBuildingStore className="size-4" />
                          {t("environment.production")}
                        </DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="sandbox">
                          <IconFlask className="size-4" />
                          {t("environment.sandbox")}
                        </DropdownMenuRadioItem>
                      </DropdownMenuRadioGroup>
                    </DropdownMenuSubContent>
                  </DropdownMenuPortal>
                </DropdownMenuSub>
                {canOpenGeneralSettings ? (
                  <DropdownMenuItem
                    onSelect={() =>
                      router.push(`/${currentLocale}/general-settings`)
                    }
                  >
                    <IconSettings className="size-4" />
                    {t("menu.generalSettings", {
                      defaultValue: "General Settings",
                    })}
                  </DropdownMenuItem>
                ) : null}
              </DropdownMenuGroup>

              <DropdownMenuSeparator />

              {/* Support */}
              <DropdownMenuGroup>
                <DropdownMenuLabel>
                  {t("context.support", { defaultValue: "Soporte" })}
                </DropdownMenuLabel>
                <DropdownMenuItem onSelect={() => setReportBugOpen(true)}>
                  <IconBug className="size-4" />
                  {t("command.routes.reportBug")}
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setMyReportsOpen(true)}>
                  <IconClipboardList className="size-4" />
                  {t("myReports.title")}
                </DropdownMenuItem>
              </DropdownMenuGroup>

              <DropdownMenuSeparator />

              <DropdownMenuGroup>
                <DropdownMenuLabel>
                  {t("context.session", { defaultValue: "Sesión" })}
                </DropdownMenuLabel>
                <DropdownMenuItem
                  disabled={isLoggingOut}
                  onSelect={() => {
                    setIsLogoutDialogOpen(true);
                  }}
                >
                  <IconLogout className="size-4" />
                  {t("context.signOut")}
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </>
    );
  }

  return null;
}
