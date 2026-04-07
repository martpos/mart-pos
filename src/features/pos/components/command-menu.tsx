"use client";

import * as React from "react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { Search } from "lucide-react";
import { useParams, usePathname, useRouter } from "next/navigation";
import { getRoleRouteAccess, usePOSDeviceMode } from "@features/pos";
import { useStore } from "@features/stores";
import { supportsElectronicInvoicingByCountry } from "@/lib/fiscal/country-availability";
import {
  IconBug,
  IconBuildingStore,
  IconBuildingWarehouse,
  IconCashRegister,
  IconChartLine,
  IconCreditCard,
  IconFileInvoice,
  IconLayoutDashboard,
  IconPackage,
  IconPrinter,
  IconReceipt,
  IconRobot,
  IconSettings,
  IconShoppingCart,
  IconUsers,
  type Icon,
} from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import { ReportBugDialog } from "./report-bug-dialog";

type CommandRoute = {
  titleKey: string;
  href?: string;
  action?: "reportBug";
  groupKey: string;
  icon: Icon;
};

const COMMAND_ROUTES: CommandRoute[] = [
  {
    titleKey: "command.routes.sell",
    href: "/sell",
    groupKey: "command.groups.operations",
    icon: IconShoppingCart,
  },
  {
    titleKey: "command.routes.storeDashboard",
    href: "/store/dashboard",
    groupKey: "command.groups.store",
    icon: IconLayoutDashboard,
  },
  {
    titleKey: "command.routes.storeProducts",
    href: "/store/products",
    groupKey: "command.groups.store",
    icon: IconPackage,
  },
  {
    titleKey: "command.routes.stockMovements",
    href: "/store/stock-movements",
    groupKey: "command.groups.store",
    icon: IconBuildingWarehouse,
  },
  {
    titleKey: "command.routes.salesHistory",
    href: "/store/sales-history",
    groupKey: "command.groups.store",
    icon: IconChartLine,
  },
  {
    titleKey: "command.routes.cashRegisters",
    href: "/store/cash-registers",
    groupKey: "command.groups.store",
    icon: IconCashRegister,
  },
  {
    titleKey: "command.routes.employees",
    href: "/store/employees",
    groupKey: "command.groups.store",
    icon: IconUsers,
  },
  {
    titleKey: "command.routes.storeSettings",
    href: "/store/settings",
    groupKey: "command.groups.store",
    icon: IconSettings,
  },
  {
    titleKey: "command.routes.electronicInvoicing",
    href: "/store/electronic-invoicing",
    groupKey: "command.groups.store",
    icon: IconReceipt,
  },
  {
    titleKey: "command.routes.subscriptionsUsage",
    href: "/subscriptions/usage",
    groupKey: "command.groups.business",
    icon: IconCreditCard,
  },
  {
    titleKey: "command.routes.subscriptionsInvoices",
    href: "/subscriptions/invoices",
    groupKey: "command.groups.business",
    icon: IconFileInvoice,
  },
  {
    titleKey: "command.routes.subscriptionsPlans",
    href: "/subscriptions/plans",
    groupKey: "command.groups.business",
    icon: IconPackage,
  },
  {
    titleKey: "command.routes.generalSettings",
    href: "/general-settings",
    groupKey: "command.groups.system",
    icon: IconSettings,
  },
  {
    titleKey: "command.routes.usersSettings",
    href: "/settings/users",
    groupKey: "command.groups.system",
    icon: IconUsers,
  },
  {
    titleKey: "command.routes.taxesSettings",
    href: "/settings/taxes",
    groupKey: "command.groups.system",
    icon: IconReceipt,
  },
  {
    titleKey: "command.routes.printersSettings",
    href: "/settings/printers",
    groupKey: "command.groups.system",
    icon: IconPrinter,
  },
  {
    titleKey: "command.routes.ai",
    href: "/ai",
    groupKey: "command.groups.business",
    icon: IconRobot,
  },
  {
    titleKey: "command.routes.reportBug",
    action: "reportBug",
    groupKey: "command.groups.support",
    icon: IconBug,
  },
];

