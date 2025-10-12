import Stripe from "stripe";
import { NextRequest, NextResponse } from "next/server";
import { createServiceSupabase } from "@/lib/supabase/service";

const stripe = new Stripe(process.env.STRIPE_SECRET_TEST_KEY!, {
  apiVersion: "2025-09-30.clover",
});

export async function POST(req: NextRequest) {
  console.log("⚡️ [Webhook] Stripe webhook recibido...");

  const supabase = createServiceSupabase();
  const sig = req.headers.get("stripe-signature");
  const body = await req.text();

  try {
    console.log("🧾 [Webhook] Verificando firma...");
    const event = stripe.webhooks.constructEvent(
      body,
      sig!,
      process.env.STRIPE_WEBHOOK_SECRET!
    );

    console.log("✅ [Webhook] Firma válida:", event.id, "Tipo:", event.type);
    const data = event.data.object as any;

    // ----------------------------------------
    // 🟢 EVENTO: INVOICE.PAID
    // ----------------------------------------
    if (event.type === "invoice.paid") {
      console.log("💰 [Webhook] Evento: invoice.paid detectado");

      const invoice = data;
      const subscriptionId = invoice.subscription;
      const customerId = invoice.customer;
      const lineItem = invoice.lines?.data?.[0];

      const priceId = lineItem?.pricing?.price_details?.price;
      const productId = lineItem?.pricing?.price_details?.product;
      const amountPaid = invoice.amount_paid / 100; // en dólares

      console.log("📦 [Invoice info]", {
        customerId,
        subscriptionId,
        priceId,
        productId,
        amountPaid,
        status: invoice.status,
      });

      if (!priceId) {
        console.warn(
          "⚠️ No se encontró priceId en la factura, no se actualizará plan."
        );
        return NextResponse.json({ received: true });
      }

      // Buscar el plan en Supabase según el priceId
      const { data: planData, error: planError } = await supabase.rpc(
        "get_plan_by_price_id",
        { p_price_id: priceId }
      );
      const plan = Array.isArray(planData) ? planData[0] : null;

      console.log("📤 Resultado get_plan_by_price_id:", {
        planData,
        planError,
        plan,
      });

      if (planError || !plan) {
        console.error("❌ [Webhook] No se encontró plan con priceId:", priceId);
        return NextResponse.json({ error: "Plan not found" }, { status: 400 });
      }

      console.log("✅ [Webhook] Plan identificado:", plan.name);

      // Actualizar suscripción en tu base de datos
      const { error: updateError } = await supabase.rpc(
        "upsert_subscription_stripe_json",
        {
          payload: {
            p_current_period_end: new Date(
              invoice.period_end * 1000
            ).toISOString(),
            p_current_period_start: new Date(
              invoice.period_start * 1000
            ).toISOString(),
            p_plan_id: plan.id,
            p_provider: "stripe",
            p_provider_customer_id: customerId,
            p_provider_price_id: priceId,
            p_provider_subscription_id: subscriptionId,
            p_status: "active",
          },
        }
      );

      if (updateError) {
        console.error(
          "💥 [Webhook] Error actualizando suscripción:",
          updateError
        );
      } else {
        console.log("✅ [Webhook] Suscripción actualizada con éxito.");
      }
    }

    // ----------------------------------------
    // 🟡 Otros eventos (created / updated / deleted)
    // ----------------------------------------
    if (
      [
        "customer.subscription.created",
        "customer.subscription.updated",
      ].includes(event.type)
    ) {
      console.log("🔁 [Webhook] Evento:", event.type);
      // ... tu lógica actual para estos eventos ...
    }

    if (event.type === "customer.subscription.deleted") {
      console.log("🗑 [Webhook] Suscripción cancelada:", data.id);

      const { error: cancelError } = await supabase.rpc(
        "update_subscription_status",
        {
          p_provider_subscription_id: data.id,
          p_status: "canceled",
          p_plan_id: null,
        }
      );

      if (cancelError)
        console.error("💥 Error cancelando suscripción:", cancelError);
    }

    console.log("🏁 [Webhook] Evento procesado correctamente ✔️");
    return NextResponse.json({ received: true });
  } catch (err: any) {
    console.error("❌ [Webhook] Error general:", err.message);
    console.error(err);
    return new NextResponse(`Webhook Error: ${err.message}`, { status: 400 });
  }
}
