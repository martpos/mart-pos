import { createServer } from "@/lib/supabase/server";
import { DataTable } from "./_components/DataTable";
import StockFilters from "./_components/StockFilters";
import { columns } from "./_components/columns";

export default async function StockPage({
  searchParams,
  params,
}: {
  searchParams: { [key: string]: string | undefined };
  params: { id: string };
}) {
  const { id: storeId } = params;

  const supabase = await createServer();

  const type = searchParams.type || null;
  const from = searchParams.start || null;
  const to = searchParams.end || null;
  const productId = searchParams.productId || null;
  const minQty = searchParams.minQty || null;
  const maxQty = searchParams.maxQty || null;
  const limit = Number(searchParams.limit) || 10;
  const offset = Number(searchParams.offset) || 0;

  if (!storeId) {
    return (
      <div className="p-6 text-center text-gray-500">
        ⚠️ Debes seleccionar una tienda para ver movimientos de stock.
      </div>
    );
  }

  // 🚀 Llamada al RPC con paginación real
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
    console.error(error);
    return (
      <div className="p-6 text-center text-red-600">
        Error al cargar movimientos de stock: {error.message}
      </div>
    );
  }

  // 🧮 Calcular conteo total y datos
  const totalCount = data?.[0]?.total_count || 0;
  const records = data || [];

  return (
    <div className="flex flex-col w-full gap-6">
      <h1 className="text-2xl font-semibold">Movimientos de Stock</h1>

      {/* Filtros */}
      <StockFilters
        initialType={type || ""}
        initialStart={from || ""}
        initialEnd={to || ""}
        initialProductId={productId || ""}
        storeId={storeId}
      />

      {/* Tabla */}
      <DataTable columns={columns} data={records} totalCount={totalCount} />
    </div>
  );
}
