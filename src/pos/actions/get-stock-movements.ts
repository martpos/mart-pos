"use server";

import { createServer } from "@/lib/supabase/server";
import { cache } from "react";

interface getStockMovementsActionProps {
  store_id: string;
  type: "all" | "in" | "out" | "adjust";
  from_date: string | null;
  to_date: string | null;
  product_id: string | null;
  min_qty: number | null;
  max_qty: number | null;
  limit: number;
  offset: number;
}

const defaultProps: getStockMovementsActionProps = {
  from_date: null,
  limit: 20,
  max_qty: null,
  min_qty: null,
  offset: 1,
  product_id: null,
  store_id: "",
  to_date: null,
  type: "all",
};

export const getStockMovementsAction = cache(
  async ({
    store_id,
    product_id,
    from_date,
    limit,
    max_qty,
    min_qty,
    offset,
    to_date,
    type,
  }: getStockMovementsActionProps = defaultProps) => {
    const supabase = await createServer();

    const { data, error } = await supabase.rpc("get_stock_movements", {
      p_store_id: store_id,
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
      console.log(error);
      return {
        error,
        data: null,
      };
    }

    return {
      error: null,
      data: data || [],
    };
  },
);
