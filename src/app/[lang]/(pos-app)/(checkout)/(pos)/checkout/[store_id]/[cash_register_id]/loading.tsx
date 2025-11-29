import { AppSidebar } from "@/components/app-sidebar";
import { ContainerWidth } from "@/components/container-width";
import { SiteHeader } from "@/components/site-header";
import { SidebarProvider } from "@/components/ui/sidebar";
import { Loader } from "lucide-react";
import { cookies } from "next/headers";

export default async function loading() {
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value === "true";
  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
      defaultOpen={defaultOpen}
    >
      <AppSidebar variant="sidebar" collapsible="icon" />
      <ContainerWidth>
        <SiteHeader>Checkout</SiteHeader>
        <div className="h-full w-full flex items-center justify-center">
          <Loader className="animate-spin h-5 w-5 text-muted-foreground" />
        </div>
      </ContainerWidth>
    </SidebarProvider>
  );
}
