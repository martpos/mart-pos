import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { ReactNode } from "react";
import { Metadata } from "next";
import { POSSidebar } from "@/pos/components/pos-sidebar";
import { getActiveStoreSessionAction } from "@/pos/actions/store/get-active-store-session";
import { SidebarProviderApp } from "@/providers/sidebar-provider";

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
      <SidebarInset>{children}</SidebarInset>
    </SidebarProviderApp>
  );
}
