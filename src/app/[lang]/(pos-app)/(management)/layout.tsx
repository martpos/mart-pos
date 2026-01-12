import { AppSidebar } from "@/components/app-sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { cookies } from "next/headers";
import { ContainerWidth } from "./_components/container-width";
import { ProgressProvider } from "@/providers/business-progress-provider";

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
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
      <ProgressProvider>
        <AppSidebar variant="sidebar" collapsible="icon" />
        <ContainerWidth>{children}</ContainerWidth>
      </ProgressProvider>
    </SidebarProvider>
  );
}
