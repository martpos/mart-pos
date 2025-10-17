import { Button } from "@/components/ui/button";
import { createServer } from "@/lib/supabase/server";
import ProductDialog from "./_components/create-product-modal";
import { DataTable } from "./_components/data-table";
import { columns } from "./_components/columns";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { IconArrowLeft, IconShieldOff } from "@tabler/icons-react";
import Link from "next/link";

export default async function ProductsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const supabase = await createServer();
  const { id: store_id } = await params;

  // 🚩 Obtenemos los datos de la tienda
  const { data: singleStore, error: storeError } = await supabase.rpc(
    "get_store_by_id",
    { p_store_id: store_id }
  );

  if (storeError) {
    return (
      <div className="text-red-600 p-4 bg-red-100 rounded-lg">
        <h2 className="font-semibold">No se pudo cargar la tienda.</h2>
        <p className="text-sm">{storeError.message}</p>
      </div>
    );
  }

  // 🚫 Si el usuario es cajero, acceso denegado
  if (singleStore?.current_user_role === "cashier") {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon" className="bg-red-100 dark:bg-red-900/20">
            <IconShieldOff className="h-10 w-10 text-red-500 dark:text-red-400" />
          </EmptyMedia>
          <EmptyTitle>Acceso restringido</EmptyTitle>
          <EmptyDescription>
            No tienes permisos para gestionar productos. Solo el{" "}
            <b>propietario</b> o un <b>administrador</b> puede acceder a esta
            sección.
          </EmptyDescription>
        </EmptyHeader>

        <EmptyContent>
          <Button asChild variant="outline">
            <Link href={`/stores/${store_id}`}>
              <IconArrowLeft className="mr-2 h-4 w-4" />
              Volver al panel
            </Link>
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  // 🧾 Cargar productos
  const { data: products, error } = await supabase.rpc("get_store_products", {
    p_store_id: store_id,
  });

  if (error) {
    return (
      <div className="text-red-600 p-4 bg-red-100 rounded-lg">
        <h2 className="font-semibold">No se pudieron cargar los productos.</h2>
        <p className="text-sm">{error.message}</p>
      </div>
    );
  }

  const hasProducts = products?.length > 0;

  return (
    <div className="space-y-6">
      {/* Header de sección */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Productos</h1>
          <p className="text-sm text-muted-foreground">
            Gestiona los productos activos de la tienda.
          </p>
        </div>

        <ProductDialog storeId={store_id}>
          <Button size="sm">+ Crear producto</Button>
        </ProductDialog>
      </div>

      {/* Contenido */}
      {hasProducts ? (
        <DataTable columns={columns} data={products} />
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>No hay productos</EmptyTitle>
            <EmptyDescription>
              Actualmente no tienes productos en el inventario. Comienza creando
              uno nuevo.
            </EmptyDescription>
          </EmptyHeader>

          <EmptyContent>
            <ProductDialog storeId={store_id}>
              <Button>+ Crear producto</Button>
            </ProductDialog>
          </EmptyContent>
        </Empty>
      )}
    </div>
  );
}
