"use server";

import Stripe from "stripe";
import { redirect } from "next/navigation";
import { createServer } from "@/lib/supabase/server";
import { siteConfig } from "@/lib/site-config/site-config-es";

// ⚙️ Inicializamos Stripe con tu clave secreta
const stripe = new Stripe(process.env.STRIPE_SECRET_TEST_KEY!, {
  apiVersion: "2025-09-30.clover",
});

export async function cancelSubscription() {
  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Usuario no autenticado");

  // Obtener suscripción activa del usuario
  const { data: activeSub, error } = await supabase.rpc("get_subscription");
  if (error || !activeSub?.length)
    throw new Error("No se encontró la suscripción activa");

  const subscription = activeSub[0];


  if (!subscription?.provider_subscription_id) {
    throw new Error("No hay suscripción válida en Stripe");
  }

  // Cancelar suscripción en Stripe
  const canceled = await stripe.subscriptions.update(
    subscription.provider_subscription_id,
    {
      cancel_at_period_end: true,
    }
  );

  console.log("🟥 [Stripe] Suscripción cancelada:", canceled.id);

  // Actualizar en Supabase
  await supabase.rpc("update_subscription_status", {
    p_provider_subscription_id: subscription.provider_subscription_id,
    p_status: "canceled",
    p_plan_id: "c35608bf-e60d-443a-a4fb-9901828abdde",
  });

  console.log("✅ [Supabase] Suscripción marcada como cancelada");

  return redirect("/billing");

}


// 🎯 Server Action: Crear sesión de checkout en Stripe (y cliente si no existe)
export async function createCheckoutSession(formData: FormData) {
  console.log("🟢 [Checkout] Iniciando sesión (Server Action)...");

  try {
    const priceId = formData.get("priceId") as string;
    if (!priceId) throw new Error("❌ Falta priceId");

    // 1️⃣ Obtener usuario autenticado
    const supabase = await createServer();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) throw new Error("Usuario no autenticado");
    console.log("👤 [Auth] Usuario:", user.email);

    // 2️⃣ Buscar o crear el registro de Stripe Customer
    console.log("🔍 [Stripe] Buscando registro de cliente en Supabase...");

    const { data: info, error } = await supabase
      .rpc("get_or_create_stripe_customer")
      .select("provider_customer_id, user_email, user_id, business_id")
      .single();

    console.log(error);

    if (error || !info)
      throw new Error("No se pudo obtener el negocio o usuario");

    let customerId = info.provider_customer_id;
    const businessId = info.business_id;

    // 3️⃣ Si no hay customerId → crear en Stripe
    if (!customerId) {
      console.log("🆕 [Stripe] Creando nuevo cliente...");
      const customer = await stripe.customers.create({
        email: info.user_email,
        metadata: {
          user_auth_id: info.user_id,
          business_id: info.business_id,
        },
      });

      customerId = customer.id;

      // Guardar en Supabase
      console.log("💾 [Supabase] Guardando nuevo customer_id:", customer.id);
      const { error: rpcError } = await supabase.rpc(
        "upsert_stripe_subscription",
        {
          p_provider: "stripe",
          p_provider_customer_id: customer.id,
          p_status: "incomplete",
        }
      );

      if (rpcError) {
        console.error("❌ Error al actualizar Supabase:", rpcError);
        throw new Error("Error al guardar cliente en Supabase");
      }
    } else {
      console.log("✅ [Stripe] Cliente existente:", customerId);
    }

    // 4️⃣ Crear sesión de checkout en Stripe
    console.log("💳 [Stripe] Creando sesión de checkout...", {
      priceId,
      customerId,
      businessId,
    });

       const { data: subscription } = await supabase.rpc("get_subscription").select("*").single();

       
       console.log(subscription)

       if (subscription && subscription.status === "active") {
         console.log(
           "🔁 [Stripe] Actualizando suscripción existente con prorrateo..."
         );

       await stripe.subscriptions.update(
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
           }
         );

         return redirect(`${siteConfig.url}/dashboard?status=plan-updated`);
       }

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      payment_method_types: ["card"],
      customer: customerId,
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${siteConfig.url}/dashboard?status=success`,
      cancel_url: `${siteConfig.url}/dashboard?status=cancel`,
      metadata: { business_id: businessId },
    });

    console.log("✅ [Stripe] Sesión creada:", session.id);
    return redirect(session.url!);
  } catch (err: any) {
    // Si el error es el redirect, ignorarlo
    if (err?.digest?.toString().startsWith("NEXT_REDIRECT")) {
      throw err; // deja que Next maneje la redirección
    }
    console.error("💥 [Checkout] Error:", err.message);
    console.log(err);
    throw new Error(err.message || "Error al crear la sesión de Stripe");
  }
}



export async function getInvoices() {
  const supabase = await createServer();

  // 1️⃣ Obtener customer_id desde la suscripción activa
  const { data: subscription, error } = await supabase
    .rpc("get_subscription").select("*")
    .single();

  if (error || !subscription?.provider_customer_id) {
   return null;
  }

  // 2️⃣ Consultar las facturas en Stripe
  const invoices = await stripe.invoices.list({
    customer: subscription.provider_customer_id,
    limit: 10,
  });

  console.log(invoices.data.length)

  // 3️⃣ Formatear para la UI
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
  const { data, error } = await supabase.rpc("get_active_subscription");

  console.log(error, data);

  if (error) {
    // Detectamos errores personalizados lanzados desde Postgres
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


export async function getPlanUsage(storeId: string) {
  const supabase = await createServer();
  const { data, error } = await supabase.rpc("get_plan_usage", {
    p_store_id: storeId,
  });

  if (error) {
    console.error("Error obteniendo uso del plan:", error);
    return { data: null, error: error.message };
  }

  return { data: data ?? null, error: null };
}


