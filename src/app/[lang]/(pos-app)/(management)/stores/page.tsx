import { createClient } from "@/lib/supabase/server";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Store, Building2 } from "lucide-react";
import { IconBuildingStore, IconInfoCircle } from "@tabler/icons-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import Image from "next/image";

export default async function StoresPage() {
  const supabase = await createClient();

  // Business
  const { data: business } = await supabase
    .from("business")
    .select("id, name, logo, currency_code, created_at, default_tax")
    .single();

  // Stores
  const { data: stores } = await supabase
    .from("stores")
    .select("id, name, logo, is_active, created_at")
    .eq("business_id", business?.id);

  if (!business || !stores) return <div>No data</div>;

  const singleStore = stores.length === 1 ? stores[0] : null;

  return (
    <div className="h-full w-full space-y-6 p-4 py-6 md:px-16 md:py-10">
      <div className="flex items-center justify-between">
        <Button variant="default">Agregar tienda</Button>
      </div>

      {/* Caso único negocio + único store */}
      {singleStore ? (
        <Card>
          <CardHeader className="flex flex-row items-center gap-4">
            {business.logo ? (
              <Image
                height={56}
                width={56}
                src={business.logo}
                alt={business.name}
                className="h-10 w-10 rounded-lg border"
              />
            ) : (
              <IconBuildingStore className="h-10 w-10 text-muted-foreground" />
            )}
            <div className="flex-1">
              <CardTitle className="text-lg">
                {business.name} — {singleStore.name}
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Creado el{" "}
                {new Date(singleStore.created_at).toLocaleDateString()}
              </p>
            </div>
            <Badge
              className="bg-green-700 hover:bg-green-600"
              variant={singleStore.is_active ? "default" : "secondary"}
            >
              {singleStore.is_active ? "Activo" : "Inactivo"}
            </Badge>
          </CardHeader>
          <Separator />
          <CardContent className="grid grid-cols-2 gap-6 pt-4 text-sm">
            <div>
              <p className="text-muted-foreground">Moneda</p>
              <p className="font-medium">{business.currency_code}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Impuesto por defecto</p>
              <p className="font-medium">{business.default_tax}%</p>
            </div>
            <div>
              <p className="text-muted-foreground">Tiendas activas</p>
              <p className="font-medium">
                {stores.filter((s) => s.is_active).length}
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Negocio */}
          <Card>
            <CardHeader className="flex items-center gap-4">
              {business.logo ? (
                <Image
                  height={56}
                  width={56}
                  src={business.logo}
                  alt={business.name}
                  className="h-14 w-14 rounded-lg border"
                />
              ) : (
                <Building2 className="h-10 w-10 text-muted-foreground" />
              )}
              <div>
                <CardTitle className="text-lg flex items-center gap-2">
                  {business.name}
                  {/* Tooltip para explicar qué es "negocio" */}
                  <TooltipProvider delayDuration={0}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <IconInfoCircle className="h-4 w-4 cursor-pointer" />
                      </TooltipTrigger>
                      <TooltipContent side="right" className="py-3 px-4">
                        <div className="flex gap-3">
                          <IconInfoCircle
                            className="mt-0.5 shrink-0 opacity-60"
                            size={16}
                            aria-hidden="true"
                          />
                          <div className="space-y-1">
                            <p className="text-[13px] font-medium">
                              Información del negocio
                            </p>
                            <p className="text-muted-foreground text-xs leading-relaxed">
                              Los datos del <strong>negocio</strong> son
                              globales y se aplican a todas las tiendas.
                            </p>
                            <ul className="list-disc list-inside text-muted-foreground text-xs space-y-0.5">
                              <li>Aparecen en facturas y recibos.</li>
                              <li>
                                Sirven como valores por defecto (moneda,
                                impuestos).
                              </li>
                              <li>
                                Se usan en reportes y estadísticas globales.
                              </li>
                            </ul>
                          </div>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  Creado el {new Date(business.created_at).toLocaleDateString()}
                </p>
              </div>
            </CardHeader>
            <Separator />
            <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-6 pt-4 text-sm">
              <div>
                <p className="text-muted-foreground">Moneda</p>
                <p className="font-medium">{business.currency_code}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Impuesto por defecto</p>
                <p className="font-medium">{business.default_tax}%</p>
              </div>
              <div>
                <p className="text-muted-foreground">Tiendas activas</p>
                <p className="font-medium">
                  {stores.filter((s) => s.is_active).length}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Lista de stores */}
          <div>
            <h2 className="mt-6 mb-4 text-lg font-semibold tracking-tight">
              Tiendas
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {stores.map((store) => (
                <Card key={store.id} className="hover:shadow-md transition">
                  <CardHeader className="flex items-center gap-3">
                    {store.logo ? (
                      <Image
                        height={56}
                        width={56}
                        src={store.logo}
                        alt={store.name}
                        className="h-10 w-10 rounded-md border"
                      />
                    ) : (
                      <Store className="h-6 w-6 text-muted-foreground" />
                    )}
                    <div className="flex-1">
                      <CardTitle className="text-base">{store.name}</CardTitle>
                      <p className="text-xs text-muted-foreground">
                        Creado el{" "}
                        {new Date(store.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge variant={store.is_active ? "default" : "secondary"}>
                      {store.is_active ? "Activo" : "Inactivo"}
                    </Badge>
                  </CardHeader>

                  {/* Aquí solo dejamos información muy resumida */}
                  <CardContent className="text-sm flex items-center justify-between">
                    <p className="text-muted-foreground">
                      ID:{" "}
                      <span className="font-mono">{store.id.slice(0, 6)}…</span>
                    </p>
                    <Button variant="outline" size="sm">
                      Ver detalles
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
