"use client";

import { Text } from "@/components/common/typography";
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { supportsElectronicInvoicingByCountry } from "@features/fiscal";
import { cn } from "@/lib/utils";
import {
  useCashRegisterStore,
  usePOSCashSession,
} from "@features/cash-registers";
import type { POSSessionEmployee } from "@features/pos";
import {
  getRolePanelRoute,
  getRoleRouteAccess,
  usePOSDeviceMode,
  usePOSSession,
} from "@features/pos";
import type { StoreData } from "@features/stores";
import {
  useActiveStoreEnvironment,
  useStore,
  useStoreAccess,
} from "@features/stores";
import {
  IconBrain,
  IconBuildingStore,
  IconBuildingWarehouse,
  IconCashRegister,
  IconChartLine,
  IconChevronLeft,
  IconChevronRight,
  IconCircleCheck,
  IconCreditCard,
  IconDialpad,
  IconEdit,
  IconFileInvoice,
  IconHistory,
  IconInvoice,
  IconLayoutDashboard,
  IconMessageReport,
  IconPackage,
  IconPrinter,
  IconReportMoney,
  IconSettings,
  IconShoppingCart,
  IconTruck,
  IconUsers,
  IconUserSquare,
  IconWorld,
} from "@tabler/icons-react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import type { ComponentType } from "react";
import * as React from "react";
import { useTranslation } from "react-i18next";
import { CommandMenu } from "./command-menu";
import { EnvironmentSwitcher } from "./environment-switcher";
import { MyReportsDialog } from "./my-reports-dialog";
import { QuickSettingsSwitcher } from "./quick-settings-switcher";
import { SidebarContextHeader } from "./sidebar-context-header";

function formatCashSessionDuration(
  diffMs: number,
  t: (key: string, options?: Record<string, unknown>) => string,
) {
  const totalSeconds = Math.max(0, Math.floor(diffMs / 1000));

  if (totalSeconds < 60) {
    return t("status.duration.seconds", { count: totalSeconds });
  }

  const totalMinutes = Math.floor(totalSeconds / 60);
  if (totalMinutes < 60) {
    return t("status.duration.minutes", { count: totalMinutes });
  }

  const totalHours = Math.floor(totalMinutes / 60);
  if (totalHours < 24) {
    return t("status.duration.hours", { count: totalHours });
  }

  const totalDays = Math.floor(totalHours / 24);
  if (totalDays < 30) {
    return t("status.duration.days", { count: totalDays });
  }

  const totalMonths = Math.floor(totalDays / 30);
  return t("status.duration.months", { count: totalMonths });
}

export type NavIcon = ComponentType<any>;

export interface NavBaseItem {
  titleKey: string;
  icon: NavIcon;
}

export type ContextHeader = ContextHeaderBasic | ContextHeaderSwitch;

export interface ContextHeaderBasic {
  type: "basic";
  title: string;
  subtitle?: string;
}

export interface ContextHeaderSwitch {
  type: "switch";
  label: string;
  activeId: string;

  items: {
    id: string;
    name: string;
    plan?: string;
    logo?: NavIcon;
  }[];

  actions?: {
    label: string;
    icon: NavIcon;
    action: "add" | "edit" | "delete";
  }[];
}

export interface NavGroup {
  id: string;
  labelKey: string;
  items: NavGroupItem[];
}

export interface NavGroupItem extends NavBaseItem {
  url: string;
  is_comming?: boolean;
  is_active?: boolean;
}

export interface NavMainItem extends NavBaseItem {
  url?: string;
  contextHeader?: ContextHeader;
  groups?: NavGroup[];
}

export type NavMain = NavMainItem[];

