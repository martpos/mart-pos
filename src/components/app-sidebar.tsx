"use client";

import {
  IconArchive,
  IconBox,
  IconBriefcase,
  IconBuildingStore,
  IconFolderSearch,
  IconKey,
  IconKeyOff,
  IconLayoutDashboard,
  IconLock,
  IconPackage,
  IconReceipt,
  IconSettings,
  IconShoppingCart,
  IconTags,
  IconUserPlus,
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
        title: "Employees",
        url: `/${lang}/employees`,
        icon: IconUsers,
        children: [
          {
            title: "List",
            url: `/${lang}/employees`,
            icon: IconUsers,
          },
          {
            title: "New Employee",
            url: `/${lang}/employees/new`,
            icon: IconUserPlus,
          },
        ],
      },
      {
        title: "Stores",
        url: `/${lang}/stores`,
        icon: IconBuildingStore,
      },
      {
        title: "Products",
        url: `/${lang}/products`,
        icon: IconPackage,
        children: [
          {
            title: "List",
            url: `/${lang}/products`,
            icon: IconPackage,
          },
          {
            title: "New Product",
            url: `/${lang}/products/new`,
            icon: IconPackage,
          },
        ],
      },
      {
        title: "Categories",
        url: `/${lang}/categories`,
        icon: IconTags,
        children: [
          {
            title: "List",
            url: `/${lang}/categories`,
            icon: IconTags,
          },
          {
            title: "New Category",
            url: `/${lang}/categories/new`,
            icon: IconTags,
          },
        ],
      },
      {
        title: "Cash Registers",
        url: `/${lang}/cash-registers`,
        icon: IconBriefcase,
      },
      {
        title: "Cash Sessions",
        url: `/${lang}/cash-sessions`,
        icon: IconLock,
        children: [
          {
            title: "History",
            url: `/${lang}/cash-sessions`,
            icon: IconFolderSearch,
          },
          {
            title: "Open",
            url: `/${lang}/cash-sessions/open`,
            icon: IconKey,
          },
          {
            title: "Close",
            url: `/${lang}/cash-sessions/close`,
            icon: IconKeyOff,
          },
        ],
      },
      {
        title: "Sales",
        url: `/${lang}/sales`,
        icon: IconShoppingCart,
        children: [
          {
            title: "List",
            url: `/${lang}/sales`,
            icon: IconReceipt,
          },
          {
            title: "New Sale",
            url: `/${lang}/sales/new`,
            icon: IconShoppingCart,
          },
        ],
      },
      {
        title: "Stock",
        url: `/${lang}/stock`,
        icon: IconBox,
        children: [
          {
            title: "Snapshot",
            url: `/${lang}/stock`,
            icon: IconBox,
          },
          {
            title: "Movements",
            url: `/${lang}/stock/movements`,
            icon: IconArchive,
          },
        ],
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
