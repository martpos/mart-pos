"use server";

import { createServer } from "@/lib/supabase/server";
import {
  BillingTierRpcResult,
  MySubscriptionRpcResult,
  PlanUsageRpcResult,
} from "@/lib/billing/types";

export async function getMySubscriptionAction(employeeId: string): Promise<{
  data: MySubscriptionRpcResult | null;
  error: string | null;
}> {
  const supabase = await createServer();
  const { data, error } = await supabase.rpc("get_my_subscription", {
    p_employee_id: employeeId,
    p_environment: "test",
    p_include_stripe_ids: true, // pon false si no necesitas price_id/product_id
  });

  if (error) {
    return { data: null, error: error.message };
  }

  return {
    data: (data as MySubscriptionRpcResult | null) ?? null,
    error: null,
  };
}

export async function getPlanUsageByEmployeeAction(
  employeeId: string,
): Promise<{
  data: PlanUsageRpcResult | null;
  error: string | null;
}> {
  const supabase = await createServer();
  const { data, error } = await supabase.rpc("get_plan_usage", {
    p_employee_id: employeeId,
  });

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: (data as PlanUsageRpcResult | null) ?? null, error: null };
}

export async function getBillingTiersAction(countryCode: string): Promise<{
  data: BillingTierRpcResult[];
  error: string | null;
}> {
  const normalizedCountry = (countryCode || "US").toUpperCase();
  const useTestMode =
    String(process.env.SUPABASE_TEST_MODE).toLowerCase() === "true";
  const stripeEnv = process.env.NEXT_PUBLIC_STRIPE_ENV?.trim().toLowerCase();
  const environment = useTestMode || stripeEnv === "test" ? "test" : "live";
  const supabase = await createServer();
  const { data, error } = await supabase.rpc("get_billing_tiers", {
    p_country_code: normalizedCountry,
    p_include_stripe_ids: true,
    p_environment: environment,
  });

  console.log(data);

  if (error) {
    return { data: [], error: error.message };
  }

  return { data: (data as BillingTierRpcResult[] | null) ?? [], error: null };
}