export function CommandMenu({ role }: { role?: string | null }) {
  const { t } = useTranslation("app-sidebar");
  const [open, setOpen] = React.useState(false);
  const [reportBugOpen, setReportBugOpen] = React.useState(false);
  const [isMac, setIsMac] = React.useState(false);
  const [hasMounted, setHasMounted] = React.useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { lang }: { lang: string } = useParams();
  const { config: deviceConfig } = usePOSDeviceMode();
  const activeStoreCountry = useStore((state) => state.activeStore?.country);
  const canUseElectronicInvoicing = supportsElectronicInvoicingByCountry(
    activeStoreCountry,
  );
  const isAdminDeviceMode =
    hasMounted && deviceConfig.preferredEntryMode === "admin";

  React.useEffect(() => {
    setIsMac(navigator.platform.toLowerCase().includes("mac"));
  }, []);
  React.useEffect(() => {
    setHasMounted(true);
  }, []);

  const toggle = React.useCallback(() => {
    setOpen((prev) => !prev);
  }, []);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "f") {
        e.preventDefault();
        toggle();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [toggle]);

  const allowedRoutes = React.useMemo(() => {
    const roleAccess = getRoleRouteAccess(role);
    const topLevelExact = new Set(roleAccess.topLevel);
    const storePrefixes = new Set(roleAccess.storePaths);
    const secondaryExact = new Set(roleAccess.secondaryUrls);

    return COMMAND_ROUTES.filter((route) => {
      if (route.action) return true;
      const href = route.href ?? "";
      if (isAdminDeviceMode && href === "/sell") return false;
      if (href !== "/store/electronic-invoicing") {
        return (
          topLevelExact.has(href) ||
          secondaryExact.has(href) ||
          Array.from(storePrefixes).some(
            (prefix) => href === prefix || href.startsWith(`${prefix}/`),
          )
        );
      }
      return (
        canUseElectronicInvoicing &&
        (topLevelExact.has(href) ||
          secondaryExact.has(href) ||
          Array.from(storePrefixes).some(
            (prefix) => href === prefix || href.startsWith(`${prefix}/`),
          ))
      );
    });
  }, [canUseElectronicInvoicing, isAdminDeviceMode, role]);

  const groupedRoutes = React.useMemo(() => {
    return allowedRoutes.reduce<Record<string, CommandRoute[]>>(
      (acc, route) => {
        if (!acc[route.groupKey]) acc[route.groupKey] = [];
        acc[route.groupKey].push(route);
        return acc;
      },
      {},
    );
  }, [allowedRoutes]);

  return (
    <>
      <Button
        variant="secondary"
        className="w-full h-10 px-3 border justify-between"
        onClick={() => setOpen(true)}
        aria-label={t("command.openAriaLabel")}
        size="lg"
      >
        <div className="flex items-center gap-2">
          <Search className="h-4 w-4 opacity-70" />
          <span className="text-muted-foreground">{t("command.search")}</span>
        </div>

        <div className="hidden md:flex text-muted-foreground items-center">
          {isMac ? (
            <KbdGroup>
              <Kbd>⌘</Kbd>
              <span>+</span>
              <Kbd>F</Kbd>
            </KbdGroup>
          ) : (
            <KbdGroup>
              <Kbd>Ctrl</Kbd>
              <span className="mx-1">+</span>
              <Kbd>F</Kbd>
            </KbdGroup>
          )}
        </div>
      </Button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder={t("command.inputPlaceholder")} />
        <CommandList>
          <CommandEmpty>{t("command.empty")}</CommandEmpty>
          {Object.entries(groupedRoutes).map(([groupName, routes]) => (
            <CommandGroup key={groupName} heading={t(groupName)}>
              {routes.map((route) => {
                const isActive = route.href ? pathname === `/${lang}${route.href}` : false;
                return (
                  <CommandItem
                    key={route.href ?? route.action}
                    onSelect={() => {
                      setOpen(false);
                      if (route.action === "reportBug") {
                        setReportBugOpen(true);
                      } else if (route.href) {
                        router.push(`/${lang}${route.href}`);
                      }
                    }}
                    className={isActive ? "bg-accent" : undefined}
                  >
                    <route.icon className="size-4" />
                    <span>{t(route.titleKey)}</span>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          ))}
        </CommandList>
      </CommandDialog>

      <ReportBugDialog open={reportBugOpen} onOpenChange={setReportBugOpen} />
    </>
  );
}
