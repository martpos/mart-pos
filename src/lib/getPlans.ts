import { basePlans } from "@/data/plans";
import { STRIPE_IDS } from "@/data/stripe-ids";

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

export const getPlans = (): Plan[] =>
  basePlans.map((plan) => ({
    ...plan,
    ...STRIPE_IDS[plan.name],
  }));
