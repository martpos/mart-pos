import { SidebarInset } from "@/components/ui/sidebar";
import { getActiveStoreSessionAction } from "@/pos/actions/store/get-active-store-session";
import POSHeader from "@/pos/components/pos-header";
import { POSSidebar } from "@/pos/components/pos-sidebar";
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
      <SidebarInset>
        <POSHeader
          buttons={[
            {
              title: "Ir a store",
              icon: "IconBuildingStore",
              href: "/store/dashboard",
              isPrimary: true,
            },
          ]}
        />
        {children}
      </SidebarInset>
    </SidebarProviderApp>
  );
}
