"use server";

import { siteConfig } from "@/lib/site-config/site-config-es";
import { stripe } from "@/lib/stripe";
import { createServer } from "@/lib/supabase/server";
import { redirect, RedirectType } from "next/navigation";

export async function cancelSubscription() {
  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Usuario no autenticado");

  const { data: activeSub, error } = await supabase.rpc("get_subscription", {
    use_test_mode: process.env.SUPABASE_TEST_MODE || false,
  });

  if (error || !activeSub?.length) {
    throw new Error("No se encontró una suscripción activa para cancelar");
  }

  const subscription = activeSub[0];
  const stripeSubId = subscription?.provider_subscription_id;

  if (!stripeSubId) {
    throw new Error("No existe una suscripción válida en Stripe");
  }

  await stripe.subscriptions.update(stripeSubId, {
    cancel_at_period_end: true,
  });

  return redirect(
    `${siteConfig.url}/billing?status=canceled`,
    RedirectType.push
  );
}

export async function createCheckoutSession(formData: FormData) {
  const priceId = formData.get("priceId") as string;
  if (!priceId) throw new Error("❌ Falta priceId");

  // 🧠 1️⃣ Autenticación Supabase
  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Usuario no autenticado");

  // 🧠 2️⃣ Obtener o crear cliente en Stripe
  const { data: info, error } = await supabase
    .rpc("get_or_create_stripe_customer")
    .select("provider_customer_id, user_email, user_id, business_id")
    .single();

  if (error || !info)
    throw new Error("No se pudo obtener el negocio o usuario");

  const businessId = info.business_id;
  let customerId = info.provider_customer_id;

  // 🧾 Crear cliente si no existe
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
      throw new Error("Error al guardar cliente en Supabase");
    }
  }

  // 🧠 3️⃣ Obtener la suscripción actual
  const { data: subscription } = await supabase
    .rpc("get_subscription", {
      use_test_mode: process.env.SUPABASE_TEST_MODE || false,
    })
    .select("*")
    .single();

  const customer = await stripe.customers.retrieve(customerId);

  const defaultPaymentId =
    (customer as any).invoice_settings?.default_payment_method ||
    (customer as any).default_source;

  const paymentMethods = await stripe.paymentMethods.list({
    customer: customerId,
    type: "card",
  });

  const hasPaymentMethod =
    Boolean(defaultPaymentId) || paymentMethods.data.length > 0;

  if (
    subscription?.provider_subscription_id &&
    subscription?.provider_subscription_item_id &&
    subscription?.status === "active"
  ) {
    if (!hasPaymentMethod) {
      const setupSession = await stripe.checkout.sessions.create({
        mode: "setup",
        payment_method_types: ["card"],
        customer: customerId,
        success_url: `${siteConfig.url}/billing?status=setup-success`,
        cancel_url: `${siteConfig.url}/billing?status=setup-cancel`,
        metadata: { business_id: businessId },
      });

      return redirect(setupSession.url!, RedirectType.replace);
    }

    const data = await stripe.subscriptions.update(
      subscription.provider_subscription_id,
      {
        cancel_at_period_end: false,
        proration_behavior: "create_prorations",
        items: [
          {
            id: subscription.provider_subscription_item_id,
            price: priceId,
          },
        ],
        metadata: { business_id: businessId },
      }
    );

    return data.status === "active";
  }

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    payment_method_types: ["card"],
    customer: customerId,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${siteConfig.url}/billing?status=success`,
    cancel_url: `${siteConfig.url}/billing?status=cancel`,
    metadata: { business_id: businessId },
  });

  return redirect(session.url!, RedirectType.replace);
}

export async function getInvoices() {
  const supabase = await createServer();

  const { data: subscription, error } = await supabase
    .rpc("get_subscription", {
      use_test_mode: process.env.SUPABASE_TEST_MODE || false,
    })
    .select("*")
    .single();

  if (error || !subscription?.provider_customer_id) {
    return null;
  }

  const invoices = await stripe.invoices.list({
    customer: subscription.provider_customer_id,
    limit: 10,
  });

  return invoices.data.map((inv) => ({
    id: inv.id,
    amount_paid: (inv.amount_paid ?? 0) / 100,
    currency: inv.currency?.toUpperCase(),
    status: inv.status,
    hosted_invoice_url: inv.hosted_invoice_url,
    invoice_pdf: inv.invoice_pdf,
    created: inv.created ? new Date(inv.created * 1000).toISOString() : null,
  }));
}

export async function getActivePlan() {
  const supabase = await createServer();
  const { data, error } = await supabase.rpc("get_subscription", {
    use_test_mode: process.env.SUPABASE_TEST_MODE || false,
  });

  if (error) {
    const message = error.message || "Error desconocido al obtener el plan";
    if (message.includes("ACCESS_DENIED")) {
      return {
        error: "ACCESS_DENIED",
        message: "No tienes permiso para ver la información del plan.",
      };
    }
    if (message.includes("EMPLOYEE_NOT_FOUND")) {
      return {
        error: "EMPLOYEE_NOT_FOUND",
        message: "No se encontró tu usuario asociado a ningún negocio activo.",
      };
    }
    return { error: "UNKNOWN", message };
  }

  if (!data || data.length === 0) {
    return { error: "NO_PLAN", message: "No hay ninguna suscripción activa." };
  }

  return { data: data[0] };
}

export async function getPlanUsage() {
  const supabase = await createServer();
  const { data, error } = await supabase.rpc("get_plan_usage");

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data ?? null, error: null };
}
