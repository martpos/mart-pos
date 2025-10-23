import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { createServer } from "@/lib/supabase/server";
import { IconBuildingStore } from "@tabler/icons-react";
import {
  Building2,
  Coins,
  Hash,
  MapPin,
  Percent,
  Phone,
  Store,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default async function StoresPage() {
  const supabase = await createServer();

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

  const singleStore = stores.length === 1 ? stores[0] : null;

  return (
    <>
      <SiteHeader>All Stores</SiteHeader>
      <div className="h-full w-full space-y-10 p-4 py-6 md:px-16 md:py-10">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight">
            Todas las tiendas
          </h2>
          <p className="text-muted-foreground text-sm">
            Administra todas las tiendas que posees o en las que trabajas como
            empleado.
          </p>
        </div>

        {singleStore ? (
          <Card className="border">
            <CardContent className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  {singleStore.logo_url ? (
                    <div className="h-12 w-12 relative rounded-md border">
                      <Image
                        fill
                        src={singleStore.logo_url}
                        alt={singleStore.name}
                        className="object-cover rounded-md"
                      />
                    </div>
                  ) : (
                    <div className="h-12 w-12 flex items-center justify-center bg-muted rounded-md">
                      <IconBuildingStore className="h-6 w-6 text-muted-foreground" />
                    </div>
                  )}
                  <div>
                    <h3 className="text-xl font-semibold">
                      {singleStore.name}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Creado el{" "}
                      {new Date(singleStore.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <Button asChild size="sm">
                  <Link href={`/stores/${singleStore.id}`}>Administrar</Link>
                </Button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                <StoreDetail
                  icon={<Coins className="h-4 w-4" />}
                  label="Moneda"
                  value={singleStore.currency_code || "—"}
                />
                <StoreDetail
                  icon={<Percent className="h-4 w-4" />}
                  label="Impuesto por defecto"
                  value={
                    singleStore.default_tax !== null
                      ? `${singleStore.default_tax}%`
                      : "—"
                  }
                />
                <StoreDetail
                  icon={<MapPin className="h-4 w-4" />}
                  label="Dirección"
                  value={singleStore.address || "—"}
                />
                <StoreDetail
                  icon={<Phone className="h-4 w-4" />}
                  label="Teléfono"
                  value={singleStore.phone || "—"}
                />
                <StoreDetail
                  icon={<Building2 className="h-4 w-4" />}
                  label="Razón social"
                  value={singleStore.legal_name || "—"}
                />
                <StoreDetail
                  icon={<Hash className="h-4 w-4" />}
                  label="Tax ID"
                  value={singleStore.tax_id || "—"}
                />
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {stores.map((store) => (
              <Card
                key={store.id}
                className="group overflow-hidden border hover:shadow-md transition-shadow"
              >
                <div className="p-4 flex gap-4 items-center">
                  {store.logo_url ? (
                    <div className="h-12 w-12 relative rounded-md border">
                      <Image
                        fill
                        src={store.logo_url}
                        alt={store.name}
                        className="object-cover rounded-md"
                      />
                    </div>
                  ) : (
                    <div className="h-12 w-12 flex items-center justify-center bg-muted/50 rounded-md">
                      <Store className="h-5 w-5 text-muted-foreground" />
                    </div>
                  )}

                  <div className="flex-1 space-y-0.5">
                    <h4 className="text-base font-medium">{store.name}</h4>
                    <p className="text-xs text-muted-foreground">
                      Creado el{" "}
                      {new Date(store.created_at).toLocaleDateString()}
                    </p>
                  </div>

                  <Badge
                    variant={store.is_active ? "secondary" : "destructive"}
                  >
                    {store.is_active ? "Activo" : "Inactivo"}
                  </Badge>
                </div>

                <CardContent className="flex items-center justify-between border-t px-4 py-2 text-sm">
                  <p className="text-muted-foreground">
                    ID:{" "}
                    <span className="font-mono">{store.id.slice(0, 6)}…</span>
                  </p>
                  <Button variant="ghost" size="sm" asChild>
                    <Link href={`/stores/${store.id}`}>Ver detalles</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function StoreDetail({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="space-y-1">
      <p className="flex items-center gap-2 text-muted-foreground">
        {icon}
        {label}
      </p>
      <p className="ml-6 font-medium">{value}</p>
    </div>
  );
}
