export interface MySubscriptionRpcResult {
  business_id: string;
  subscription: {
    id: string | null;
    account_id: string;
    status: string;
    environment: string | null;
    provider: string | null;
    provider_customer_id?: string | null;
    provider_subscription_id?: string | null;
    currency?: string | null;
    trial_start: string | null;
    trial_end: string | null;
    trial_used: boolean;
    current_period_start: string | null;
    current_period_end: string | null;
    cancel_at_period_end: boolean;
    cancel_at: string | null;
    canceled_at: string | null;
    previous?: {
      billing_tier_id: string | null;
      status: string | null;
      period_end: string | null;
      changed_at: string | null;
    };
  };
  tier: {
    id: string;
    code: string;
    name: string;
    description: string | null;
    billing_interval: string | null;
    entitlements: Record<string, unknown> | null;
    price: Record<string, unknown> | null;
    country: string;
    currency: string;
    is_contact_sales: boolean;
  };
}

export interface PlanUsageRpcResult {
  business_id: string;
  month_start: string;
  month_end: string;
  tier: {
    id: string;
    code: string;
    status: string;
  };
  usage: {
    stores: number;
    registers: number;
    employees: number;
    customers: number;
    categories: number | null;
    products: number | null;
    sales_per_month: number;
  };
  limits: Record<string, number | null>;
  overages: {
    stores: boolean;
    registers: boolean;
    employees: boolean;
    customers: boolean;
    categories: boolean;
    products: boolean;
    sales_per_month: boolean;
  };
}

export interface BillingTierRpcResult {
  id: string;
  code: string;
  name: string;
  description: string | null;
  billing_interval: string | null;
  entitlements: Record<string, unknown> | null;
  price: Record<string, unknown> | null;
  is_contact_sales: boolean;
  is_active: boolean;
  stripe: {
    environment: "test" | "live";
    product_id: string | null;
    price_id: string | null;
  } | null;
}

export interface BillingInvoiceItem {
  id: string;
  date: string;
  amount: string;
  status: "paid" | "refunded" | "open" | "void";
  invoiceUrl?: string;
  description?: string;
}
