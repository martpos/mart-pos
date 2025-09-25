// app/stores/layout.tsx
import { SiteHeader } from "@/components/site-header";
import { SidebarInset } from "@/components/ui/sidebar";
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";

export default async function StoresLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return notFound();
  }

  const { data: employee } = await supabase
    .from("employees")
    .select("id, role, is_active")
    .eq("email", user.email)
    .single();

  if (!employee) {
    return notFound();
  }

  if (employee.role !== "admin" || !employee.is_active) {
    return notFound();
  }

  return (
    <SidebarInset>
      <SiteHeader>Negocio & Tiendas</SiteHeader>
      {children}
    </SidebarInset>
  );
}
