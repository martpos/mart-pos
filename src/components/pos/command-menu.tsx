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
import { getRoleRouteAccess } from "@/lib/pos/pos-role-access";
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

type CommandRoute = {
  title: string;
  href: string;
  group: string;
  icon: Icon;
};

const COMMAND_ROUTES: CommandRoute[] = [
  { title: "Sell", href: "/sell", group: "Operations", icon: IconShoppingCart },
  {
    title: "Store Dashboard",
    href: "/store/dashboard",
    group: "Store",
    icon: IconLayoutDashboard,
  },
  {
    title: "Store Products",
    href: "/store/products",
    group: "Store",
    icon: IconPackage,
  },
  {
    title: "Stock Movements",
    href: "/store/stock-movements",
    group: "Store",
    icon: IconBuildingWarehouse,
  },
  {
    title: "Sales History",
    href: "/store/sales-history",
    group: "Store",
    icon: IconChartLine,
  },
  {
    title: "Cash Registers",
    href: "/store/cash-registers",
    group: "Store",
    icon: IconCashRegister,
  },
  {
    title: "Employees",
    href: "/store/employees",
    group: "Store",
    icon: IconUsers,
  },
  {
    title: "Store Settings",
    href: "/store/settings",
    group: "Store",
    icon: IconSettings,
  },
  {
    title: "Electronic Invoicing",
    href: "/store/electronic-invoicing",
    group: "Store",
    icon: IconReceipt,
  },
  {
    title: "Subscriptions Usage",
    href: "/subscriptions/usage",
    group: "Business",
    icon: IconCreditCard,
  },
  {
    title: "Subscriptions Invoices",
    href: "/subscriptions/invoices",
    group: "Business",
    icon: IconFileInvoice,
  },
  {
    title: "Subscriptions Plans",
    href: "/subscriptions/plans",
    group: "Business",
    icon: IconPackage,
  },
  {
    title: "General Settings",
    href: "/general-settings",
    group: "System",
    icon: IconSettings,
  },
  {
    title: "Users Settings",
    href: "/settings/users",
    group: "System",
    icon: IconUsers,
  },
  {
    title: "Taxes Settings",
    href: "/settings/taxes",
    group: "System",
    icon: IconReceipt,
  },
  {
    title: "Printers Settings",
    href: "/settings/printers",
    group: "System",
    icon: IconPrinter,
  },
  { title: "Mart POS AI", href: "/ai", group: "Business", icon: IconRobot },
  {
    title: "Report Bug",
    href: "/support/report-bug",
    group: "Support",
    icon: IconBug,
  },
];

export function CommandMenu({ role }: { role?: string | null }) {
  const [open, setOpen] = React.useState(false);
  const [isMac, setIsMac] = React.useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { lang }: { lang: string } = useParams();

  React.useEffect(() => {
    setIsMac(navigator.platform.toLowerCase().includes("mac"));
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

    return COMMAND_ROUTES.filter(
      (route) =>
        topLevelExact.has(route.href) ||
        secondaryExact.has(route.href) ||
        Array.from(storePrefixes).some(
          (prefix) =>
            route.href === prefix || route.href.startsWith(`${prefix}/`),
        ),
    );
  }, [role]);

  const groupedRoutes = React.useMemo(() => {
    return allowedRoutes.reduce<Record<string, CommandRoute[]>>(
      (acc, route) => {
        if (!acc[route.group]) acc[route.group] = [];
        acc[route.group].push(route);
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
        aria-label="Open command menu"
        size="lg"
      >
        <div className="flex items-center gap-2">
          <Search className="h-4 w-4 opacity-70" />
          <span className="text-muted-foreground">Search</span>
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
        <CommandInput placeholder="Search routes, pages, or commands…" />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          {Object.entries(groupedRoutes).map(([groupName, routes]) => (
            <CommandGroup key={groupName} heading={groupName}>
              {routes.map((route) => {
                const isActive = pathname === `/${lang}${route.href}`;
                return (
                  <CommandItem
                    key={route.href}
                    onSelect={() => {
                      setOpen(false);
                      router.push(`/${lang}${route.href}`);
                    }}
                    className={isActive ? "bg-accent" : undefined}
                  >
                    <route.icon className="size-4" />
                    <span>{route.title}</span>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          ))}
        </CommandList>
      </CommandDialog>
    </>
  );
}
