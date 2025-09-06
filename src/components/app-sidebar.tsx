"use client";

import {
  IconBox,
  IconBuildingStore,
  IconCashRegister,
  IconCreditCard,
  IconFileInvoice,
  IconHelp,
  IconLayoutDashboard,
  IconListDetails,
  IconReceiptDollar,
  IconReport,
  IconSettings,
  IconShoppingCart,
} from "@tabler/icons-react";
import * as React from "react";

import { NavDocuments } from "@/components/nav-documents";
import { NavMain } from "@/components/nav-main";
import { NavSecondary } from "@/components/nav-secondary";
import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import i18nConfig from "@/i18n-config";
import { useCurrentLocale } from "next-i18n-router/client";
import Image from "next/image";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const lang = useCurrentLocale(i18nConfig);

  const data = {
    user: {
      name: "Jefferson Lopez",
      email: "m@example.com",
      avatar: "/avatars/shadcn.jpg",
    },
    navMain: [
      {
        title: "Sistema POS",
        url: `/${lang}/pos`,
        icon: IconShoppingCart,
      },
      {
        title: "Dashboard",
        url: `/${lang}/dashboard`,
        icon: IconLayoutDashboard,
      },
      {
        title: "Inventarios",
        url: `/${lang}/inventories`,
        icon: IconBox,
      },
      {
        title: "Cajas Registradoras",
        url: `/${lang}/cash-registers`,
        icon: IconCashRegister,
      },
      {
        title: "Business",
        url: `/${lang}/business`,
        icon: IconBuildingStore,
      },
      {
        title: "Suscripción",
        url: "#",
        icon: IconCreditCard,
      },
    ],
    navSecondary: [
      {
        title: "Configuraciones",
        url: "#",
        icon: IconSettings,
      },
      {
        title: "Ayuda",
        url: "#",
        icon: IconHelp,
      },
    ],
    documents: [
      {
        name: "Reportes Generales",
        url: "#",
        icon: IconReport,
      },
      {
        name: "Reportes de Cierre de Caja",
        url: "#",
        icon: IconReceiptDollar,
      },
      {
        name: "Productos Vendidos",
        url: "#",
        icon: IconListDetails,
      },
      {
        name: "Facturas",
        url: "#",
        icon: IconFileInvoice,
      },
    ],
  };

  return (
    <Sidebar variant="sidebar" collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <a href="#">
                <Image
                  src={"/logo-ligth.svg"}
                  alt="Logo"
                  width={30}
                  height={30}
                  className="invert dark:invert-0"
                />
                <Image
                  src={"/mart-pos-logotipo-ligth.svg"}
                  alt="Logo"
                  width={100}
                  height={100}
                  className="invert dark:invert-0"
                />
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavDocuments items={data.documents} />
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  );
}
