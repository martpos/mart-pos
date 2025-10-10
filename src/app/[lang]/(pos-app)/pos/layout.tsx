import { AppSidebar } from "@/components/app-sidebar";
import { SidebarRight } from "./sidebar-right";
import { SidebarProvider } from "@/components/ui/sidebar";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "25rem",
          "--sidebar-width-mobile": "20rem",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
      defaultOpen={false}
      open={false}
    >
      <AppSidebar variant="sidebar" collapsible="icon" />
      {children}
      <SidebarRight side="right" />
    </SidebarProvider>
  );
}
