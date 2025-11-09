import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { getPlans } from "@/lib/getPlans";
import { createServer } from "@/lib/supabase/server";
import { IconArrowLeft, IconShieldOff } from "@tabler/icons-react";
import { AlertCircle } from "lucide-react";
import Link from "next/link";
import { HeaderSection } from "../components/header-section";
import { columns } from "./_components/columns";
import ProductDialog from "./_components/create-product-modal";
import { DataTable } from "./_components/data-table";
import { ProductFilters } from "./_components/product-filter";

export default async function ProductsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    search?: string;
    productId?: string;
    sku?: string;
    status?: string;
    limit?: string;
    page?: string;
  }>;
}) {
  const supabase = await createServer();
  const { id: store_id } = await params;

  const SearchParams = await searchParams;

  const p_search = SearchParams.search || null;
  const p_product_id = SearchParams.productId || null;
  const p_sku = SearchParams.sku || null;
  const p_status = SearchParams.status || null;
  const p_limit = Number(SearchParams.limit) || 20;
  const p_page = Number(SearchParams.page) || 1;
  const p_offset = (p_page - 1) * p_limit;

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

  const { data: plan } = await supabase
    .rpc("get_subscription_by_store", {
      p_store_id: store_id,
      use_test_mode: process.env.SUPABASE_TEST_MODE || false,
    })
    .select("plan_name")
    .single();

  const { data: planUsage } = await supabase.rpc("get_plan_usage", {
    p_store_id: store_id,
  });

  const planLimits = getPlans().find((p) => p.name === plan?.plan_name);
  const maxProducts = planLimits?.max_products ?? 0;
  const usedProducts = planUsage?.products ?? 0;
  const hasReachedLimit = usedProducts >= maxProducts && maxProducts > 0;
  const canUpgradePlan = singleStore?.current_user_role === "owner";

  // 🧠 Detectar si hay filtros activos
  const hasActiveFilters =
    !!p_search || !!p_product_id || !!p_sku || !!p_status;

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

  const { data: products, error } = await supabase.rpc("get_store_products", {
    p_store_id: store_id,
    p_search,
    p_product_id,
    p_sku,
    p_status,
    p_limit,
    p_offset,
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
      {hasReachedLimit && plan?.plan_name === "free" && (
        <div
          className={`${
            canUpgradePlan
              ? "bg-amber-100 border-amber-300 text-amber-800"
              : "bg-red-100 border-red-300 text-red-800"
          } border px-4 py-3 rounded-md flex items-start gap-3`}
        >
          <AlertCircle
            className={`w-5 h-5 mt-0.5 flex-shrink-0 ${
              canUpgradePlan ? "text-amber-700" : "text-red-700"
            }`}
          />
          <div>
            <p className="font-semibold text-sm">Límite del plan alcanzado</p>
            {canUpgradePlan ? (
              <p className="text-sm leading-tight opacity-90">
                Has alcanzado el máximo de productos permitidos por tu plan
                actual (<b>{usedProducts}</b> de <b>{maxProducts}</b>).{" "}
                <Link
                  href="/billing"
                  className="underline font-medium hover:text-amber-900"
                >
                  Actualiza tu plan
                </Link>{" "}
                para crear más productos.
              </p>
            ) : (
              <p className="text-sm leading-tight opacity-90">
                Has alcanzado el máximo de productos permitidos por el plan
                actual (<b>{usedProducts}</b> de <b>{maxProducts}</b>). Contacta
                al <b>propietario</b> para actualizar el plan si deseas crear
                más productos.
              </p>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
        <HeaderSection
          title="Productos"
          description="Gestiona los productos activos de la tienda."
        />
        <ProductDialog storeId={store_id}>
          <Button size="sm" disabled={hasReachedLimit}>
            + Crear producto
          </Button>
        </ProductDialog>
      </div>

      <div className="space-y-6">
        <ProductFilters
          initialValues={{
            search: p_search ?? "",
            productId: p_product_id ?? "",
            sku: p_sku ?? "",
            status: p_status ?? "",
            limit: p_limit,
            page: p_page,
          }}
        />
        {hasProducts ? (
          <DataTable columns={columns} data={products} />
        ) : hasActiveFilters ? (
          // 👇 Si hay filtros, mostrar la tabla vacía con mensaje interno
          <DataTable columns={columns} data={[]} />
        ) : (
          // 👇 Si no hay filtros, mostrar estado vacío completo
          <Empty>
            <EmptyHeader>
              <EmptyTitle>No hay productos</EmptyTitle>
              <EmptyDescription>
                Actualmente no tienes productos en el inventario. Comienza
                creando uno nuevo.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <ProductDialog storeId={store_id}>
                <Button disabled={hasReachedLimit}>+ Crear producto</Button>
              </ProductDialog>
            </EmptyContent>
          </Empty>
        )}
      </div>
    </div>
  );
}
