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

  if (singleStore?.current_user_role === "cashier") {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon" className="bg-red-100 dark:bg-red-900/20">
            <IconShieldOff className="h-10 w-10 text-red-500 dark:text-red-400" />
          </EmptyMedia>
          <EmptyTitle>Acceso restringido</EmptyTitle>
          <EmptyDescription>
            No tienes permisos para editar esta tienda. Solo el{" "}
            <b>propietario</b> (Owner) puede realizar cambios en la
            configuración general.
          </EmptyDescription>
        </EmptyHeader>

        <EmptyContent>
          <Button asChild variant="outline">
            <Link href={`/stores/${store_id}`}>
              <IconArrowLeft className="mr-2 h-4 w-4" />
              Volver
            </Link>
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  const { data: products, error } = await supabase.rpc("get_store_products", {
    p_store_id: store_id,
  });

  // ⚠️ Manejo de errores (por ejemplo, store inactivo o sin permisos)
  if (error) {
    return (
      <div className="text-red-600 p-4 bg-red-100 rounded-lg">
        <h2 className="font-semibold">No se pudieron cargar los productos.</h2>
        <p className="text-sm">{error.message}</p>
      </div>
    );
  }

  // ⚠️ Si el usuario no tiene permisos (función devuelve vacío)
  if (!products?.length) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Productos</h1>
          <ProductDialog storeId={store_id}>
            <Button>+ Crear producto</Button>
          </ProductDialog>
        </div>

        <div className="text-muted-foreground">
          No hay productos disponibles o no tienes permisos para verlos.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Productos</h1>
        <ProductDialog storeId={store_id}>
          <Button>+ Crear producto</Button>
        </ProductDialog>
      </div>

      {/* Tabla de productos */}
      <DataTable columns={columns} data={products} />
    </div>
  );
}
