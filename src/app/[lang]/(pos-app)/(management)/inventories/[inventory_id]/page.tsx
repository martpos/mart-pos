"use server";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { IconBox } from "@tabler/icons-react";
import { Package } from "lucide-react";
import Link from "next/link";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

type Inventory = {
  id: string;
  name: string;
  description?: string | null;
};

export default async function Page({
  params,
}: {
  params: Promise<{ inventory_id: string }>;
}) {
  const supabase = await createClient();
  const inventoryId = (await params).inventory_id;

  const { data: inventory } = await supabase
    .from("inventories")
    .select("*")
    .eq("id", inventoryId)
    .maybeSingle<Inventory>();

  return (
    <div className="h-full w-full p-4 md:px-12 space-y-8">
      {!inventory ? (
        <div className="text-center w-full h-full flex flex-col justify-center items-center space-y-6 py-16">
          <div className="flex justify-center">
            <div className="h-16 w-16 rounded-full flex items-center justify-center">
              <IconBox className="h-8 w-8 text-muted-foreground" />
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-2xl font-semibold tracking-tight">
              Este inventario no existe
            </h2>
            <p className="text-muted-foreground max-w-md mx-auto">
              No encontramos ningún inventario con el ID:{" "}
              <span className="font-mono">{inventoryId}</span>. Revisa el enlace
              o crea uno nuevo.
            </p>
          </div>

          <div className="flex gap-2">
            <Button asChild size="lg">
              <Link href="/inventories">Volver a inventarios</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-10 p-4">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink className="flex items-center gap-3" asChild>
                  <Link href="/inventories">
                    <IconBox size={16} aria-hidden="true" />
                    <span>Inventories</span>
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>
                  <Badge variant="secondary">ID: {inventory.id}</Badge>
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <div className="flex w-full justify-between">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-lg bg-muted/60 grid place-items-center">
                <Package className="h-6 w-6 text-muted-foreground" />
              </div>

              <div>
                <h1 className="text-lg font-medium">{inventory.name}</h1>
                <p className="text-sm text-muted-foreground">
                  {inventory.description}
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant={"outline"} asChild>
                <Link href={`/inventories/${inventory.id}/create_product`}>
                  Create Product
                </Link>
              </Button>
              <Button asChild>
                <Link href={`/inventories/${inventory.id}/manage`}>
                  Administrar
                </Link>
              </Button>
            </div>
          </div>

          <div className="rounded-lg border p-4">
            <h2 className="text-base font-semibold mb-2">Resumen</h2>
            <p className="text-sm text-muted-foreground">
              Aquí va el contenido del inventario (productos, movimientos,
              etc.).
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
