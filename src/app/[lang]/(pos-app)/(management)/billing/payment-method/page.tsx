import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { siteConfig } from "@/lib/site-config/site-config-es";
import { stripe } from "@/lib/stripe";
import { createServer } from "@/lib/supabase/server";
import { CreditCard, ShieldCheck } from "lucide-react";
import { redirect } from "next/navigation";
import { SubmitButton } from "./submit-button";

//
// 🧠 1️⃣ Server Action: crear sesión para agregar o actualizar tarjeta
//
async function createSetupSession(customerId: string, businessId?: string) {
  "use server";

  const session = await stripe.checkout.sessions.create({
    mode: "setup",
    payment_method_types: ["card"],
    customer: customerId,
    success_url: `${siteConfig.url}/billing/payment-method?status=success`,
    cancel_url: `${siteConfig.url}/billing/payment-method?status=cancel`,
    metadata: { business_id: businessId || "unknown" },
  });

  redirect(session.url!);
}

//
// 🧠 2️⃣ Server Action: establecer una tarjeta como predeterminada
//
async function setDefaultCard(customerId: string, paymentMethodId: string) {
  "use server";
  await stripe.customers.update(customerId, {
    invoice_settings: { default_payment_method: paymentMethodId },
  });
  redirect(`${siteConfig.url}/billing/payment-method?status=updated`);
}

//
// 🧠 3️⃣ Server Action: eliminar una tarjeta
//
async function deleteCard(paymentMethodId: string) {
  "use server";
  await stripe.paymentMethods.detach(paymentMethodId);
  redirect(`${siteConfig.url}/billing/payment-method?status=removed`);
}

//
// 🧩 4️⃣ Componente principal
//
export default async function PaymentMethodPage() {
  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user)
    return (
      <div className="text-center py-10 text-muted-foreground">
        Debes iniciar sesión para ver esta sección.
      </div>
    );

  // 🔹 Obtener cliente de Stripe
  const { data: subscription, error } = await supabase
    .rpc("get_subscription", {
      use_test_mode: process.env.SUPABASE_TEST_MODE || false,
    })
    .select("provider_customer_id, business_id")
    .single();

  if (error || !subscription?.provider_customer_id)
    return (
      <div className="text-center py-10 text-muted-foreground">
        Aún no tienes un plan activo.
      </div>
    );

  const customerId = subscription.provider_customer_id;
  const businessId = subscription.business_id;

  // 🔹 Obtener tarjetas del cliente
  const paymentMethods = await stripe.paymentMethods.list({
    customer: customerId,
    type: "card",
  });

  const customer = await stripe.customers.retrieve(customerId);
  const defaultPaymentId =
    (customer as any).invoice_settings?.default_payment_method ||
    (customer as any).default_source;

  const cards = paymentMethods.data;
  const mainCard =
    cards.find((pm) => pm.id === defaultPaymentId) || cards[0] || null;

  //
  // 🧾 Render
  //
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-lg font-semibold tracking-tight">Método de pago</h1>
        <p className="text-sm text-muted-foreground">
          Administra tus tarjetas asociadas para cobros automáticos y
          renovaciones de suscripción.
        </p>
      </div>

      {/* Aviso modo prueba */}
      {!process.env.NEXT_PUBLIC_STRIPE_LIVE_MODE && (
        <div className="rounded-md bg-yellow-500/10 border border-yellow-500/30 text-yellow-700 px-3 py-2 text-xs font-medium">
          Estás en <b>modo de prueba</b>. No se realizarán cobros reales.
        </div>
      )}

      <div>{process.env.NEXT_PUBLIC_STRIPE_LIVE_MODE}</div>

      {/* Card principal */}
      <Card className="border border-border bg-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-muted-foreground" />
            {mainCard ? "Tarjetas registradas" : "Sin método de pago"}
          </CardTitle>
          <CardDescription>
            {mainCard
              ? "Tu tarjeta predeterminada se usará para la próxima renovación."
              : "Aún no has agregado una tarjeta para tu cuenta."}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {!mainCard ? (
            <div className="flex flex-col items-center justify-center gap-3 py-6">
              <ShieldCheck className="h-10 w-10 text-muted-foreground/60" />
              <p className="text-sm text-muted-foreground text-center">
                No tienes una tarjeta registrada en Stripe.
              </p>
              <form
                action={async () => {
                  "use server";
                  await createSetupSession(customerId, businessId);
                }}
              >
                <SubmitButton label="Agregar tarjeta" icon="plus" />
              </form>
            </div>
          ) : (
            <div className="space-y-4">
              {cards.map((c) => {
                const isDefault = c.id === defaultPaymentId;
                return (
                  <div
                    key={c.id}
                    className="flex items-center justify-between border border-border rounded-md p-4 bg-muted/30"
                  >
                    <div className="space-y-1">
                      <p className="font-medium text-foreground">
                        {c.card?.brand.toUpperCase()} •••• {c.card?.last4}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Expira {c.card?.exp_month}/{c.card?.exp_year}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {isDefault ? (
                        <Badge variant="secondary">Predeterminada</Badge>
                      ) : (
                        <form
                          action={async () => {
                            "use server";
                            await setDefaultCard(customerId, c.id);
                          }}
                        >
                          <SubmitButton
                            label="Predeterminar"
                            icon="star"
                            variant="secondary"
                          />
                        </form>
                      )}

                      {!isDefault && (
                        <form
                          action={async () => {
                            "use server";
                            await deleteCard(c.id);
                          }}
                        >
                          <SubmitButton
                            label=""
                            icon="trash"
                            variant="destructive"
                          />
                        </form>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Botón agregar tarjeta */}
              <div className="flex justify-end">
                <form
                  action={async () => {
                    "use server";
                    await createSetupSession(customerId, businessId);
                  }}
                >
                  <SubmitButton
                    label="Agregar nueva tarjeta"
                    icon="plus"
                    variant="secondary"
                  />
                </form>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
