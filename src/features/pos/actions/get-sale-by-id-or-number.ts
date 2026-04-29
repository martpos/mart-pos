"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export interface GetSaleByIdOrNumberInput {
  store_id: string;
  environment: "sandbox" | "production";
  actor_employee_id: string;
  sale_id?: string | null;
  sale_number?: number | null;
}

function normalizeSaleDetailPayload(data: any) {
  if (!data || typeof data !== "object") return data;

  const topLevelFiscalUid = data.fiscal_uid ?? data.cufe ?? null;
  const fiscal =
    data.fiscal && typeof data.fiscal === "object"
      ? {
          ...data.fiscal,
          fiscal_uid:
            data.fiscal.fiscal_uid ?? data.fiscal.cufe ?? topLevelFiscalUid,
        }
      : data.fiscal;

  return {
    ...data,
    fiscal_uid: topLevelFiscalUid,
    fiscal,
  };
}

export async function getSaleByIdOrNumberAction(
  input: GetSaleByIdOrNumberInput,
): Promise<{ error: PostgrestError | null; data: any | null }> {
  const supabase = await createServer();

  const { data, error } = await supabase.rpc("get_sale_by_id_or_number", {
    p_store_id: input.store_id,
    p_environment: input.environment,
    p_sale_id: input.sale_id ?? null,
    p_sale_number: input.sale_number ?? null,
    p_actor_employee_id: input.actor_employee_id,
  });

  if (error) return { error, data: null };
  return { error: null, data: normalizeSaleDetailPayload(data ?? null) };
}
