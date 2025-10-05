// app/dashboard/stores/[id]/settings/page.tsx
import { createServer } from "@/lib/supabase/server";
import StoreSettingsCard from "./_components/store-settings-card";

export default async function PageSettingsStore({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const supabase = await createServer();
  const { id: storeId } = await params;

  // Cargar datos del store con RLS (owner/admin)
  const { data: store, error } = await supabase
    .from("stores")
    .select("*")
    .eq("id", storeId)
    .single();

  if (error || !store) {
    return <div className="p-6">Error cargando store: {error?.message}</div>;
  }

  return (
    <div className="h-full w-full space-y-6 p-4 py-6 md:px-16 md:py-10">
      <h1 className="text-2xl font-semibold">Configuración de la Tienda</h1>
      <StoreSettingsCard store={store} />
    </div>
  );
}
