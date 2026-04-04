import { notFound } from "next/navigation";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { getPublicStoreBySlugAction } from "@features/stores";
import { StoreProducts } from "./_components/store-products";
import initTranslations from "@/i18n";
import {
  IconPhone,
  IconMail,
  IconBrandWhatsapp,
  IconWorld,
  IconMapPin,
  IconClock,
  IconShieldCheck,
} from "@tabler/icons-react";
import { shouldBypassNextImageOptimization } from "@/lib/image-utils";

export const dynamic = "force-dynamic";

const DAY_KEYS = ["0", "1", "2", "3", "4", "5", "6"] as const;

export default async function PublicStorePage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  const { t } = await initTranslations(lang, ["app-public-store"]);

  const { data: store } = await getPublicStoreBySlugAction(slug);

  if (!store) {
    notFound();
  }

  const hasHours = store.hours && store.hours.length > 0;
  const hasContact =
    store.public_phone ||
    store.public_email ||
    store.whatsapp_url ||
    store.website_url ||
    store.address;

  return (
    <div className="min-h-screen bg-background">
      {/* Store header */}
      <div className="border-b bg-card">
        <div className="mx-auto max-w-4xl px-4 py-8">
          <div className="flex items-start gap-4">
            {store.logo_url ? (
              <div className="relative h-20 w-20 shrink-0">
                <Image
                  src={store.logo_url}
                  alt={store.store_name}
                  fill
                  className="rounded-2xl object-cover shadow-sm"
                  sizes="80px"
                  unoptimized={shouldBypassNextImageOptimization(
                    store.logo_url,
                  )}
                />
              </div>
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-muted text-2xl font-bold text-muted-foreground">
                {store.store_name.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold">{store.store_name}</h1>
                {store.is_verified && (
                  <Badge variant="secondary" className="gap-1">
                    <IconShieldCheck className="h-3 w-3" />
                    {t("verified")}
                  </Badge>
                )}
              </div>
              {store.business_type && (
                <p className="text-sm text-muted-foreground">
                  {store.business_type}
                </p>
              )}
              {store.description && (
                <p className="text-sm text-foreground">{store.description}</p>
              )}
              {store.city && (
                <p className="flex items-center gap-1 text-sm text-muted-foreground">
                  <IconMapPin className="h-4 w-4 shrink-0" />
                  {store.city}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-6 space-y-8">
        {/* Products section */}
        <section>
          <h2 className="mb-4 text-lg font-semibold">{t("products.title")}</h2>
          <StoreProducts slug={slug} currencyCode={store.currency_code} />
        </section>

        {(hasHours || hasContact) && <Separator />}

        <div className="grid gap-6 sm:grid-cols-2">
          {/* Hours section */}
          {hasHours && (
            <section>
              <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
                <IconClock className="h-5 w-5 text-muted-foreground" />
                {t("hours.title")}
              </h2>
              <div className="space-y-1">
                {store.hours.map((hour) => {
                  const dayKey = String(
                    hour.day_of_week,
                  ) as (typeof DAY_KEYS)[number];
                  const dayLabel = t(`hours.days.${dayKey}` as any);
                  return (
                    <div
                      key={hour.day_of_week}
                      className="flex justify-between text-sm"
                    >
                      <span className="text-muted-foreground">{dayLabel}</span>
                      <span
                        className={
                          hour.is_closed
                            ? "text-muted-foreground"
                            : "font-medium"
                        }
                      >
                        {hour.is_closed
                          ? t("hours.closed")
                          : `${hour.open_time ?? ""} – ${hour.close_time ?? ""}`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Contact section */}
          {hasContact && (
            <section>
              <h2 className="mb-3 text-lg font-semibold">
                {t("contact.title")}
              </h2>
              <div className="space-y-2">
                {store.public_phone && (
                  <a
                    href={`tel:${store.public_phone}`}
                    className="flex items-center gap-2 text-sm hover:underline"
                  >
                    <IconPhone className="h-4 w-4 text-muted-foreground" />
                    {store.public_phone}
                  </a>
                )}
                {store.public_email && (
                  <a
                    href={`mailto:${store.public_email}`}
                    className="flex items-center gap-2 text-sm hover:underline"
                  >
                    <IconMail className="h-4 w-4 text-muted-foreground" />
                    {store.public_email}
                  </a>
                )}
                {store.whatsapp_url && (
                  <a
                    href={store.whatsapp_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm hover:underline"
                  >
                    <IconBrandWhatsapp className="h-4 w-4 text-muted-foreground" />
                    WhatsApp
                  </a>
                )}
                {store.website_url && (
                  <a
                    href={store.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm hover:underline"
                  >
                    <IconWorld className="h-4 w-4 text-muted-foreground" />
                    {store.website_url}
                  </a>
                )}
                {store.address && (
                  <p className="flex items-center gap-2 text-sm">
                    <IconMapPin className="h-4 w-4 shrink-0 text-muted-foreground" />
                    {store.address}
                  </p>
                )}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
