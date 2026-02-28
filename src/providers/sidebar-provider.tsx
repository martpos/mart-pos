import { SidebarProvider } from "@/components/ui/sidebar";

export function SidebarProviderApp({
  children,
}: {
  children: React.ReactNode;
}) {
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
      {children}
    </SidebarProvider>
  );
}
