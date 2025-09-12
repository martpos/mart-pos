"use server";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { Package, Store } from "lucide-react";
import Link from "next/link";
import { FormContact } from "./components/form-contact";
import { FormInfoBasic } from "./components/form-info-basic";

type Business = {
  id: string;
  user_id: string;
  name: string;
  country: string;
  city: string;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  logo_url?: string | null;
  created_at: string;
  updated_at: string;
};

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
    <div className="h-full w-full p-4 md:p-12 space-y-8">
      {bizError && (
        <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {bizError.message}
        </div>
      )}

      {!business ? (
        <div className="text-center w-full h-full flex flex-col justify-center items-center space-y-6 py-16">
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
        <div className="space-y-10 p-4">
          <div className="flex w-full justify-between">
            <div className="flex items-center gap-3">
              {business.logo_url ? (
                <div
                  className="h-12 w-12 rounded-full bg-muted bg-cover bg-center"
                  style={{ backgroundImage: `url(${business.logo_url})` }}
                />
              ) : (
                <div className="h-12 w-12 rounded-lg bg-muted/60 grid place-items-center">
                  <Store className="h-6 w-6 text-muted-foreground" />
                </div>
              )}

              <div>
                <h1 className="text-md font-semibold">{business.name}</h1>
                <div className="mt-1 flex flex-wrap gap-2 text-sm text-muted-foreground">
                  <Badge variant="secondary">{business.country}</Badge>
                  <span className="inline-flex items-center gap-1">
                    <Package className="h-4 w-4" /> {inventoryCount} inventario
                    {inventoryCount === 1 ? "" : "s"}
                  </span>
                </div>
              </div>
            </div>
            <Button variant={"secondary"}>Administrar inventarios</Button>
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Informacion Basica</CardTitle>
              <CardDescription>
                Esta informacion es usada en las facturas
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FormInfoBasic defaultValues={business} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Contact</CardTitle>
              <CardDescription>
                Esta informacion es usada en las facturas o recibos de los
                clientes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FormContact defaultValues={business} />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
