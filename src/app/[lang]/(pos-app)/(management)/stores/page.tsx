import { createServer } from "@/lib/supabase/server";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import {
  Store,
  MapPin,
  Phone,
  Building2,
  Hash,
  Coins,
  Percent,
} from "lucide-react";
import { IconBuildingStore } from "@tabler/icons-react";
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
    console.error(storesError);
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
    <div className="h-full w-full space-y-6 p-4 py-6 md:px-16 md:py-10">
      {singleStore ? (
        <Card>
          <CardHeader className="flex flex-row items-center gap-4">
            {singleStore.logo_url ? (
              <Image
                height={56}
                width={56}
                src={singleStore.logo_url}
                alt={singleStore.name}
                className="h-10 w-10 rounded-lg border"
              />
            ) : (
              <IconBuildingStore className="h-10 w-10 text-muted-foreground" />
            )}
            <div className="flex-1">
              <CardTitle className="text-lg">{singleStore.name}</CardTitle>
              <p className="text-sm text-muted-foreground">
                Creado el{" "}
                {new Date(singleStore.created_at).toLocaleDateString()}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" asChild>
                <Link href={`/stores/${singleStore.id}`}>Administrar</Link>
              </Button>
            </div>
          </CardHeader>

          <Separator />

          <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-6 pt-4 text-sm">
            <div>
              <p className="flex items-center gap-1 text-muted-foreground">
                <Coins className="h-4 w-4" /> Moneda
              </p>
              <p className="ml-5 font-medium">
                {singleStore.currency_code || "—"}
              </p>
            </div>
            <div>
              <p className="flex items-center gap-1 text-muted-foreground">
                <Percent className="h-4 w-4" /> Impuesto por defecto
              </p>
              <p className="ml-5 font-medium">
                {singleStore.default_tax !== null
                  ? `${singleStore.default_tax}%`
                  : "—"}
              </p>
            </div>
            <div>
              <p className="flex items-center gap-1 text-muted-foreground">
                <MapPin className="h-4 w-4" /> Dirección
              </p>
              <p className="ml-5 font-medium">{singleStore.address || "—"}</p>
            </div>
            <div>
              <p className="flex items-center gap-1 text-muted-foreground">
                <Phone className="h-4 w-4" /> Teléfono
              </p>
              <p className="ml-5 font-medium">{singleStore.phone || "—"}</p>
            </div>
            <div>
              <p className="flex items-center gap-1 text-muted-foreground">
                <Building2 className="h-4 w-4" /> Razón social
              </p>
              <p className="ml-5 font-medium">
                {singleStore.legal_name || "—"}
              </p>
            </div>
            <div>
              <p className="flex items-center gap-1 text-muted-foreground">
                <Hash className="h-4 w-4" /> Tax ID
              </p>
              <p className="ml-5 font-medium">{singleStore.tax_id || "—"}</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stores.map((store) => (
            <Card key={store.id} className="hover:shadow-md transition">
              <CardHeader className="flex items-center gap-3">
                {store.logo_url ? (
                  <Image
                    height={56}
                    width={56}
                    src={store.logo_url}
                    alt={store.name}
                    className="h-10 w-10 rounded-md border"
                  />
                ) : (
                  <Store className="h-6 w-6 text-muted-foreground" />
                )}
                <div className="flex-1">
                  <CardTitle className="text-base">{store.name}</CardTitle>
                  <p className="text-xs text-muted-foreground">
                    Creado el {new Date(store.created_at).toLocaleDateString()}
                  </p>
                </div>
                <Badge variant={store.is_active ? "secondary" : "destructive"}>
                  {store.is_active ? "Activo" : "Inactivo"}
                </Badge>
              </CardHeader>
              <CardContent className="text-sm flex items-center justify-between">
                <p className="text-muted-foreground">
                  ID: <span className="font-mono">{store.id.slice(0, 6)}…</span>
                </p>
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/stores/${store.id}`}>Ver detalles</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
