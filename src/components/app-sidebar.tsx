"use client";

import {
  IconBuildingStore,
  IconCashRegister,
  IconCreditCard,
  IconFileSearch,
  IconSettings,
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
  useSidebar,
} from "@/components/ui/sidebar";
import i18nConfig from "@/i18n-config";
import { cn } from "@/lib/utils";
import { useCurrentLocale } from "next-i18n-router/client";
import Image from "next/image";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const lang = useCurrentLocale(i18nConfig);
  const { state } = useSidebar();

  const data = {
    user: {
      name: "Account",
      email: "m@example.com",
      avatar: "/avatars/shadcn.jpg",
    },
    navMain: [
      {
        title: "Checkout",
        url: `/${lang}/pos`,
        icon: IconCashRegister,
      },
      {
        title: "Stores",
        url: `/${lang}/stores`,
        icon: IconBuildingStore,
      },
      {
        title: "Search invoice",
        url: `/${lang}/search-invoice`,
        icon: IconFileSearch,
      },
      {
        title: "Billing",
        url: `/${lang}/billing`,
        icon: IconCreditCard,
      },
      {
        title: "Settings",
        url: `/${lang}/settings`,
        icon: IconSettings,
      },
    ],
  };

  return (
    <Sidebar variant="sidebar" collapsible="icon" {...props}>
      <SidebarHeader
        className={cn({
          "border-b p-[7.5px]": state === "expanded",
        })}
      >
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1"
            >
              <a href="#">
                <Image
                  src={"/logo-ligth.svg"}
                  alt="Logo"
                  width={29}
                  height={29}
                  className="invert dark:invert-0"
                />
                <Image
                  src={"/mart-pos-logotipo-ligth.svg"}
                  alt="Logo"
                  width={99}
                  height={99}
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
