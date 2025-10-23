import { createServer } from "@/lib/supabase/server";
import { DataTable } from "./_components/data-table";
import StockFilters from "./_components/stock-filters";
import { columns } from "./_components/columns";
import { HeaderSection } from "../components/header-section";

export default async function StockPage({
  searchParams,
  params,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>;
  params: Promise<{ id: string }>;
}) {
  const { id: storeId } = await params;
  const searchParamsResolved = await searchParams;

  const supabase = await createServer();

  const type = searchParamsResolved.type || null;
  const from = searchParamsResolved.start || null;
  const to = searchParamsResolved.end || null;
  const productId = searchParamsResolved.productId || null;
  const minQty = searchParamsResolved.minQty || null;
  const maxQty = searchParamsResolved.maxQty || null;
  const limit = Number(searchParamsResolved.limit) || 10;
  const offset = Number(searchParamsResolved.offset) || 0;

  if (!storeId) {
    return (
      <div className="p-6 text-center text-gray-500">
        ⚠️ Debes seleccionar una tienda para ver movimientos de stock.
      </div>
    );
  }

  const { data, error } = await supabase.rpc("get_stock_movements", {
    p_store_id: storeId,
    p_type: type,
    p_from_date: from,
    p_to_date: to,
    p_product_id: productId,
    p_min_qty: minQty ? Number(minQty) : null,
    p_max_qty: maxQty ? Number(maxQty) : null,
    p_limit: limit,
    p_offset: offset,
  });

  if (error) {
    return (
      <div className="p-6 text-center text-red-600">
        Error al cargar movimientos de stock: {error.message}
      </div>
    );
  }

  const totalCount = data?.[0]?.total_count || 0;
  const records = data || [];

  return (
    <div className="flex flex-col w-full gap-6">
      <HeaderSection
        title="Movimientos de Stock"
        description="Visualiza y gestiona los movimientos de stock de la tienda."
      />

      <StockFilters
        initialType={type || ""}
        initialStart={from || ""}
        initialEnd={to || ""}
        initialProductId={productId || ""}
        storeId={storeId}
      />

      <DataTable columns={columns} data={records} totalCount={totalCount} />
    </div>
  );
}
