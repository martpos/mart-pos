"use server";

import { getPlans } from "@/lib/getPlans";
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
  const confirmChange = formData.get("confirmChange") === "true";
  const isDowngrade = formData.get("isDowngrade") === "true";

  if (!priceId) throw new Error("❌ Falta priceId");

  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Usuario no autenticado");

  const { data: info, error } = await supabase
    .rpc("get_or_create_stripe_customer")
    .select("provider_customer_id, user_email, user_id, business_id")
    .single();
  if (error || !info)
    throw new Error("No se pudo obtener el negocio o usuario");

  const businessId = info.business_id;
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
      throw new Error("Error al guardar cliente en Supabase");
    }
  }

  const { data: subscription, error: subError } = await supabase
    .rpc("get_subscription", {
      use_test_mode: process.env.SUPABASE_TEST_MODE || false,
    })
    .select("*")
    .single();

  if (subError) {
    console.error("Error obteniendo suscripción:", subError);
    throw new Error("No se pudo obtener la suscripción actual");
  }

  if (subscription?.last_changed_at) {
    const lastChange = new Date(subscription.last_changed_at);
    const now = new Date();

    const sameMonth =
      lastChange.getMonth() === now.getMonth() &&
      lastChange.getFullYear() === now.getFullYear();

    const totalChanges = Number(subscription?.monthly_changes ?? 1);

    if (sameMonth && totalChanges >= 3) {
      throw new Error(
        "Ya realizaste 3 cambios de plan este mes. No puedes realizar más cambios hasta el próximo mes."
      );
    }
  }

  if (subscription?.last_changed_at && isDowngrade) {
    const lastChange = new Date(subscription.last_changed_at);
    const now = new Date();
    const daysSinceChange = Math.floor(
      (now.getTime() - lastChange.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysSinceChange < 15) {
      throw new Error(
        `Solo puedes hacer un downgrade cada 15 días. Han pasado ${daysSinceChange} días desde el último cambio.`
      );
    }
  }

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
    if (isDowngrade) {
      await stripe.subscriptions.update(subscription.provider_subscription_id, {
        cancel_at_period_end: false,
        metadata: {
          business_id: businessId,
          pending_downgrade_to: priceId,
          requested_downgrade_at: new Date().toISOString(),
        },
      });

      return {
        message:
          "Tu cambio a un plan inferior se aplicará al final de tu ciclo actual.",
      };
    }

    if (!confirmChange) {
      const preview = await stripe.invoices.createPreview({
        customer: customerId,
        subscription: subscription.provider_subscription_id,
        subscription_details: {
          items: [
            { id: subscription.provider_subscription_item_id, deleted: true },
            { price: priceId, quantity: 1 },
          ],
        },
      });

      return {
        preview: {
          amount_due: preview.amount_due,
          currency: preview.currency,
          lines: preview.lines.data.map((line) => ({
            description: line.description,
            amount: line.amount,
            period: line.period,
          })),
        },
      };
    }

    const plan = getPlans().find(
      (p) =>
        p.stripe_price_id === priceId || p.stripe_yearly_price_id === priceId
    );

    if (!hasPaymentMethod) {
      const setupSession = await stripe.checkout.sessions.create({
        mode: "setup",
        customer: customerId,
        payment_method_types: ["card"],
        success_url: `${siteConfig.url}/billing/payment-method?status=success&plan=${plan?.name}`,
        cancel_url: `${siteConfig.url}/billing/payment-method?status=cancel&plan=${plan?.name}`,
        metadata: { business_id: businessId },
        setup_intent_data: {
          metadata: { business_id: businessId },
        },
      });

      return redirect(setupSession.url!, RedirectType.replace);
    }

    const updated = await stripe.subscriptions.update(
      subscription.provider_subscription_id,
      {
        cancel_at_period_end: false,
        proration_behavior: "create_prorations",
        billing_cycle_anchor: "now",
        items: [
          {
            id: subscription.provider_subscription_item_id,
            price: priceId,
          },
        ],
        metadata: {
          business_id: businessId,
          changed_at: new Date().toISOString(),
          change_type: "upgrade",
        },
      }
    );

    if (updated.latest_invoice) {
      const invoice = await stripe.invoices.retrieve(
        updated.latest_invoice as string
      );
      if (invoice.status === "open" && invoice.hosted_invoice_url) {
        return redirect(invoice.hosted_invoice_url, RedirectType.replace);
      }
    }

    return null;
  }

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    payment_method_types: ["card"],
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${siteConfig.url}/billing?status=success`,
    cancel_url: `${siteConfig.url}/billing?status=cancel`,
    metadata: { business_id: businessId },
    payment_method_collection: hasPaymentMethod ? "if_required" : "always",
    subscription_data: {
      metadata: { business_id: businessId },
    },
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

export async function getUpcomingInvoice() {
  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: info } = await supabase
    .rpc("get_or_create_stripe_customer")
    .select("provider_customer_id")
    .single();

  if (!info?.provider_customer_id) return null;

  try {
    const subscriptions = await stripe.subscriptions.list({
      customer: info.provider_customer_id,
      status: "active",
      limit: 1,
    });

    const subscription = subscriptions.data[0];
    if (!subscription) {
      console.log("No active subscription found for this customer");
      return null;
    }

    const preview = await stripe.invoices.createPreview({
      customer: info.provider_customer_id,
      subscription: subscription.id,
    });

    if (!preview?.lines?.data?.length) return null;

    return {
      amount_due: preview.amount_due,
      currency: preview.currency,
      next_payment_attempt: preview.next_payment_attempt,
      lines: preview.lines.data.map((line) => {
        const item = line as any;
        return {
          id: item.id,
          description:
            item.description ||
            item.price?.nickname ||
            item.plan?.nickname ||
            "Servicio",
          amount: item.amount,
        };
      }),
    };
  } catch (error: any) {
    if (error.code === "invoice_upcoming_none") return null;
    console.error("Error obteniendo próxima factura:", error);
    return null;
  }
}
