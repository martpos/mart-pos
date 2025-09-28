import { SiteHeader } from "@/components/site-header";
import { SidebarInset } from "@/components/ui/sidebar";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarInset>
      <SiteHeader>Cash Register - Management</SiteHeader>
      {children}
    </SidebarInset>
  );
}