const navMain: NavMain = [
  {
    titleKey: "menu.sell",
    icon: IconShoppingCart,
    url: "/sell",
  },

  {
    titleKey: "menu.store",
    icon: IconBuildingStore,
    url: "/store",
    groups: [
      {
        id: "inventory-sales",
        labelKey: "groups.inventorySales",
        items: [
          {
            titleKey: "menu.dashboard",
            url: "/store/dashboard",
            icon: IconLayoutDashboard,
            is_comming: false,
            is_active: true,
          },

          {
            titleKey: "menu.products",
            url: "/store/products",
            icon: IconPackage,
            is_comming: false,
            is_active: true,
          },
          {
            titleKey: "menu.stockMovements",
            url: "/store/stock-movements",
            is_comming: false,
            icon: IconBuildingWarehouse,
            is_active: true,
          },
          {
            titleKey: "menu.salesHistory",
            url: "/store/sales-history",
            icon: IconHistory,
            is_comming: false,
            is_active: true,
          },
          {
            titleKey: "menu.cashRegisters",
            url: "/store/cash-registers",
            icon: IconCashRegister,
            is_comming: false,
            is_active: true,
          },
          {
            titleKey: "menu.cashClosings",
            url: "/store/cash-closings",
            icon: IconReportMoney,
            is_comming: false,
            is_active: true,
          },
          {
            titleKey: "menu.BusinessPage",
            url: "/store/business-page",
            icon: IconWorld,
            is_comming: false,
            is_active: true,
          },
          {
            titleKey: "menu.electronicInvoicing",
            url: "/store/electronic-invoicing",
            icon: IconFileInvoice,
            is_comming: false,
            is_active: true,
          },
        ],
      },
      {
        id: "people",
        labelKey: "groups.people",
        items: [
          {
            titleKey: "menu.employees",
            url: "/store/employees",
            icon: IconUserSquare,
            is_comming: false,
            is_active: true,
          },
          {
            titleKey: "menu.customers",
            url: "/store/customers",
            icon: IconUsers,
            is_comming: false,
            is_active: true,
          },
          {
            titleKey: "menu.suppliers",
            url: "/store/suppliers",
            icon: IconTruck,
            is_comming: true,
            is_active: false,
          },
        ],
      },
      {
        id: "configuration",
        labelKey: "groups.configuration",
        items: [
          {
            titleKey: "menu.settings",
            url: "/store/settings",
            is_comming: false,
            icon: IconSettings,
            is_active: true,
          },
        ],
      },
    ],
  },

  {
    titleKey: "menu.subscription",
    icon: IconCreditCard,
    url: "/subscriptions/usage",
    groups: [
      {
        id: "plan-usage",
        labelKey: "groups.planUsage",
        items: [
          {
            titleKey: "menu.usage",
            url: "/subscriptions/usage",
            is_comming: false,
            icon: IconChartLine,
          },
        ],
      },
      {
        id: "invoices",
        labelKey: "groups.invoices",

        items: [
          {
            titleKey: "menu.invoices",
            url: "/subscriptions/invoices",
            is_comming: false,
            icon: IconInvoice,
          },
        ],
      },
      {
        id: "plans",
        labelKey: "groups.plans",

        items: [
          {
            titleKey: "menu.plans",
            url: "/subscriptions/plans",
            is_comming: false,
            icon: IconPackage,
          },
        ],
      },
    ],
  },
  {
    titleKey: "menu.ai",
    icon: IconBrain,
    url: "/ai",
    groups: [
      {
        id: "1",
        items: [
          {
            titleKey: "New Chat",
            url: "/ai",
            icon: IconEdit,
            is_comming: false,
            is_active: true,
          },
        ],
        labelKey: "Hola",
      },
    ],
  },
  {
    titleKey: "command.routes.printersSettings",
    icon: IconPrinter,
    url: "/settings/printers",
  },

  {
    titleKey: "menu.generalSettings",
    icon: IconSettings,
    url: "/general-settings",
  },
];

interface Props extends React.ComponentProps<typeof Sidebar> {
  action_header_type?: "button" | "command";
  currentEmployee?: POSSessionEmployee | null;
  activeStore?: StoreData | null;
}

type EmployeeRole = "owner" | "admin" | "cashier" | "";

function normalizeRole(role?: string | null): EmployeeRole {
  const value = (role ?? "").toLowerCase().trim();
  if (value === "owner" || value === "admin" || value === "cashier") {
    return value;
  }
  return "";
}

function resolveLeastPrivilegeRole(
  sessionRole?: string | null,
  serverRole?: string | null,
): EmployeeRole {
  const rank: Record<EmployeeRole, number> = {
    owner: 3,
    admin: 2,
    cashier: 1,
    "": 0,
  };

  const session = normalizeRole(sessionRole);
  const server = normalizeRole(serverRole);

  if (!session) return server;
  if (!server) return session;
  return rank[session] <= rank[server] ? session : server;
}

