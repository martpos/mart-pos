import { SiteHeader } from "@/components/site-header";
import { SidebarInset } from "@/components/ui/sidebar";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarInset>
      <SiteHeader>Search Invoice</SiteHeader>

      <div className="min-h-screen w-full bg-background p-6 py-3 lg:p-12 lg:py-4">
        {children}
      </div>
    </SidebarInset>
  );
}
