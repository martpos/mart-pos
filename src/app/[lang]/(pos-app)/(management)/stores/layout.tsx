import { SiteHeader } from "@/components/site-header";
import { SidebarInset } from "@/components/ui/sidebar";

export default async function StoresLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarInset>
      <SiteHeader>Stores - Management</SiteHeader>
      {children}
    </SidebarInset>
  );
}
