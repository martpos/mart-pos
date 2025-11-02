import { SiteHeader } from "@/components/site-header";
import { createServer } from "@/lib/supabase/server";
import { CardStore } from "./components/card-store";

export default async function StoresPage({
  params,
}: {
  params: Promise<{
    lang: string;
  }>;
}) {
  const supabase = await createServer();
  const { lang } = await params;

  const { data: stores, error: storesError } = await supabase
    .rpc("get_user_stores")
    .select(
      "id, name, logo_url, is_active, created_at, currency_code, default_tax, address, phone, legal_name, tax_id"
    );

  if (storesError) {
    return <div>Error al cargar tiendas: {storesError.message}</div>;
  }

  if (!stores || stores.length === 0) {
    return (
      <div className="p-6 text-center text-muted-foreground">
        No tienes tiendas asociadas
      </div>
    );
  }

  return (
    <>
      <SiteHeader>All Stores</SiteHeader>
      <div className="h-full w-full space-y-10 p-4 py-6 md:px-16 md:py-10">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {stores.map((store) => (
            <CardStore key={store.id} store={store} lang={lang} />
          ))}
        </div>
      </div>
    </>
  );
}
