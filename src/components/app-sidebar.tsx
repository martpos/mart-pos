"use client";

import {
  IconBox,
  IconBuildingStore,
  IconCashRegister,
  IconClipboardList,
  IconLayoutDashboard,
  IconLock,
  IconPackage,
  IconSettings,
  IconShoppingCart,
  IconTags,
  IconUsers,
} from "@tabler/icons-react";
import * as React from "react";

import { NavMain } from "@/components/nav-main";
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
        title: "Dashboard",
        url: `/${lang}/dashboard`,
        icon: IconLayoutDashboard,
      },
      {
        title: "Empleados",
        url: `/${lang}/employees`,
        icon: IconUsers,
      },
      {
        title: "Sucursales",
        url: `/${lang}/stores`,
        icon: IconBuildingStore,
      },
      {
        title: "Productos",
        url: `/${lang}/products`,
        icon: IconBox,
      },
      {
        title: "Categorías",
        url: `/${lang}/categories`,
        icon: IconTags,
      },
      {
        title: "Cajas Registradoras",
        url: `/${lang}/cash-registers`,
        icon: IconCashRegister,
      },
      {
        title: "Sesiones de Caja",
        url: `/${lang}/cash-sessions`,
        icon: IconLock,
      },
      {
        title: "Ventas",
        url: `/${lang}/sales`,
        icon: IconShoppingCart,
      },
      {
        title: "Inventario",
        url: `/${lang}/stock`,
        icon: IconPackage,
      },
      {
        title: "Kardex",
        url: `/${lang}/stock/movements`,
        icon: IconClipboardList,
      },
      {
        title: "Configuración",
        url: `/${lang}/settings`,
        icon: IconSettings,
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
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  );
}
