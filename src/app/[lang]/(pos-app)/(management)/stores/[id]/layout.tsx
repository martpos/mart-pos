import { createClient } from "@/lib/supabase/server";
import { LayoutUI } from "./components/layout-ui";

export default async function StoreLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const supabase = await createClient();
  const { id: storeId } = await params;

  const { data: singleStore, error: storeError } = await supabase
    .from("stores")
    .select(
      "id, name, logo_url, created_at, currency_code, default_tax, address, phone, legal_name, tax_id"
    )
    .eq("id", storeId)
    .single();

  if (storeError || !singleStore) {
    return <p className="p-4 text-red-500">Error cargando la tienda</p>;
  }

  return <LayoutUI singleStore={singleStore}>{children}</LayoutUI>;
}
