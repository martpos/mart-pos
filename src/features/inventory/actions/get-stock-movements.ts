"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export interface StockMovements {
  id: string;
  store_id: string;
  product_id: string;
  date: string;
  type: string;
  quantity: number;
  unit_cost: null;
  reason: string;
  ref_table: string;
  ref_id: string;
  created_by: string;
  created_at: string;
  movement_timezone: string | null;
  total_count: number;
}

interface getStockMovementsActionProps {
  store_id: string;
  environment: "sandbox" | "production";
  type: "all" | "in" | "out" | "adjust";
  product_id: string | null;
  min_qty: number | null;
  max_qty: number | null;
  limit: number;
  offset: number;
}

const defaultProps: getStockMovementsActionProps = {
  limit: 20,
  max_qty: null,
  min_qty: null,
  offset: 1,
  product_id: null,
  store_id: "",
  environment: "sandbox",
  type: "all",
};

export const getStockMovementsAction = async ({
  store_id,
  environment,
  product_id,
  limit,
  max_qty,
  min_qty,
  offset,
  type,
}: getStockMovementsActionProps = defaultProps): Promise<{
  error: PostgrestError | null;
  data: StockMovements[] | null;
}> => {
  const supabase = await createServer();

  const { data, error } = await supabase.rpc("get_stock_movements", {
    p_store_id: store_id,
    p_environment: environment,
    p_type: type === "all" ? null : type,
    p_from_date: null,
    p_to_date: null,
    p_product_id: product_id || null,
    p_min_qty: min_qty ? Number(min_qty) : null,
    p_max_qty: max_qty ? Number(max_qty) : null,
    p_limit: limit,
    p_offset: offset,
  });

  if (error) {
    return {
      error,
      data: null,
    };
  }

  return {
    error: null,
    data: data || [],
  };
};
