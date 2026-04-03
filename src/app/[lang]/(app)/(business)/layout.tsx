import { getActiveStoreSessionAction } from "@features/stores";
import { POSSidebar } from "@features/pos";
import { SidebarInset } from "@/components/ui/sidebar";
import { SidebarProviderApp } from "@/providers/sidebar-provider";
import { Metadata } from "next";
import { ReactNode } from "react";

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
