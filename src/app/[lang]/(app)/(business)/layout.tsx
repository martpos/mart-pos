import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { ReactNode } from "react";
import { Metadata } from "next";
import { POSSidebar } from "@/pos/components/pos-sidebar";
import { getActiveStoreSessionAction } from "@/pos/actions/get-active-store-session";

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
    <SidebarProvider
      style={
        {
          "--sidebar-width": "300px",
        } as React.CSSProperties
      }
      defaultOpen={true}
      open
    >
      <POSSidebar activeStore={activeStore} />
      <SidebarInset>{children}</SidebarInset>
    </SidebarProvider>
  );
}
