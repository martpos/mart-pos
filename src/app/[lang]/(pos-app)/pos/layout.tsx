import { AppSidebar } from "@/components/app-sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen min-w-screen">
      <SidebarProvider
        style={
          {
            "--header-height": "calc(var(--spacing) * 12)",
          } as React.CSSProperties
        }
        defaultOpen={false}
        open={false}
        className="w-fit"
      >
        <AppSidebar variant="sidebar" collapsible="icon" />
      </SidebarProvider>
      {children}
    </div>
  );
}
