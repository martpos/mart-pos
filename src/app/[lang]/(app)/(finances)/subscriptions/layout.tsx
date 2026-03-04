import { SidebarInset } from "@/components/ui/sidebar";
import { getActiveStoreSessionAction } from "@/pos/actions/store/get-active-store-session";
import { POSSidebar } from "@/pos/components/pos-sidebar";
import { SidebarProviderApp } from "@/providers/sidebar-provider";
import { Metadata } from "next";
import { ReactNode } from "react";
import { HeaderNavSubscriptions } from "./_components/header-nav-subscriptions";

export const metadata: Metadata = {
  title: "Mart POS",
};

export default async function LayoutBusiness({
  children,
}: {
  children: ReactNode;
}) {
  const { data: activeStore } = await getActiveStoreSessionAction();

  return (
    <SidebarProviderApp>
      <POSSidebar activeStore={activeStore} />
      <SidebarInset>
        <HeaderNavSubscriptions />

        {children}
      </SidebarInset>
    </SidebarProviderApp>
  );
}
