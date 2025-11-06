export const runtime = "nodejs";
export const dynamic = "force-dynamic";
import { getPlans } from "@/lib/getPlans";
import { createServiceSupabase } from "@/lib/supabase/service";
import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

export async function POST(req: NextRequest) {
  const supabase = createServiceSupabase();
  const sig = req.headers.get("stripe-signature");
  const body = await req.text();

  const stripe = new Stripe(
    process.env.NODE_ENV === "production"
      ? process.env.STRIPE_SECRET_KEY!
      : process.env.STRIPE_SECRET_TEST_KEY!
  );

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig!,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: any) {
    console.log("❌ Invalid signature:", err.message);
    return new NextResponse(`Webhook Error: ${err.message}`, { status: 400 });
  }

  const data = event.data.object as any;
  const eventType = event.type;

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;

    if (session.mode === "setup" && session.setup_intent) {
      const setupIntent = await stripe.setupIntents.retrieve(
        session.setup_intent as string
      );

      if (setupIntent.payment_method && setupIntent.customer) {
        await stripe.customers.update(setupIntent.customer as string, {
          invoice_settings: {
            default_payment_method: setupIntent.payment_method as string,
          },
        });
        console.log(
          `✅ Tarjeta guardada y establecida como default para cliente ${setupIntent.customer}`
        );
      }
    }

    if (session.mode === "subscription" && session.subscription) {
      const subscription = await stripe.subscriptions.retrieve(
        session.subscription as string,
        { expand: ["default_payment_method", "latest_invoice.payment_intent"] }
      );

      const paymentMethodId =
        (subscription.default_payment_method as any)?.id ||
        (subscription.latest_invoice as any)?.payment_intent?.payment_method;

      if (paymentMethodId && subscription.customer) {
        await stripe.customers.update(subscription.customer as string, {
          invoice_settings: {
            default_payment_method: paymentMethodId,
          },
        });
        console.log(
          `✅ Método de pago ${paymentMethodId} asignado como default al crear suscripción para cliente ${subscription.customer}`
        );
      }
    }
  }

  try {
    switch (eventType) {
      case "customer.subscription.created": {
        const sub = data;

        if (sub.status === "trialing") {
          break;
        }
        const item = sub.items?.data?.[0];
        if (!item) break;

        const priceId = item.price?.id;
        const productId = item.price?.product;
        const itemId = item.id;

        const plan = getPlans().find(
          (p) =>
            p.stripe_price_id === priceId ||
            p.stripe_yearly_price_id === priceId
        );

        if (!plan) {
          console.warn("⚠️ No se encontró plan con price_id:", priceId);
          break;
        }

        await supabase.rpc("upsert_subscription_stripe", {
          p_business_id: sub.metadata?.business_id,
          p_canceled_at: sub.cancel_at
            ? new Date(sub.cancel_at * 1000).toISOString()
            : null,
          p_current_period_end: new Date(
            item.current_period_end * 1000
          ).toISOString(),
          p_current_period_start: new Date(
            item.current_period_start * 1000
          ).toISOString(),
          p_plan_id: plan.id,
          p_provider: "stripe",
          p_provider_customer_id: sub.customer,
          p_provider_price_id: priceId,
          p_provider_product_id: productId,
          p_provider_subscription_id: sub.id,
          p_provider_subscription_item_id: itemId,
          p_status: sub.status,
          p_trial_end: sub.trial_end
            ? new Date(sub.trial_end * 1000).toISOString()
            : null,
          p_trial_start: sub.trial_start
            ? new Date(sub.trial_start * 1000).toISOString()
            : null,
        });

        break;
      }

      case "customer.subscription.updated": {
        const sub = data;
        const item = sub.items?.data?.[0];
        if (!item) break;

        const priceId = item.price?.id;
        const productId = item.price?.product;
        const itemId = item.id;

        const plan = getPlans().find(
          (p) =>
            p.stripe_price_id === priceId ||
            p.stripe_yearly_price_id === priceId
        );

        if (!plan) {
          console.warn("⚠️ No se encontró plan con price_id:", priceId);
          break;
        }

        await supabase.rpc("upsert_subscription_stripe", {
          p_business_id: sub.metadata?.business_id,
          p_canceled_at: sub.cancel_at
            ? new Date(sub.cancel_at * 1000).toISOString()
            : null,
          p_current_period_end: new Date(
            item.current_period_end * 1000
          ).toISOString(),
          p_current_period_start: new Date(
            item.current_period_start * 1000
          ).toISOString(),
          p_plan_id: plan.id,
          p_provider: "stripe",
          p_provider_customer_id: sub.customer,
          p_provider_price_id: priceId,
          p_provider_product_id: productId,
          p_provider_subscription_id: sub.id,
          p_provider_subscription_item_id: itemId,
          p_status: sub.status,
          p_trial_end: sub.trial_end
            ? new Date(sub.trial_end * 1000).toISOString()
            : null,
          p_trial_start: sub.trial_start
            ? new Date(sub.trial_start * 1000).toISOString()
            : null,
        });

        break;
      }

      case "customer.subscription.deleted": {
        const sub = data as Stripe.Subscription;
        const free_plan_id = getPlans().find((p) => p.name === "free")?.id;

        const { data: subscription, error: getSubError } = await supabase
          .rpc("get_subscription_by_customer", {
            p_provider_customer_id: sub.customer,
            use_test_mode: process.env.SUPABASE_TEST_MODE || false,
          })
          .select("*")
          .single();

        if (getSubError) {
          console.log(
            "⚠️ No se pudo obtener la suscripción previa:",
            getSubError
          );
        }

        const trialStart =
          sub.trial_start !== null
            ? new Date(sub.trial_start * 1000).toISOString()
            : subscription?.trial_start;

        const trialEnd =
          sub.trial_end !== null
            ? new Date(sub.trial_end * 1000).toISOString()
            : subscription?.trial_end;

        await supabase.rpc("upsert_subscription_stripe", {
          p_business_id: sub.metadata?.business_id,
          p_canceled_at: new Date().toISOString(),
          p_current_period_start: new Date().toISOString(),
          p_current_period_end: new Date().toISOString(),
          p_plan_id: free_plan_id,
          p_provider: "internal",
          p_provider_customer_id: sub.customer,
          p_provider_subscription_id: null,
          p_provider_subscription_item_id: null,
          p_provider_price_id: null,
          p_provider_product_id: null,
          p_status: "free",
          p_trial_start: trialStart,
          p_trial_end: trialEnd,
        });

        await supabase.rpc("enforce_employee_limit", {
          p_business_id: sub.metadata?.business_id,
        });

        await supabase.rpc("enforce_cash_register_limit", {
          p_business_id: sub.metadata?.business_id,
        });

        break;
      }

      case "customer.subscription.trial_will_end": {
        const sub = data as Stripe.Subscription;
        console.log(
          `⚠️ Trial finalizará el ${new Date(
            sub.trial_end! * 1000
          ).toISOString()} para ${sub.id}`
        );
        break;
      }

      case "invoice.payment_succeeded": {
        const invoice = data as Stripe.Invoice;
        const subId = invoice.parent?.subscription_details
          ?.subscription as string;
        if (!subId) break;

        if (invoice.amount_paid === 0) {
          console.log(
            "⚪ Trial invoice detectado — no se cambia a active todavía"
          );
          break;
        }

        await supabase.rpc("set_subscription_status", {
          p_provider_subscription_id: subId,
          p_status: "active",
        });
        break;
      }

      case "invoice.payment_failed": {
        const invoice = data as Stripe.Invoice;
        const subId = invoice.parent?.subscription_details
          ?.subscription as string;

        if (!subId) break;

        await supabase.rpc("set_subscription_status", {
          p_provider_subscription_id: subId,
          p_status: "past_due",
        });
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.log("❌ Error procesando webhook:", error);
    return new NextResponse(`Webhook Error: ${error.message}`, { status: 500 });
  }
}
