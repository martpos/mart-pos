import { SiteHeader } from "@/components/site-header";
import { createServer } from "@/lib/supabase/server";
import { CardStore } from "./components/card-store";

export default async function StoresPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const supabase = await createServer();
  const { lang } = await params;

  const { data: stores, error: storesError } = await supabase
    .rpc("get_user_stores")
    .select(
      "id, name, logo_url, is_active, created_at, currency_code, default_tax, address, phone, legal_name, tax_id, business_id, is_owner"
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

  // 🧩 Separar las tiendas según el rol del usuario
  const ownerStores = stores.filter((s) => s.is_owner);
  const employeeStores = stores.filter((s) => !s.is_owner);

  return (
    <>
      <SiteHeader>All Stores</SiteHeader>

      <div className="h-full w-full space-y-10 p-4 py-6 md:px-16 md:py-10">
        {/* 👑 Tiendas propias */}
        {ownerStores.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold mb-4 text-foreground">
              Tus Tiendas (Owner)
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {ownerStores.map((store) => (
                <CardStore key={store.id} store={store} lang={lang} />
              ))}
            </div>
          </section>
        )}

        {/* 👷‍♂️ Tiendas donde trabaja */}
        {employeeStores.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold mb-4 text-foreground">
              Tiendas donde eres Empleado
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {employeeStores.map((store) => (
                <CardStore key={store.id} store={store} lang={lang} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
