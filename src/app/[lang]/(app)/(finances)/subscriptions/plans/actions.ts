"use server";

import { getSiteConfig } from "@/lib/get-site-config";
import { MySubscriptionRpcResult } from "@/lib/billing/types";
import { stripe } from "@/lib/stripe";
import { createServer } from "@/lib/supabase/server";
import { redirect, RedirectType } from "next/navigation";

export async function createPlanCheckoutSession(formData: FormData) {
  const priceId = formData.get("priceId") as string | null;
  const lang = (formData.get("lang") as string | null) || "es";
  const employeeId = formData.get("employeeId") as string | null;

  if (!priceId) {
    throw new Error("Missing priceId");
  }
  if (!employeeId) {
    throw new Error("Missing employeeId");
  }

  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("User not authenticated");
  }

  const { data: subscriptionData, error: subscriptionError } =
    await supabase.rpc("get_my_subscription", {
      p_employee_id: employeeId,
      p_environment: "test",
      p_include_stripe_ids: true, // pon false si no necesitas price_id/product_id
    });

  if (subscriptionError) {
    throw new Error(
      subscriptionError.message || "Unable to load subscription context",
    );
  }

  const subscriptionPayload =
    subscriptionData as MySubscriptionRpcResult | null;
  const customerId =
    subscriptionPayload?.subscription?.provider_customer_id ?? null;
  if (!customerId) {
    throw new Error("No Stripe customer found in get_my_subscription");
  }

  const siteConfig = getSiteConfig(lang);
  const successPath = `/${lang}/subscriptions/plans?status=success`;
  const cancelPath = `/${lang}/subscriptions/plans?status=cancel`;
  const baseMetadata = {
    user_auth_id: user.id,
    business_id: subscriptionPayload?.business_id || null,
  };

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    payment_method_types: ["card"],
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${siteConfig.url}${successPath}`,
    cancel_url: `${siteConfig.url}${cancelPath}`,
    metadata: baseMetadata,
    subscription_data: {
      metadata: baseMetadata,
    },
  });

  if (!session.url) {
    throw new Error("Checkout URL was not generated");
  }

  redirect(session.url, RedirectType.replace);
}
