import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { ReactNode } from "react";
import { Metadata } from "next";
import { POSSidebar } from "@/pos/components/pos-sidebar";
import { cookies } from "next/headers";
import { HeaderNavSubscriptions } from "./_components/header-nav-subscriptions";
import { getPosEmployeeSessionAction } from "@/pos/actions/get-pos-employee-session";
import { getActiveStoreSessionAction } from "@/pos/actions/get-active-store-session";

export const metadata: Metadata = {
  title: "Mart POS",
};

export default async function LayoutBusiness({
  children,
}: {
  children: ReactNode;
}) {
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value === "true";
  const { data: currentEmployee } = await getPosEmployeeSessionAction();
  const { data: activeStore } = await getActiveStoreSessionAction();

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "350px",
        } as React.CSSProperties
      }
      defaultOpen={defaultOpen}
    >
      <POSSidebar
        currentEmployee={currentEmployee as any}
        activeStore={activeStore}
      />
      <SidebarInset>
        <HeaderNavSubscriptions />

        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
