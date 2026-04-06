import { SectionTitle, Text } from "@/components/common/typography";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getPublicStoreBySlug } from "@/features/stores/queries/get-public-store";
import initTranslations from "@/i18n";
import { shouldBypassNextImageOptimization } from "@/lib/image-utils";
import {
  IconBrandWhatsapp,
  IconChevronRight,
  IconMail,
  IconMapPin,
  IconPhone,
  IconShieldCheck,
  IconWorld,
} from "@tabler/icons-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShareButton } from "./_components/share-button";
import { StoreActionButtons } from "./_components/store-action-buttons";
import { StoreProducts } from "./_components/store-products";
import { StoreQrDisplay } from "./_components/store-qr-display";
import { StoreQrModal } from "./_components/store-qr-modal";
import { WhatsAppFab } from "./_components/whatsapp-fab";

const DAY_KEYS = ["0", "1", "2", "3", "4", "5", "6"] as const;

function toWhatsAppUrl(value: string): string {
  if (value.startsWith("http://") || value.startsWith("https://")) return value;
  const digits = value.replace(/\D/g, "");
  return `https://wa.me/${digits}`;
}

function toAbsoluteUrl(value: string): string {
  if (value.startsWith("http://") || value.startsWith("https://")) return value;
  return `https://${value}`;
}

function formatTime(time: string): string {
  const [hourStr, minuteStr] = time.split(":");
  const hour = parseInt(hourStr, 10);
  const minute = minuteStr ?? "00";
  const period = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return minute === "00"
    ? `${hour12} ${period}`
    : `${hour12}:${minute} ${period}`;
}

export default async function PublicStorePage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  const { t } = await initTranslations(lang, ["app-public-store"]);

  const store = await getPublicStoreBySlug(slug);

  if (!store) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Store header */}
      <div className="mx-auto flex justify-between max-w-4xl px-4 py-5">
        <div className="flex items-center gap-4">
          <StoreQrModal
            storeName={store.store_name}
            storeUrl={`https://martpos.app/${lang}/s/${slug}`}
            logoUrl={store.logo_url}
          >
            {store.logo_url ? (
              <div className="relative h-20 w-20 shrink-0 cursor-pointer hover:opacity-80 transition-opacity">
                <Image
                  src={store.logo_url}
                  alt={store.store_name}
                  fill
                  className="rounded-2xl object-cover"
                  sizes="80px"
                  unoptimized={shouldBypassNextImageOptimization(
                    store.logo_url,
                  )}
                />
              </div>
            ) : (
              <div className="flex h-20 w-20 cursor-pointer items-center justify-center rounded-2xl bg-muted text-2xl font-bold text-muted-foreground hover:opacity-80 transition-opacity">
                {store.store_name.charAt(0).toUpperCase()}
              </div>
            )}
          </StoreQrModal>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-semibold">{store.store_name}</h1>
              {store.is_verified && (
                <Badge variant="secondary" className="gap-1">
                  <IconShieldCheck className="h-3 w-3" />
                  {t("verified")}
                </Badge>
              )}
            </div>
            {store.business_type && (
              <p className="text-sm text-muted-foreground">
                {t(`businessTypes.${store.business_type}` as any, {
                  defaultValue: store.business_type,
                })}
              </p>
            )}
            {store.address && (
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(store.address ?? store.city)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-sm text-muted-foreground hover:underline"
              >
                {store.address}
                <IconChevronRight className="size-4! shrink-0" />
              </a>
            )}
          </div>
        </div>
        <div>
          <ShareButton storeName={store.store_name} slug={slug} />
        </div>
      </div>
      <StoreActionButtons
        address={store.address}
        whatsappUrl={store.whatsapp_url}
        websiteUrl={store.website_url}
        phone={store.public_phone}
        email={store.public_email}
      />

      <div className="mx-auto max-w-4xl px-4 py-6 space-y-8">
        {/* Products section */}
        <section>
          <div className="flex justify-between">
            <SectionTitle>{t("products.title")}</SectionTitle>
            <Button variant={"link"} asChild>
              <Link href={`/${lang}/s/${slug}/products`}>
                <span>{t("products.viewAll")}</span>
                <IconChevronRight className="size-4!" />
              </Link>
            </Button>
          </div>
          <div className="h-50">
            <StoreProducts slug={slug} currencyCode={store.currency_code} />
          </div>
        </section>

        <section>
          <SectionTitle>Sobre nosotros</SectionTitle>
          <Text variant={"muted"}>{store.description}</Text>
        </section>

        <section className="space-y-2">
          <SectionTitle>Horarios</SectionTitle>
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
                      hour.is_closed ? "text-muted-foreground" : "font-medium"
                    }
                  >
                    {hour.is_closed
                      ? t("hours.closed")
                      : `${formatTime(hour.open_time ?? "")} – ${formatTime(hour.close_time ?? "")}`}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="space-y-2">
          <SectionTitle>Detalles</SectionTitle>
          <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-start sm:gap-6">
            <div className="flex-1 space-y-2">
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
                  href={toWhatsAppUrl(store.whatsapp_url)}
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
                  href={toAbsoluteUrl(store.website_url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm hover:underline"
                >
                  <IconWorld className="h-4 w-4 text-muted-foreground" />
                  {store.website_url}
                </a>
              )}
              {store.address && (
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(store.address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm hover:underline"
                >
                  <IconMapPin className="h-4 w-4 shrink-0 text-muted-foreground" />
                  {store.address}
                </a>
              )}
            </div>
            <StoreQrModal
              storeName={store.store_name}
              storeUrl={`https://martpos.app/${lang}/s/${slug}`}
              logoUrl={store.logo_url}
            >
              <div className="cursor-pointer hover:opacity-80 transition-opacity overflow-hidden rounded-md">
                <StoreQrDisplay
                  storeUrl={`https://martpos.app/${lang}/s/${slug}`}
                  size={90}
                />
              </div>
            </StoreQrModal>
          </div>
        </section>
      </div>
      {store.whatsapp_url && <WhatsAppFab whatsappUrl={store.whatsapp_url} />}

      <footer className="py-6 text-center">
        <a
          href="https://martpos.app"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          Potenciado por <span className="font-medium">martpos.app</span>
        </a>
      </footer>
    </div>
  );
}
