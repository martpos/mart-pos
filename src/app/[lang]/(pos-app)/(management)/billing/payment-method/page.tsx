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
import { IconCreditCard, IconShieldCheck } from "@tabler/icons-react";
import { redirect } from "next/navigation";
import { SubmitButton } from "./submit-button";
import initTranslations from "@/i18n";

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

async function setDefaultCard(customerId: string, paymentMethodId: string) {
  "use server";
  await stripe.customers.update(customerId, {
    invoice_settings: { default_payment_method: paymentMethodId },
  });
  redirect(`${siteConfig.url}/billing/payment-method?status=updated`);
}

async function deleteCard(paymentMethodId: string) {
  "use server";
  await stripe.paymentMethods.detach(paymentMethodId);
  redirect(`${siteConfig.url}/billing/payment-method?status=removed`);
}

export default async function PaymentMethodPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const { t } = await initTranslations(lang, ["billing-payment-method"]);

  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user)
    return (
      <div className="text-center py-10 text-muted-foreground">
        {t("no_user")}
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
        {t("no_plan")}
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

  const cards = paymentMethods.data;
  const mainCard =
    cards.find((pm) => pm.id === defaultPaymentId) || cards[0] || null;

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold tracking-tight text-foreground">
          {t("title")}
        </h1>
        <p className="text-sm text-muted-foreground max-w-md">
          {t("description")}
        </p>
      </div>

      <Card className="bg-background border rounded-md shadow-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <IconCreditCard className="h-5 w-5 text-muted-foreground" />
            {mainCard ? t("cards.title") : t("no_cards.title")}
          </CardTitle>
          <CardDescription>
            {mainCard ? t("cards.description") : t("no_cards.description")}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {!mainCard ? (
            <div className="flex flex-col items-center justify-center gap-4 py-10 text-center">
              <IconShieldCheck className="h-12 w-12 text-muted-foreground" />
              <p className="text-base text-muted-foreground">
                {t("no_cards.empty_state")}
              </p>
              <form
                action={async () => {
                  "use server";
                  await createSetupSession(customerId, businessId);
                }}
              >
                <SubmitButton label={t("no_cards.add_button")} icon="plus" />
              </form>
            </div>
          ) : (
            <div className="space-y-4">
              {cards.map((c) => {
                const isDefault = c.id === defaultPaymentId;
                return (
                  <div
                    key={c.id}
                    className="flex items-center justify-between rounded-lg border p-4 bg-muted/20 hover:bg-muted transition-colors"
                  >
                    <div className="space-y-0.5">
                      <p className="text-sm font-medium text-foreground">
                        {t("labels.brand", {
                          brand: c.card?.brand.toUpperCase(),
                          last4: c.card?.last4,
                        })}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {t("labels.expires", {
                          month: c.card?.exp_month,
                          year: c.card?.exp_year,
                        })}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {isDefault ? (
                        <Badge variant="secondary">
                          {t("cards.default_badge")}
                        </Badge>
                      ) : (
                        <form
                          action={async () => {
                            "use server";
                            await setDefaultCard(customerId, c.id);
                          }}
                        >
                          <SubmitButton
                            label={t("cards.set_default")}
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
                            label={t("cards.delete")}
                            icon="trash"
                            variant="destructive"
                          />
                        </form>
                      )}
                    </div>
                  </div>
                );
              })}

              <div className="flex justify-end pt-4">
                <form
                  action={async () => {
                    "use server";
                    await createSetupSession(customerId, businessId);
                  }}
                >
                  <SubmitButton
                    label={t("no_cards.add_new_button")}
                    icon="plus"
                    variant="default"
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
