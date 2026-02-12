"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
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
import Image from "next/image";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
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
    url: "/store/dashboard",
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

export function POSSidebar({
  action_header_type = "command",
  currentEmployee,
  activeStore,
  ...props
}: Props) {
  const { clearEmployee } = usePOSSession();
  const pathname = usePathname();
  const { lang }: { lang: string } = useParams();
  const { setOpen, open } = useSidebar();
  const isOwner = currentEmployee?.role === "owner";
  const activeStoreId = activeStore?.id;

  const filteredNavMain = React.useMemo(() => {
    if (isOwner) return navMain;
    return navMain
      .map((item) => {
        if (item.url === "/sell") return item;
        if (item.url !== "/store/dashboard") return null;

        const nextGroups = item.groups
          ?.map((group) => {
            if (group.label === "Inventory & Sales") {
              return {
                ...group,
                items: group.items.filter((sub) =>
                  ["/store/products", "/store/cash-registers"].includes(
                    sub.url,
                  ),
                ),
              };
            }
            if (group.label === "People") {
              return {
                ...group,
                items: group.items.filter((sub) =>
                  ["/store/employees"].includes(sub.url),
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
  }, [isOwner]);

  const filteredNavSecondary = React.useMemo(() => {
    if (isOwner) return navSecondary;
    return [];
  }, [isOwner]);

  const [activeItem, setActiveItem] = React.useState(() => {
    const found = filteredNavMain.find((item) => {
      const basePath = `/${lang}` + (item.url || "");
      if (pathname.startsWith(basePath)) return true;
      if (item.groups) {
        return item.groups.some((group) =>
          group.items.some((sub) => pathname.startsWith(`/${lang}` + sub.url)),
        );
      }

      return false;
    });
    return found || filteredNavMain[0];
  });

  React.useEffect(() => {
    if (activeItem.groups) {
      setOpen(true);
    } else {
      setOpen(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeItem]);

  React.useEffect(() => {
    const found = filteredNavMain.find((item) => {
      const basePath = `/${lang}` + (item.url || "");
      if (pathname.startsWith(basePath)) return true;
      if (item.groups) {
        return item.groups.some((group) =>
          group.items.some((sub) => pathname.startsWith(`/${lang}` + sub.url)),
        );
      }
      return false;
    });

    setActiveItem(found || filteredNavMain[0]);
  }, [pathname, lang, filteredNavMain, activeStoreId]);

  return (
    <Sidebar
      collapsible="icon"
      className="overflow-hidden z-50! *:data-[sidebar=sidebar]:flex-row"
      {...props}
    >
      <Sidebar
        collapsible="none"
        className={cn("w-[calc(var(--sidebar-width-icon)+1px)]! z-50!", {
          "border-r": activeItem.groups,
        })}
      >
        <SidebarHeader className="h-14 w-14! md:p-0! border-b p-0! flex! items-center justify-center">
          <div className="flex max-md:gap-1!">
            <Image
              src={"/logo-light.svg"}
              alt="Logo"
              width={33}
              height={33}
              className="invert dark:invert-0"
            />
            <Image
              src={"/mart-pos-logotipo-light.svg"}
              alt="Logo"
              width={101}
              height={101}
              className="invert md:hidden dark:invert-0"
            />
          </div>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent className="px-1.5 flex items-center md:px-0">
              <SidebarMenu>
                {filteredNavMain.map((item) => (
                  <SidebarMenuItem key={item.url ?? item.title}>
                    <SidebarMenuButton
                      tooltip={{ children: item.title, hidden: false }}
                      size="lg"
                      isActive={activeItem?.title === item.title}
                      className={cn(
                        "flex h-10! w-10! text-muted-foreground md:items-center md:justify-center max-md:px-2! gap-2 px-2 group-data-[collapsible=icon]:size-10!",
                        {
                          "text-primary bg-input!":
                            activeItem?.title === item.title,
                          "hover:bg-sidebar-accent/30!":
                            activeItem?.title !== item.title,
                        },
                      )}
                      asChild
                    >
                      <Link href={`/${lang}${item.url}`}>
                        <item.icon
                          className={cn("stroke-[1.5px]", {
                            "text-primary": activeItem?.title === item.title,
                          })}
                        />
                        <span className="md:hidden">{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="flex flex-col gap-2 px-2">
          <SidebarMenu>
            {filteredNavSecondary.map((item) => (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  tooltip={{ children: item.title, hidden: false }}
                  size="lg"
                  asChild
                  className={cn(
                    "flex h-10! w-10! text-muted-foreground md:items-center md:justify-center max-md:px-2! gap-2 group-data-[collapsible=icon]:size-10!",
                    {
                      "text-primary bg-input!":
                        activeItem?.title === item.title,
                    },
                  )}
                >
                  <Link
                    href={`/${lang}${item.url}`}
                    className="flex items-center gap-2 px-2 text-muted-foreground hover:text-primary"
                  >
                    <item.icon />
                    <span className="md:hidden">{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
          <div className="flex items-center justify-center">
            <Separator className="w-8! text-center" />
          </div>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                size="lg"
                tooltip={{ children: "Cambiar empleado", hidden: false }}
                className="flex h-10! w-10! text-muted-foreground md:items-center md:justify-center max-md:px-2! gap-2 group-data-[collapsible=icon]:size-10!"
                onClick={clearEmployee}
              >
                <IconDialpad className="size-4" />
                <span className="md:hidden">Cambiar empleado</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      {open && activeItem?.groups && (
        <Sidebar collapsible="none" className="hidden w-full md:flex">
          <SidebarHeader className="border-b h-14 p-0! flex items-center justify-center">
            <SidebarContextHeader
              config={activeItem.contextHeader}
              activeStore={activeStore}
              currentEmployee={currentEmployee}
            />
          </SidebarHeader>
          <SidebarHeader className="h-14! p-4 py-6 flex items-center justify-center">
            {action_header_type === "button" && (
              <Button className="w-full">Create Sale</Button>
            )}
            {action_header_type === "command" && <CommandMenu />}
          </SidebarHeader>

          <SidebarContent className="px-0!">
            {activeItem.groups.map((group) => (
              <SidebarGroup className="px-0!" key={group.label}>
                <SidebarGroupLabel className="flex uppercase text-muted-foreground items-center px-4! gap-1">
                  {group.label}
                </SidebarGroupLabel>
                <SidebarGroupContent className="px-2">
                  <SidebarMenu>
                    {group.items.map((item) => {
                      return (
                        <SidebarMenuItem key={item.url}>
                          <SidebarMenuButton
                            isActive={activeItem?.title === item.title}
                            size="lg"
                            className={cn(
                              "flex px-2 text-muted-foreground items-center gap-2",
                              {
                                "text-primary hover:text-primary! bg-input!":
                                  pathname === `/${lang}${item.url}`,
                                "hover:bg-sidebar-accent/30!":
                                  pathname !== `/${lang}${item.url}`,
                              },
                            )}
                            asChild
                          >
                            <Link href={`/${lang}${item.url}`}>
                              <item.icon className="size-5! stroke-[1.5px]" />
                              {item.title}
                              {item.is_comming && (
                                <Badge variant="secondary">Coming</Badge>
                              )}
                            </Link>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      );
                    })}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            ))}
          </SidebarContent>
        </Sidebar>
      )}
    </Sidebar>
  );
}
