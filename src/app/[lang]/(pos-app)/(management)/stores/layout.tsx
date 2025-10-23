import { SidebarInset } from "@/components/ui/sidebar";

export default async function StoresLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SidebarInset>{children}</SidebarInset>;
}
