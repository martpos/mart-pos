"use server";

import { createServer } from "@/lib/supabase/server";
import { stripe } from "./lib/stripe";
import { getPlans } from "@/lib/getPlans";

export async function createTrialSubscription() {
  const supabase = await createServer();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("No estás autenticado.");

  const { data: sub, error: errSub } = await supabase
    .rpc("get_subscription", {
      use_test_mode: process.env.SUPABASE_TEST_MODE || false,
    })
    .select("trial_end, trial_start")
    .single();

  if (errSub || (sub && sub.trial_end !== null && sub.trial_start !== null)) {
    throw new Error("Ya has provado tu prueva gratuita");
  }

  const { data: info, error } = await supabase
    .rpc("get_or_create_stripe_customer")
    .select("provider_customer_id, user_email, user_id, business_id")
    .single();

  if (error || !info)
    throw new Error("No se pudo obtener el cliente desde Supabase");

  let customerId = info.provider_customer_id;

  if (!customerId) {
    const customer = await stripe.customers.create({
      email: info.user_email,
      metadata: {
        user_auth_id: info.user_id,
        business_id: info.business_id,
      },
    });

    customerId = customer.id;

    const { error: rpcError } = await supabase.rpc(
      "upsert_stripe_subscription",
      {
        p_provider: "stripe",
        p_provider_customer_id: customer.id,
        p_status: "incomplete",
      }
    );

    if (rpcError) {
      console.log("Error guardando cliente en Supabase:", rpcError);
    }
  }

  const plans = getPlans();
  const planPro = plans.find((p) => p.name === "pro");

  if (!planPro)
    throw new Error("No se encontró el plan PRO en la configuración.");

  const PLAN_PRO_PRICE_ID = planPro.stripe_price_id;
  const PLAN_PRO_ID = planPro.id;

  if (!PLAN_PRO_PRICE_ID)
    throw new Error("El plan PRO no tiene price_id configurado.");

  // const trialEnd14Days = Math.floor(Date.now() / 1000) + 14 * 24 * 60 * 60;
  // const trialEnd1Day = Math.floor(Date.now() / 1000) + 60;
  const trialEnd = Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60;

  const subscription = await stripe.subscriptions.create({
    customer: customerId,
    items: [{ price: PLAN_PRO_PRICE_ID }],
    trial_end: trialEnd,
    cancel_at: trialEnd,
    payment_behavior: "default_incomplete",
    collection_method: "charge_automatically",
    metadata: {
      user_auth_id: info.user_id,
      business_id: info.business_id,
    },
  });

  const item = subscription.items.data[0];
  const { error: upsertError } = await supabase.rpc(
    "upsert_subscription_stripe",
    {
      p_business_id: info.business_id,
      p_canceled_at: subscription.cancel_at
        ? new Date(subscription.cancel_at * 1000).toISOString()
        : null,
      p_current_period_end: new Date(
        item.current_period_end * 1000
      ).toISOString(),
      p_current_period_start: new Date(
        item.current_period_start * 1000
      ).toISOString(),
      p_plan_id: PLAN_PRO_ID,
      p_provider: "stripe",
      p_provider_customer_id: customerId,
      p_provider_price_id: item.price.id,
      p_provider_product_id: item.price.product,
      p_provider_subscription_id: subscription.id,
      p_provider_subscription_item_id: item.id,
      p_status: "trialing",
      p_trial_end: subscription.trial_end
        ? new Date(subscription.trial_end * 1000).toISOString()
        : null,
      p_trial_start: subscription.trial_start
        ? new Date(subscription.trial_start * 1000).toISOString()
        : null,
    }
  );

  if (upsertError) {
    console.log("Error guardando suscripción:", upsertError);
  }

  return {
    success: true,
    message: "Suscripción trial creada sin tarjeta",
    subscription_id: subscription.id,
    customer_id: customerId,
  };
}
