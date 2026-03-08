"use server";

import { createServer } from "@/lib/supabase/server";
import {
  BillingInvoiceItem,
  BillingTierRpcResult,
  MySubscriptionRpcResult,
  PlanUsageRpcResult,
} from "@/lib/billing/types";
import { stripe } from "@/lib/billing/stripe";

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

function mapStripeInvoiceStatus(
  status: string | null,
): BillingInvoiceItem["status"] {
  if (status === "paid") return "paid";
  if (status === "void") return "void";
  return "open";
}

function formatInvoiceAmount(amountCents: number, currency: string | null) {
  const normalizedCurrency = (currency || "USD").toUpperCase();
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: normalizedCurrency,
    }).format((amountCents || 0) / 100);
  } catch {
    return `${((amountCents || 0) / 100).toFixed(2)} ${normalizedCurrency}`;
  }
}

export async function getStripeInvoicesAction(employeeId: string): Promise<{
  data: BillingInvoiceItem[];
  error: string | null;
}> {
  const supabase = await createServer();
  const { data: subscriptionData, error: subscriptionError } =
    await supabase.rpc("get_my_subscription", {
      p_employee_id: employeeId,
      p_environment: "test",
      p_include_stripe_ids: true,
    });

  if (subscriptionError) {
    return { data: [], error: subscriptionError.message };
  }

  const payload = (subscriptionData as MySubscriptionRpcResult | null) ?? null;
  const customerId = payload?.subscription?.provider_customer_id ?? null;

  if (!customerId) {
    return { data: [], error: null };
  }

  try {
    const stripeInvoices = await stripe.invoices.list({
      customer: customerId,
      limit: 30,
    });

    const invoices: BillingInvoiceItem[] = stripeInvoices.data.map(
      (invoice) => {
        const firstLine = invoice.lines?.data?.[0];
        return {
          id: invoice.id,
          date: new Date(invoice.created * 1000).toISOString().slice(0, 10),
          amount: formatInvoiceAmount(invoice.total ?? 0, invoice.currency),
          status: mapStripeInvoiceStatus(invoice.status),
          invoiceUrl:
            invoice.invoice_pdf || invoice.hosted_invoice_url || undefined,
          description:
            firstLine?.description ||
            invoice.description ||
            `Invoice ${invoice.number || invoice.id}`,
        };
      },
    );

    return { data: invoices, error: null };
  } catch (error) {
    return {
      data: [],
      error: error instanceof Error ? error.message : "Unable to load invoices",
    };
  }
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
