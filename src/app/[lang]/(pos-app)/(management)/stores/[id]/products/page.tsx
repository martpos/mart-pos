import { Button } from "@/components/ui/button";
import { createServer } from "@/lib/supabase/server";
import ProductDialog from "./_components/create-product-modal";
import { DataTable } from "./_components/data-table";
import { columns } from "./_components/columns";

export default async function ProductsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const supabase = await createServer();
  const { id: store_id } = await params;

  const { data: products, error } = await supabase
    .from("products")
    .select(
      "id, name, sku, barcode, price, cost, status, created_at, updated_at"
    )
    .eq("store_id", store_id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error(error);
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
      <DataTable columns={columns} data={products ?? []} />
    </div>
  );
}