export function POSSidebar({
  action_header_type = "command",
  currentEmployee,
  activeStore,
  ...props
}: Props) {
  const { t } = useTranslation("app-sidebar");
  const { isMobile, setOpenMobile } = useSidebar();
  const {
    clearEmployee,
    currentEmployee: sessionEmployee,
    requiresPinLock,
  } = usePOSSession();
  const { config: deviceConfig } = usePOSDeviceMode();
  const selectedRegister = useCashRegisterStore(
    (state) => state.selectedRegister,
  );
  const sessionsByKey = useCashRegisterStore((state) => state.sessionsByKey);
  const hydratedActiveStore = useStore((state) => state.activeStore);
  const pathname = usePathname();
  const router = useRouter();
  const { lang }: { lang: string } = useParams();
  const resolvedActiveStore = hydratedActiveStore ?? activeStore;
  const activeStoreId = resolvedActiveStore?.id;
  const { environment, hasHydrated } = useActiveStoreEnvironment(activeStoreId);
  const canUseElectronicInvoicing = supportsElectronicInvoicingByCountry(
    resolvedActiveStore?.country,
  );
  const { status: cashStatus } = usePOSCashSession(
    activeStoreId,
    selectedRegister?.id,
    environment,
  );
  const hasOpenCashSession = cashStatus === "open";
  const storeAccess = useStoreAccess();
  const [cashReminderOpen, setCashReminderOpen] = React.useState(false);
  const [myReportsOpen, setMyReportsOpen] = React.useState(false);
  const [hasMounted, setHasMounted] = React.useState(false);
  const [nowTs, setNowTs] = React.useState(() => Date.now());
  const [onboardingDismissed, setOnboardingDismissed] = React.useState(false);
  const [onboardingDelayElapsed, setOnboardingDelayElapsed] =
    React.useState(false);
  // Show "felicidades" only when canSwitchToProduction transitions false→true
  // in this session. prevCanSwitch starts null so the first load (reload with
  // completed state) never triggers — only a real in-session transition does.
  const [showCompleted, setShowCompleted] = React.useState(false);
  const prevCanSwitch = React.useRef<boolean | null>(null);
  React.useEffect(() => {
    if (!hasHydrated || storeAccess.loading || !storeAccess.overview) return;
    const curr = storeAccess.canSwitchToProduction;
    if (prevCanSwitch.current === null) {
      prevCanSwitch.current = curr;
      return;
    }
    if (prevCanSwitch.current === false && curr === true) {
      setShowCompleted(true);
    }
    prevCanSwitch.current = curr;
  }, [hasHydrated, storeAccess]);
  const selectedSessionEntry =
    activeStoreId && selectedRegister
      ? (sessionsByKey[
          `${activeStoreId}:${selectedRegister.id}:${environment}`
        ] ?? null)
      : null;

  React.useEffect(() => {
    setHasMounted(true);
  }, []);

  const isOnboardingDataReady =
    hasHydrated && Boolean(storeAccess.overview) && environment === "sandbox";
  const onboardingSessionKey = React.useMemo(() => {
    if (!activeStoreId) return null;
    return `pos-sidebar-onboarding:${activeStoreId}:${environment}`;
  }, [activeStoreId, environment]);

  React.useEffect(() => {
    if (!onboardingSessionKey || typeof window === "undefined") return;

    const dismissed = sessionStorage.getItem(
      `${onboardingSessionKey}:dismissed`,
    );
    const shown = sessionStorage.getItem(`${onboardingSessionKey}:shown`);

    setOnboardingDismissed(dismissed === "1");
    setOnboardingDelayElapsed(shown === "1");
  }, [onboardingSessionKey]);

  React.useEffect(() => {
    if (!isOnboardingDataReady || onboardingDismissed) {
      setOnboardingDelayElapsed(false);
      return;
    }

    if (!onboardingSessionKey || typeof window === "undefined") return;
    if (sessionStorage.getItem(`${onboardingSessionKey}:shown`) === "1") {
      setOnboardingDelayElapsed(true);
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setOnboardingDelayElapsed(true);
      sessionStorage.setItem(`${onboardingSessionKey}:shown`, "1");
    }, 5_000);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [isOnboardingDataReady, onboardingDismissed, onboardingSessionKey]);

  React.useEffect(() => {
    if (!hasOpenCashSession) return;
    const id = window.setInterval(() => setNowTs(Date.now()), 1_000);
    return () => window.clearInterval(id);
  }, [hasOpenCashSession]);

  const handleDismissOnboarding = React.useCallback(() => {
    setOnboardingDismissed(true);
    if (!onboardingSessionKey || typeof window === "undefined") return;
    sessionStorage.setItem(`${onboardingSessionKey}:dismissed`, "1");
  }, [onboardingSessionKey]);

  const openedDurationLabel = React.useMemo(() => {
    const openedAt = selectedSessionEntry?.openedAt;
    if (!openedAt) return null;
    const diffMs = Math.max(0, nowTs - new Date(openedAt).getTime());
    return formatCashSessionDuration(diffMs, t);
  }, [selectedSessionEntry?.openedAt, nowTs, t]);

  const openedSessionDiffMs = React.useMemo(() => {
    const openedAt = selectedSessionEntry?.openedAt;
    if (!openedAt) return 0;
    return Math.max(0, nowTs - new Date(openedAt).getTime());
  }, [selectedSessionEntry?.openedAt, nowTs]);

  const hasLongOpenCashSession = openedSessionDiffMs >= 86_400_000;

  const openedSessionTone = React.useMemo(() => {
    const openedAt = selectedSessionEntry?.openedAt;
    if (!openedAt) {
      return {
        card: "border-blue-500/15 bg-blue-500/8 hover:bg-blue-500/12",
        title: "text-blue-700 dark:text-blue-300",
        subtitle: "text-blue-700/90 dark:text-blue-300/90",
        meta: "text-blue-700/75 dark:text-blue-300/75",
      };
    }

    const totalDays = openedSessionDiffMs / 86_400_000;

    if (totalDays >= 2) {
      return {
        card: "border-destructive/20 bg-destructive/8 hover:bg-destructive/12",
        title: "text-destructive",
        subtitle: "text-destructive/90",
        meta: "text-destructive/75",
      };
    }

    if (totalDays >= 1) {
      return {
        card: "border-amber-500/20 bg-amber-500/8 hover:bg-amber-500/12",
        title: "text-amber-700 dark:text-amber-300",
        subtitle: "text-amber-700/90 dark:text-amber-300/90",
        meta: "text-amber-700/75 dark:text-amber-300/75",
      };
    }

    return {
      card: "border-blue-500/15 bg-blue-500/8 hover:bg-blue-500/12",
      title: "text-blue-700 dark:text-blue-300",
      subtitle: "text-blue-700/90 dark:text-blue-300/90",
      meta: "text-blue-700/75 dark:text-blue-300/75",
    };
  }, [openedSessionDiffMs, selectedSessionEntry?.openedAt]);
  const employeeRole = resolveLeastPrivilegeRole(
    sessionEmployee?.role,
    currentEmployee?.role,
  );
  const isOwner = employeeRole === "owner";
  const panelRoute = getRolePanelRoute(employeeRole || "owner");
  const isAdminDeviceMode =
    hasMounted && deviceConfig.preferredEntryMode === "admin";
  const filteredNavMain = React.useMemo(() => {
    const navMainWithCountryFilter = navMain.map((item) => {
      if (item.url !== "/store") return item;

      const nextGroups = item.groups
        ?.map((group) => ({
          ...group,
          items: group.items.filter(
            (sub) =>
              sub.url !== "/store/electronic-invoicing" ||
              canUseElectronicInvoicing,
          ),
        }))
        .filter((group) => group.items.length > 0) as NavGroup[] | undefined;

      return {
        ...item,
        groups: nextGroups,
      } as NavMainItem;
    });
    const navWithoutSell = isAdminDeviceMode
      ? navMainWithCountryFilter.filter((item) => item.url !== "/sell")
      : navMainWithCountryFilter;

    if (!employeeRole) return navWithoutSell;
    if (isOwner) return navWithoutSell;
    const roleAccess = getRoleRouteAccess(employeeRole);
    const allowedTopLevel = new Set(roleAccess.topLevel);
    const allowedStoreUrls = new Set(roleAccess.storePaths);

    return navWithoutSell
      .map((item) => {
        if (!item.url || !allowedTopLevel.has(item.url)) return null;
        if (item.url !== "/store") return item;

        const nextGroups = item.groups
          ?.map((group) => {
            if (group.id === "inventory-sales" || group.id === "people") {
              return {
                ...group,
                items: group.items.filter(
                  (sub) =>
                    allowedStoreUrls.has(sub.url) &&
                    (sub.url !== "/store/electronic-invoicing" ||
                      canUseElectronicInvoicing),
                ),
              };
            }
            return null;
          })
          .filter(Boolean) as NavGroup[] | undefined;

        return {
          ...item,
          groups: nextGroups?.filter((group) => group.items.length > 0),
        } as NavMainItem;
      })
      .filter(Boolean) as NavMain;
  }, [canUseElectronicInvoicing, employeeRole, isAdminDeviceMode, isOwner]);

  const findParentByPath = React.useCallback(
    (path: string) =>
      filteredNavMain.find((item) =>
        item.groups?.some((group) =>
          group.items.some((sub) => path.startsWith(`/${lang}${sub.url}`)),
        ),
      ) ?? null,
    [filteredNavMain, lang],
  );

  const [detailItem, setDetailItem] = React.useState<NavMainItem | null>(() =>
    findParentByPath(pathname),
  );

  const closeMobileSidebar = React.useCallback(() => {
    if (!isMobile) return;
    setOpenMobile(false);
  }, [isMobile, setOpenMobile]);

  React.useLayoutEffect(() => {
    const parent = findParentByPath(pathname);
    if (!parent) return;
    setDetailItem(parent);
  }, [findParentByPath, pathname]);

  return (
    <Sidebar collapsible="icon" className="z-50 gap-0" {...props}>
      <SidebarHeader className="gap-2 space-y-0 mb-0 pb-0!">
        <div className="flex items-center justify-between gap-2 py-1">
          <Image
            src={"/logo-light.svg"}
            alt="Mart POS"
            width={30}
            height={30}
            className="invert dark:invert-0 shrink-0"
          />
          <div className="flex items-center">
            {requiresPinLock && (
              <Button
                type="button"
                variant="ghost"
                size="icon-lg"
                className="text-muted-foreground"
                aria-label={t("header.changeEmployee")}
                title={t("header.changeEmployee")}
                onClick={() => {
                  closeMobileSidebar();
                  clearEmployee();
                }}
              >
                <IconDialpad className="size-4" />
              </Button>
            )}
            {!isAdminDeviceMode ? (
              <Button asChild type="button" variant="ghost" size="icon-lg">
                <Link
                  href={`/${lang}/sell`}
                  aria-label={t("menu.sell")}
                  title={t("menu.sell")}
                  onClick={closeMobileSidebar}
                >
                  <IconShoppingCart className="size-4" />
                </Link>
              </Button>
            ) : null}

            <EnvironmentSwitcher />
          </div>
        </div>
        <CommandMenu role={employeeRole || null} />
      </SidebarHeader>

      <SidebarContent className="gap-0 pt-0! overflow-hidden">
        <ScrollArea className="h-full">
          <AnimatePresence mode="wait" initial={false}>
            {!detailItem ? (
              <motion.div
                key="root-nav"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
              >
                <SidebarGroup>
                  <SidebarMenu>
                    {filteredNavMain.map((item) => {
                      const itemTitle = t(item.titleKey);
                      const itemUrl =
                        item.url === "/store" ? panelRoute : (item.url ?? "#");
                      const isTopActive = item.url
                        ? pathname.startsWith(`/${lang}${item.url}`)
                        : false;
                      const hasGroups = Boolean(item.groups?.length);

                      if (!hasGroups) {
                        return (
                          <SidebarMenuItem key={item.url ?? item.titleKey}>
                            <SidebarMenuButton
                              tooltip={itemTitle}
                              size="lg"
                              asChild
                              isActive={isTopActive}
                              className={cn(
                                "cursor-pointer",
                                !isTopActive && "text-muted-foreground",
                              )}
                            >
                              <Link
                                href={`/${lang}${itemUrl}`}
                                onClick={closeMobileSidebar}
                              >
                                <item.icon
                                  className={cn(
                                    !isTopActive && "text-muted-foreground",
                                  )}
                                />
                                <span>{itemTitle}</span>
                              </Link>
                            </SidebarMenuButton>
                          </SidebarMenuItem>
                        );
                      }

                      return (
                        <SidebarMenuItem key={item.url ?? item.titleKey}>
                          <SidebarMenuButton
                            tooltip={itemTitle}
                            size="lg"
                            isActive={isTopActive}
                            className={cn(
                              "cursor-pointer",
                              !isTopActive && "text-muted-foreground",
                            )}
                            onClick={() => {
                              setDetailItem(item);
                              closeMobileSidebar();
                              const firstDetailUrl =
                                item.groups?.[0]?.items?.[0]?.url;
                              if (firstDetailUrl) {
                                router.push(`/${lang}${firstDetailUrl}`);
                              }
                            }}
                          >
                            <item.icon
                              className={cn(
                                !isTopActive && "text-muted-foreground",
                              )}
                            />
                            <span>{itemTitle}</span>
                            <IconChevronRight className="ml-auto size-4" />
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      );
                    })}
                  </SidebarMenu>
                </SidebarGroup>
              </motion.div>
            ) : (
              <motion.div
                key={`detail-${detailItem.url || detailItem.titleKey}`}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
              >
                <SidebarGroup>
                  <SidebarGroupContent className="pb-2">
                    <Button
                      variant="ghost"
                      size="lg"
                      className="w-full cursor-pointer relative justify-start gap-2 text-muted-foreground hover:text-foreground"
                      onClick={() => setDetailItem(null)}
                    >
                      <IconChevronLeft className="size-4 absolute left-2" />
                      <div className="w-full">{t(detailItem.titleKey)}</div>
                    </Button>
                  </SidebarGroupContent>

                  <SidebarMenu>
                    {(detailItem.groups || []).map((group, index) => (
                      <React.Fragment key={group.id}>
                        {index > 0 && (
                          <SidebarMenuItem className="py-0!">
                            <SidebarGroupLabel className="px-2 pt-2 h-fit text-[10px] uppercase text-muted-foreground">
                              {t(group.labelKey)}
                            </SidebarGroupLabel>
                          </SidebarMenuItem>
                        )}
                        {group.items.map((sub) => {
                          const isSubActive = pathname === `/${lang}${sub.url}`;
                          return (
                            <SidebarMenuItem key={sub.url}>
                              <SidebarMenuButton
                                asChild
                                isActive={isSubActive}
                                size="lg"
                                className={cn(
                                  !isSubActive && "text-muted-foreground",
                                )}
                              >
                                <Link
                                  href={`/${lang}${sub.url}`}
                                  onClick={closeMobileSidebar}
                                >
                                  <sub.icon
                                    className={cn(
                                      "size-4",
                                      !isSubActive && "text-muted-foreground",
                                    )}
                                  />
                                  <span className="w-full font-normal">
                                    {t(sub.titleKey)}
                                  </span>
                                  {sub.is_comming && (
                                    <Badge variant="secondary">
                                      {t("status.coming")}
                                    </Badge>
                                  )}
                                </Link>
                              </SidebarMenuButton>
                            </SidebarMenuItem>
                          );
                        })}
                      </React.Fragment>
                    ))}
                  </SidebarMenu>
                </SidebarGroup>
              </motion.div>
            )}
          </AnimatePresence>
          {(() => {
            if (
              !isOnboardingDataReady ||
              onboardingDismissed ||
              !onboardingDelayElapsed
            )
              return null;
            // Steps card: show while onboarding is in progress
            // Completed card: show only when triggered in-session (showCompleted)
            const isCompleted = showCompleted;
            const step = storeAccess.nextTeamSetupStep;
            if (!isCompleted && storeAccess.canSwitchToProduction) return null;

            const stepConfig = isCompleted
              ? {
                  icon: (
                    <IconCircleCheck className="size-4 text-emerald-500 shrink-0" />
                  ),
                  title: t("onboarding.completed.title"),
                  description: t("onboarding.completed.description"),
                  progress: null,
                  button: {
                    url: null,
                    label: t("onboarding.completed.button"),
                  },
                }
              : step === "sale"
                ? {
                    icon: (
                      <IconShoppingCart className="size-4 text-primary shrink-0" />
                    ),
                    title: t("onboarding.sale.title"),
                    description: t("onboarding.sale.description"),
                    progress: t("onboarding.sale.progress"),
                    button: {
                      url: "/sell",
                      label: t("onboarding.sale.button"),
                    },
                  }
                : {
                    icon: (
                      <IconPackage className="size-4 text-primary shrink-0" />
                    ),
                    title: t("onboarding.product.title"),
                    description: t("onboarding.product.description"),
                    progress: t("onboarding.product.progress"),
                    button: {
                      url: "/store/products",
                      label: t("onboarding.product.button"),
                    },
                  };

            return (
              <div className="px-4 pt-3 pb-2 sticky bottom-0 bg-linear-to-t from-sidebar via-sidebar/90 to-transparent">
                <Card className="bg-background">
                  <CardHeader>
                    <CardTitle>{stepConfig.title}</CardTitle>
                    <CardDescription>{stepConfig.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {stepConfig.button.url ? (
                      <Button asChild>
                        <Link href={`/${lang}${stepConfig.button.url}`}>
                          {stepConfig.button.label}
                        </Link>
                      </Button>
                    ) : (
                      <Button onClick={handleDismissOnboarding}>
                        {stepConfig.button.label}
                      </Button>
                    )}
                    {stepConfig.progress && (
                      <p className="mt-2 text-xs text-muted-foreground/60">
                        {stepConfig.progress}
                      </p>
                    )}
                  </CardContent>
                </Card>
              </div>
            );
          })()}
        </ScrollArea>
      </SidebarContent>

      <SidebarFooter className="flex flex-col gap-0 px-0">
        {hasOpenCashSession && selectedRegister && (
          <div className="px-2">
            <button
              type="button"
              onClick={() => setCashReminderOpen(true)}
              className={cn(
                "flex w-full cursor-pointer justify-between rounded-lg border px-3 py-2 text-left transition-colors",
                openedSessionTone.card,
              )}
            >
              <div>
                <Text variant={"default"} className={openedSessionTone.title}>
                  {t("status.openCash")}
                </Text>
                <Text
                  variant="caption"
                  className={cn("mt-0.5", openedSessionTone.subtitle)}
                >
                  {selectedRegister.name}
                </Text>
              </div>
              {openedDurationLabel && (
                <Text
                  variant="caption"
                  className={cn("mt-1", openedSessionTone.meta)}
                >
                  {openedDurationLabel}
                </Text>
              )}
            </button>
          </div>
        )}
        <div className="px-3 py-2 w-full">
          <SidebarContextHeader
            config={{
              type: "switch",
            }}
            activeStore={resolvedActiveStore}
            currentEmployee={currentEmployee}
            onClick={
              requiresPinLock
                ? () => {
                    closeMobileSidebar();
                    clearEmployee();
                  }
                : undefined
            }
          />
        </div>
      </SidebarFooter>
      <AlertDialog open={cashReminderOpen} onOpenChange={setCashReminderOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {hasLongOpenCashSession
                ? t("cashSessionReminder.longTitle")
                : t("cashSessionReminder.shortTitle")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {hasLongOpenCashSession
                ? t("cashSessionReminder.longDescription", {
                    register: selectedRegister?.name ?? t("status.openCash"),
                    duration: openedDurationLabel ?? "",
                  })
                : t("cashSessionReminder.shortDescription", {
                    register: selectedRegister?.name ?? t("status.openCash"),
                    duration: openedDurationLabel ?? "",
                  })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {t("cashSessionReminder.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setCashReminderOpen(false);
                closeMobileSidebar();
                router.push(`/${lang}/sell`);
              }}
            >
              {hasLongOpenCashSession
                ? t("cashSessionReminder.goClose")
                : t("cashSessionReminder.goSell")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <MyReportsDialog open={myReportsOpen} onOpenChange={setMyReportsOpen} />
    </Sidebar>
  );
}
