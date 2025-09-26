// app/stores/layout.tsx
import { SiteHeader } from "@/components/site-header";
import { SidebarInset } from "@/components/ui/sidebar";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Stores - Management",
  description: "Manage your stores",
};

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
    return (
      <div>
        <div className="h-full w-full flex items-center justify-center">
          <p className="text-muted-foreground">
            You must be logged in to access this page.
          </p>
        </div>
      </div>
    );
  }

  const { data: employee } = await supabase
    .from("employees")
    .select("id, role, is_active")
    .eq("email", user.email)
    .single();

  if (!employee) {
    return (
      <div>
        <div className="h-full w-full flex items-center justify-center">
          <p className="text-muted-foreground">
            You do not have permission to access this page.
          </p>
        </div>
      </div>
    );
  }

  if (employee.role !== "admin" || !employee.is_active) {
    return (
      <div>
        <div className="h-full w-full flex items-center justify-center">
          <p className="text-muted-foreground">
            You do not have permission to access this page.
          </p>
        </div>
      </div>
    );
  }

  return (
    <SidebarInset>
      <SiteHeader>Stores - Management</SiteHeader>
      {children}
    </SidebarInset>
  );
}
