import { basePlans } from "@/data/plans";
import { STRIPE_IDS } from "@/data/stripe-ids";

type BillingCycle = "monthly" | "yearly" | "both";
type PlanScope = "all" | "core";

export type Plan = {
  id: string;
  name: string;
  description: string;
  monthly_price: number;
  yearly_price: number;
  stripe_price_id: string | null;
  stripe_yearly_price_id: string | null;
  stripe_product_id: string | null;
  max_stores: number | null;
  max_cash_registers: number | null;
  max_employees: number | null;
  max_categories: number | null;
  max_products: number | null;
  max_stock_movements: number | null;
  max_sales_per_month: number | null;
  support_level: string;
  employee_photo: boolean;
  product_image: boolean;
  employee_cards: boolean;
  watermark_free_receipts: boolean;
} & {
  [key: string]: string | number | boolean | null | undefined;
};

const attachStripe = (plan: any, billing: BillingCycle): Plan => {
  const stripe = STRIPE_IDS[plan.name] ?? {
    stripe_product_id: null,
    stripe_price_id: null,
    stripe_yearly_price_id: null,
  };

  return {
    ...plan,
    stripe_product_id: stripe.stripe_product_id,
    stripe_price_id: billing === "yearly" ? null : stripe.stripe_price_id,
    stripe_yearly_price_id:
      billing === "monthly" ? null : stripe.stripe_yearly_price_id,
  };
};

export const getPlans = (
  scope: PlanScope = "all",
  billing: BillingCycle = "both"
): Plan[] => {
  if (scope !== "core") {
    return basePlans.map((p) => attachStripe(p, billing));
  }

  const freePlan = basePlans.find((p) => p.name === "free");

  const proPlans = basePlans.filter(
    (p) => p.name === "pro" || p.name === "pro_co"
  );

  const result = [
    ...(freePlan ? [attachStripe(freePlan, billing)] : []),
    ...proPlans.map((p) => attachStripe(p, billing)),
  ];

  return result;
};
