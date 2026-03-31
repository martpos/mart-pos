"use server";

import { createServer } from "@/lib/supabase/server";
import { PostgrestError } from "@supabase/supabase-js";

export type StoreBusinessOverviewEnvironmentSummary = {
  product_count: number;
  sale_count: number;
  customer_count: number;
  cash_register_count: number;
  open_cash_session_count: number;
  last_product_at: string | null;
  last_sale_at: string | null;
  has_created_product: boolean;
  has_completed_sale: boolean;
  team_setup_unlocked: boolean;
  sales_history_unlocked: boolean;
};

export type StoreBusinessOverview = {
  store_id: string;
  basic_profile_completed: boolean;
  recommended_environment: "sandbox" | "live";
  can_switch_to_live: boolean;
  sandbox: StoreBusinessOverviewEnvironmentSummary;
  live: StoreBusinessOverviewEnvironmentSummary;
};

export const getStoreBusinessOverviewAction = async (
  storeId: string,
): Promise<{
  error: PostgrestError | null;
  data: StoreBusinessOverview | null;
}> => {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc("get_store_business_overview", {
      p_store_id: storeId,
    });

    return {
      error,
      data: (data as StoreBusinessOverview | null) ?? null,
    };
  } catch (error: any) {
    return { error, data: null };
  }
};
