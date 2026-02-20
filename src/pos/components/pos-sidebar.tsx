"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
} from "@/components/ui/sidebar";
import { getRolePanelRoute, getRoleRouteAccess } from "@/lib/pos-role-access";
import { cn } from "@/lib/utils";
import type { POSSessionEmployee } from "@/pos/hooks/use-pos-session";
import { usePOSSession } from "@/pos/hooks/use-pos-session";
import type { StoreData } from "@/pos/hooks/use-stores";
import {
  IconBrain,
  IconBug,
  IconBuildingStore,
  IconBuildingWarehouse,
  IconCashRegister,
  IconChartLine,
  IconChevronLeft,
  IconChevronRight,
  IconCreditCard,
  IconDialpad,
  IconInvoice,
  IconLayoutDashboard,
  IconPackage,
  IconPlus,
  IconPrinter,
  IconReceipt,
  IconSettings,
  IconShoppingCart,
  IconTruck,
  IconUsers,
  IconUserSquare,
} from "@tabler/icons-react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import type { ComponentType } from "react";
import * as React from "react";
import { CommandMenu } from "./command-menu";
import { SidebarContextHeader } from "./sidebar-context-header";

export type NavIcon = ComponentType<any>;

export interface NavBaseItem {
  title: string;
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
  label: string;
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
    title: "Sell",
    icon: IconShoppingCart,
    url: "/sell",
  },

  {
    title: "Stores",
    icon: IconBuildingStore,
    url: "/store",
    contextHeader: {
      type: "switch",
      label: "Stores",
      activeId: "store_1",

      items: [
        {
          id: "store_a",
          name: "Mi Negocio",
          plan: "Jefferson Lopez",
          logo: IconBuildingStore,
        },
      ],
      actions: [
        {
          label: "Create store",
          icon: IconPlus,
          action: "add",
        },
      ],
    },

    groups: [
      {
        label: "Inventory & Sales",
        items: [
          {
            title: "Dashboard",
            url: "/store/dashboard",
            icon: IconLayoutDashboard,
            is_comming: false,
            is_active: true,
          },

          {
            title: "Products",
            url: "/store/products",
            icon: IconPackage,
            is_comming: false,
            is_active: true,
          },
          {
            title: "Stock Movements",
            url: "/store/stock-movements",
            is_comming: false,
            icon: IconBuildingWarehouse,
            is_active: true,
          },
          {
            title: "Sales History",
            url: "/store/sales-history",
            icon: IconChartLine,
            is_comming: false,
            is_active: true,
          },
          {
            title: "Cash Registers",
            url: "/store/cash-registers",
            icon: IconCashRegister,
            is_comming: false,
            is_active: true,
          },
          {
            title: "Electronic Invoicing",
            url: "/store/electronic-invoicing",
            icon: IconReceipt,
            is_comming: true,
            is_active: true,
          },
        ],
      },
      {
        label: "People",
        items: [
          {
            title: "Employees",
            url: "/store/employees",
            icon: IconUserSquare,
            is_comming: false,
            is_active: true,
          },
          {
            title: "Clients ",
            url: "/store/clients",
            icon: IconUsers,
            is_comming: true,
            is_active: false,
          },
          {
            title: "Suppliers",
            url: "/store/suppliers",
            icon: IconTruck,
            is_comming: true,
            is_active: false,
          },
        ],
      },
      {
        label: "Configuration",
        items: [
          {
            title: "Settings",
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
    title: "Subscriptions",
    icon: IconCreditCard,
    url: "/subscriptions/usage",
    contextHeader: {
      type: "basic",
      title: "Subscriptions",
      subtitle: "Manage your subscription plan",
    },
    groups: [
      {
        label: "Plan Usage",
        items: [
          {
            title: "Usage",
            url: "/subscriptions/usage",
            is_comming: false,
            icon: IconChartLine,
          },
        ],
      },
      {
        label: "Invoices",

        items: [
          {
            title: "Invoices",
            url: "/subscriptions/invoices",
            is_comming: false,
            icon: IconInvoice,
          },
        ],
      },
      {
        label: "Plans",

        items: [
          {
            title: "Plans",
            url: "/subscriptions/plans",
            is_comming: false,
            icon: IconPackage,
          },
        ],
      },
    ],
  },
  {
    title: "Mart POS AI",
    icon: IconBrain,
    url: "/ai",
    contextHeader: {
      type: "basic",
      title: "Mart POS AI",
      subtitle: "AI-powered assistant",
    },
  },

  {
    title: "General Settings",
    icon: IconSettings,
    url: "/general-settings",
    contextHeader: {
      type: "basic",
      title: "General Settings",
      subtitle: "Manage application settings",
    },
    groups: [
      {
        label: "Access",
        items: [
          {
            title: "Users",
            url: "/settings/users",
            is_comming: false,
            icon: IconUsers,
          },
        ],
      },
      {
        label: "Configuration",
        items: [
          {
            title: "Taxes",
            url: "/settings/taxes",
            is_comming: false,
            icon: IconReceipt,
          },
          {
            title: "Printers",
            url: "/settings/printers",
            is_comming: false,
            icon: IconPrinter,
          },
        ],
      },
    ],
  },
];

export const navSecondary: NavMain = [
  {
    title: "Report Bug",
    icon: IconBug,
    url: "/support/report-bug",
    contextHeader: {
      type: "basic",
      title: "Report a Bug",
      subtitle: "Help us improve MartPOS",
    },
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
  const {
    clearEmployee,
    currentEmployee: sessionEmployee,
    requiresPinLock,
  } = usePOSSession();
  const pathname = usePathname();
  const router = useRouter();
  const { lang }: { lang: string } = useParams();
  const employeeRole = resolveLeastPrivilegeRole(
    sessionEmployee?.role,
    currentEmployee?.role,
  );
  const isOwner = employeeRole === "owner";
  const panelRoute = getRolePanelRoute(employeeRole || "owner");
  const filteredNavMain = React.useMemo(() => {
    if (!employeeRole) return navMain;
    if (isOwner) return navMain;
    const roleAccess = getRoleRouteAccess(employeeRole);
    const allowedTopLevel = new Set(roleAccess.topLevel);
    const allowedStoreUrls = new Set(roleAccess.storePaths);

    return navMain
      .map((item) => {
        if (!item.url || !allowedTopLevel.has(item.url)) return null;
        if (item.url !== "/store") return item;

        const nextGroups = item.groups
          ?.map((group) => {
            if (
              group.label === "Inventory & Sales" ||
              group.label === "People"
            ) {
              return {
                ...group,
                items: group.items.filter((sub) =>
                  allowedStoreUrls.has(sub.url),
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
  }, [isOwner, employeeRole]);

  const filteredNavSecondary = React.useMemo(() => {
    if (!employeeRole) return navSecondary;
    if (isOwner) return navSecondary;
    const roleAccess = getRoleRouteAccess(employeeRole);
    const allowedSecondary = new Set(roleAccess.secondaryUrls);

    return navSecondary.filter((item) =>
      item.url ? allowedSecondary.has(item.url) : false,
    );
  }, [isOwner, employeeRole]);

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

  React.useLayoutEffect(() => {
    const parent = findParentByPath(pathname);
    if (!parent) return;
    setDetailItem(parent);
  }, [findParentByPath, pathname]);

  return (
    <Sidebar collapsible="icon" className="z-50 gap-0" {...props}>
      <SidebarHeader className="gap-2 space-y-0 mb-0 pb-0!">
        <div className="flex items-center gap-2 py-1">
          <Image
            src={"/logo-light.svg"}
            alt="Mart POS"
            width={30}
            height={30}
            className="invert dark:invert-0 shrink-0"
          />
          <Image
            src={"/mart-pos-logotipo-light.svg"}
            alt="Mart POS"
            width={40}
            height={10}
            className="invert dark:invert-0 h-auto w-28"
          />
        </div>
        <CommandMenu role={employeeRole || null} />
      </SidebarHeader>

      <SidebarContent className="gap-0 pt-0!">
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
                    const itemUrl =
                      item.url === "/store" ? panelRoute : (item.url ?? "#");
                    const isTopActive = item.url
                      ? pathname.startsWith(`/${lang}${item.url}`)
                      : false;
                    const hasGroups = Boolean(item.groups?.length);

                    if (!hasGroups) {
                      return (
                        <SidebarMenuItem key={item.url ?? item.title}>
                          <SidebarMenuButton
                            tooltip={item.title}
                            size="lg"
                            asChild
                            isActive={isTopActive}
                            className={cn(
                              "cursor-pointer",
                              !isTopActive && "text-muted-foreground",
                            )}
                          >
                            <Link href={`/${lang}${itemUrl}`}>
                              <item.icon
                                className={cn(
                                  !isTopActive && "text-muted-foreground",
                                )}
                              />
                              <span>{item.title}</span>
                            </Link>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      );
                    }

                    return (
                      <SidebarMenuItem key={item.url ?? item.title}>
                        <SidebarMenuButton
                          tooltip={item.title}
                          size="lg"
                          isActive={isTopActive}
                          className={cn(
                            "cursor-pointer",
                            !isTopActive && "text-muted-foreground",
                          )}
                          onClick={() => {
                            setDetailItem(item);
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
                          <span>{item.title}</span>
                          <IconChevronRight className="ml-auto size-4" />
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroup>

              {filteredNavSecondary.length > 0 && (
                <SidebarGroup>
                  <SidebarGroupLabel>Soporte</SidebarGroupLabel>
                  <SidebarMenu>
                    {filteredNavSecondary.map((item) => (
                      <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton
                          tooltip={item.title}
                          size="lg"
                          asChild
                          className="text-muted-foreground"
                        >
                          <Link href={`/${lang}${item.url}`}>
                            <item.icon className="text-muted-foreground" />
                            <span>{item.title}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroup>
              )}
            </motion.div>
          ) : (
            <motion.div
              key={`detail-${detailItem.url || detailItem.title}`}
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
                    <div className="w-full">{detailItem.title}</div>
                  </Button>
                </SidebarGroupContent>

                <SidebarMenu>
                  {(detailItem.groups || []).map((group, index) => (
                    <React.Fragment key={group.label}>
                      {index > 0 && (
                        <SidebarMenuItem className="py-0!">
                          <SidebarGroupLabel className="px-2 pt-2 h-fit text-[10px] uppercase text-muted-foreground">
                            {group.label}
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
                              <Link href={`/${lang}${sub.url}`}>
                                <sub.icon
                                  className={cn(
                                    "size-4",
                                    !isSubActive && "text-muted-foreground",
                                  )}
                                />
                                <span className="w-full font-normal">
                                  {sub.title}
                                </span>
                                {sub.is_comming && (
                                  <Badge variant="secondary">Coming</Badge>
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
      </SidebarContent>

      <SidebarFooter className="flex flex-col gap-2 px-2">
        {requiresPinLock && (
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                size="lg"
                tooltip="Cambiar empleado"
                onClick={clearEmployee}
              >
                <IconDialpad className="size-4" />
                <span>Cambiar empleado</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        )}
        <SidebarContextHeader
          config={{
            type: "switch",
          }}
          activeStore={activeStore}
          currentEmployee={currentEmployee}
        />
      </SidebarFooter>
    </Sidebar>
  );
}
