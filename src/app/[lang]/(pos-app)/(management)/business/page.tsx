"use server";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { createClient } from "@/lib/supabase/server";
import { CalendarDays, Globe, MapPin, Package, Store } from "lucide-react";
import Link from "next/link";

type Business = {
  id: string;
  user_id: string;
  name: string;
  currency: string;
  country: string;
  city: string;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  timezone?: string | null;
  logo_url?: string | null;
  created_at: string;
  updated_at: string;
};

function fmtDate(s?: string | null) {
  if (!s) return "—";
  try {
    return new Date(s).toLocaleString("es-CO", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return s;
  }
}

export default async function Page() {
  const supabase = await createClient();

  const { data: business, error: bizError } = await supabase
    .from("business")
    .select("*")
    .maybeSingle<Business>();

  let inventoryCount = 0;
  if (business?.id) {
    const { count } = await supabase
      .from("inventories")
      .select("id", { count: "exact", head: true })
      .eq("business_id", business.id);
    inventoryCount = count ?? 0;
  }

  return (
    <div className="mx-auto flex justify-center items-center h-full w-full max-w-3xl px-4 py-8 space-y-8">
      {bizError && (
        <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {bizError.message}
        </div>
      )}

      {!business ? (
        <div className="text-center space-y-6 py-16">
          <div className="flex justify-center">
            <div className="h-16 w-16 rounded-full bg-muted/30 flex items-center justify-center">
              <Store className="h-8 w-8 text-muted-foreground" />
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-2xl font-semibold tracking-tight">
              Aún no has configurado tu negocio
            </h2>
            <p className="text-muted-foreground max-w-md mx-auto">
              Cada gran proyecto comienza con un primer paso. Configura tu
              negocio y empieza a llevar el control de tus ventas, inventarios y
              clientes en un solo lugar.
            </p>
          </div>

          <div>
            <Button asChild size="lg" className="">
              <Link href="/business/create">Configurar mi negocio</Link>
            </Button>
            <p className="mt-2 text-xs text-muted-foreground">
              Toma menos de 2 minutos y lo podrás editar en cualquier momento.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-3">
              {business.logo_url ? (
                <div
                  className="h-12 w-12 rounded-full bg-muted bg-cover bg-center"
                  style={{ backgroundImage: `url(${business.logo_url})` }}
                />
              ) : (
                <div className="h-12 w-12 rounded-full bg-muted/60 grid place-items-center">
                  <Store className="h-6 w-6 text-muted-foreground" />
                </div>
              )}

              <div>
                <h1 className="text-2xl font-bold">{business.name}</h1>
                <div className="mt-1 flex flex-wrap gap-2 text-sm text-muted-foreground">
                  <Badge variant="secondary">{business.currency}</Badge>
                  <span className="inline-flex items-center gap-1">
                    <Package className="h-4 w-4" /> {inventoryCount} inventario
                    {inventoryCount === 1 ? "" : "s"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <Button asChild>
                <Link href="/business/edit">Editar</Link>
              </Button>
            </div>
          </div>

          <Separator />

          {/* Información */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Ubicación */}
            <div className="space-y-3">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <MapPin className="h-4 w-4" />
                Ubicación
              </h2>
              <dl className="grid gap-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">País</dt>
                  <dd className="font-medium">{business.country || "—"}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Ciudad</dt>
                  <dd className="font-medium">{business.city || "—"}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Dirección</dt>
                  <dd className="font-medium">{business.address || "—"}</dd>
                </div>
              </dl>
            </div>

            {/* Contacto */}
            <div className="space-y-3">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <Globe className="h-4 w-4" />
                Contacto
              </h2>
              <dl className="grid gap-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Zona horaria</dt>
                  <dd className="font-medium">{business.timezone || "—"}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Teléfono</dt>
                  <dd className="font-medium">
                    {business.phone ? (
                      <Link
                        href={`tel:${business.phone}`}
                        className="hover:underline"
                      >
                        {business.phone}
                      </Link>
                    ) : (
                      "—"
                    )}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Correo</dt>
                  <dd className="font-medium">
                    {business.email ? (
                      <Link
                        href={`mailto:${business.email}`}
                        className="hover:underline"
                      >
                        {business.email}
                      </Link>
                    ) : (
                      "—"
                    )}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <Separator />

          {/* Fechas */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4" />
              Creado:{" "}
              <span className="font-medium text-foreground">
                {fmtDate(business.created_at)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4" />
              Actualizado:{" "}
              <span className="font-medium text-foreground">
                {fmtDate(business.updated_at)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
