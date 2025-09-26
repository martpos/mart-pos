import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset } from "@/components/ui/sidebar";
import CashRegistersTable from "./components/cash-registers-table";

export default async function Page() {
  const supabase = await createClient();

  // Traer cajas del negocio actual
  const { data: cashRegisters, error } = await supabase
    .from("cash_registers")
    .select("id, name, is_active, created_at, updated_at")
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Error loading cash registers:", error.message);
    return (
      <SidebarInset>
        <SiteHeader>Cajas Registradoras</SiteHeader>
        <div className="p-4 text-red-500">Error cargando cajas</div>
      </SidebarInset>
    );
  }

  return (
    <SidebarInset>
      <SiteHeader>Cajas Registradoras</SiteHeader>
      <div className="h-full w-full space-y-6 p-4 py-6 md:px-16 md:py-10">
        <CashRegistersTable data={cashRegisters ?? []} />
      </div>
    </SidebarInset>
  );
}
