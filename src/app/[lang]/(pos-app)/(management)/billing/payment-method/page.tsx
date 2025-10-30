import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { CreditCard, PlusCircle, RefreshCcw, ShieldCheck } from "lucide-react";
import { redirect } from "next/navigation";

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

  const { data: subscription, error } = await supabase
    .rpc("get_subscription", {
      use_test_mode: process.env.SUPABASE_TEST_MODE || false,
    })
    .select("provider_customer_id, business_id")
    .single();

  if (error || !subscription?.provider_customer_id)
    return (
      <div className="text-center py-10 text-muted-foreground">
        Aun no tienes un plan activo
      </div>
    );

  const customerId = subscription.provider_customer_id;
  const businessId = subscription.business_id;

  const paymentMethods = await stripe.paymentMethods.list({
    customer: customerId,
    type: "card",
  });

  const customer = await stripe.customers.retrieve(customerId);
  const defaultPaymentId =
    (customer as any).invoice_settings?.default_payment_method ||
    (customer as any).default_source;

  const paymentMethod =
    paymentMethods.data.find((pm) => pm.id === defaultPaymentId) ||
    paymentMethods.data[0] ||
    null;

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-lg font-semibold tracking-tight">Método de pago</h1>
        <p className="text-sm text-muted-foreground">
          Administra tu tarjeta asociada para cobros automáticos y renovaciones
          de suscripción.
        </p>
      </div>

      <Card className="border border-border bg-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-muted-foreground" />
            {paymentMethod ? "Tarjeta registrada" : "Sin método de pago"}
          </CardTitle>
          <CardDescription>
            {paymentMethod
              ? "Tu método de pago actual será usado para la próxima renovación."
              : "Aún no has agregado una tarjeta para tu cuenta."}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {!paymentMethod ? (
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
                <Button size="sm" className="gap-2">
                  <PlusCircle className="h-4 w-4" />
                  Agregar tarjeta
                </Button>
              </form>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex items-center justify-between border border-border rounded-md p-4 bg-muted/30">
                <div className="space-y-1">
                  <p className="font-medium text-foreground">
                    {paymentMethod.card?.brand.toUpperCase()} ••••{" "}
                    {paymentMethod.card?.last4}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Expira {paymentMethod.card?.exp_month}/
                    {paymentMethod.card?.exp_year}
                  </p>
                </div>
                <Badge variant="secondary">Predeterminada</Badge>
              </div>

              <div className="flex gap-3 justify-end">
                <form
                  action={async () => {
                    "use server";
                    await createSetupSession(customerId, businessId);
                  }}
                >
                  <Button
                    size="sm"
                    variant="secondary"
                    className="gap-2 border-border"
                  >
                    <RefreshCcw className="h-4 w-4" />
                    Cambiar método de pago
                  </Button>
                </form>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
