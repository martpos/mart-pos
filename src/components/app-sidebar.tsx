"use client";

import {
  IconBuildingStore,
  IconCreditCard,
  IconLayoutDashboard,
  IconShoppingCart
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
        title: "POS",
        url: `/${lang}/pos`,
        icon: IconShoppingCart,
      },
      {
        title: "Dashboard",
        url: `/${lang}/dashboard`,
        icon: IconLayoutDashboard,
      },
      {
        title: "Stores",
        url: `/${lang}/stores`,
        icon: IconBuildingStore,
      },
      {
        title: "Suscription",
        url: `/${lang}/suscription`,
        icon: IconCreditCard,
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
