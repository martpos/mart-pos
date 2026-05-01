import Link from "next/link";

import initTranslations from "@/i18n";
import i18nConfig from "@/i18n-config";
import { getSiteConfig } from "@/lib/site-config/get-site-config";
import {
  absoluteUrl,
  constructMetadata,
  getOpenGraphLocale,
} from "@/lib/utils";

import FeaturesHero from "@/components/marketing/features-hero";
import DemoPlayer from "@/components/demo/demo-player";
import Footer from "@/components/sections/footer";
import Header from "@/components/sections/header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  ArrowUpRight,
  Boxes,
  Building2,
  CreditCard,
  Receipt,
  Settings2,
  ShieldCheck,
  Store,
  Users,
} from "lucide-react";
import {
  IconBarcode,
  IconBuildingStore,
  IconCashRegister,
  IconChartBar,
  IconClock,
  IconFileInvoice,
  IconPackage,
  IconReceipt2,
  IconSearch,
  IconSettings,
  IconShoppingCart,
  IconUserCircle,
  IconUsersGroup,
  IconWorld,
} from "@tabler/icons-react";
import type { Metadata } from "next";
import type { ComponentType, ReactNode } from "react";

type Props = {
  params: Promise<{ lang: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const siteConfig = getSiteConfig(lang);
  const { t } = await initTranslations(lang, ["metadata"]);
  const baseUrl = siteConfig.url;
  const pagePath = `/${lang}/features`;
  const pageUrl = `${baseUrl}${pagePath}`;

  const metadata = constructMetadata({
    title: t("features.title"),
    description: t("features.description"),
    image: absoluteUrl(
      `/${lang}/og?variant=brand&title=${encodeURIComponent(t("features.ogTitle"))}&subtitle=${encodeURIComponent(t("features.ogDescription"))}`,
      lang,
    ),
    lang,
  });

  return {
    ...metadata,
    alternates: {
      canonical: pageUrl,
      languages: Object.fromEntries(
        i18nConfig.locales.map((locale) => [
          locale,
          `${baseUrl}/${locale}/features`,
        ]),
      ),
    },
    openGraph: {
      title: t("features.ogTitle"),
      description: t("features.ogDescription"),
      url: pageUrl,
      siteName: "Mart POS",
      images: [
        {
          url: absoluteUrl(
            `/${lang}/og?variant=logo&title=${encodeURIComponent(t("features.ogTitle"))}&subtitle=${encodeURIComponent(t("features.ogDescription"))}`,
            lang,
          ),
          width: 1200,
          height: 630,
          alt: t("features.ogTitle"),
        },
      ],
      locale: getOpenGraphLocale(lang),
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: t("features.twitterTitle"),
      description: t("features.twitterDescription"),
      images: [
        absoluteUrl(
          `/${lang}/og?variant=brand&title=${encodeURIComponent(t("features.twitterTitle"))}&subtitle=${encodeURIComponent(t("features.twitterDescription"))}`,
          lang,
        ),
      ],
    },
  };
}

type FeatureId =
  | "products"
  | "sales"
  | "registers"
  | "closures"
  | "history"
  | "employees"
  | "customers"
  | "settings"
  | "public-page";

type FeatureItem = {
  id: FeatureId;
  label: string;
  title: string;
  description: string;
  bullets: string[];
};

const previewTimeline = [{ type: "wait", delay: 2400 }] as const;

function getCopy(t: Awaited<ReturnType<typeof initTranslations>>["t"]) {
  return {
    hero: {
      title: t("landing:features-page.hero.title"),
      description: t("landing:features-page.hero.description"),
      ctaPrimary: t("landing:features-page.hero.ctaPrimary"),
    },
    sections: t("landing:features-page.sections", {
      returnObjects: true,
    }) as FeatureItem[],
    cta: {
      title: t("landing:features-page.cta.title"),
      description: t("landing:features-page.cta.description"),
      primary: t("landing:features-page.cta.primary"),
      secondary: t("landing:features-page.cta.secondary"),
    },
    previews: t("landing:features-page.previews", {
      returnObjects: true,
    }) as Record<string, unknown>,
  };
}

type FeaturePageCopy = ReturnType<typeof getCopy>;

function Hero({ lang, copy }: { lang: string; copy: FeaturePageCopy }) {
  return (
    <FeaturesHero
      lang={lang}
      title={copy.hero.title}
      description={copy.hero.description}
      buttonLabel={copy.hero.ctaPrimary}
    />
  );
}

function SidebarPill({
  icon,
  label,
  active = false,
}: {
  icon: ReactNode;
  label: string;
  active?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-xl border px-3 py-2 text-sm",
        active
          ? "border-border bg-background text-foreground"
          : "border-transparent text-muted-foreground",
      )}
    >
      {icon}
      <span>{label}</span>
    </div>
  );
}

function FeaturesContent({
  sections,
  previews,
}: {
  sections: FeatureItem[];
  previews: FeaturePageCopy["previews"];
}) {
  return (
    <div>
      {sections.map((section, index) => (
        <FeatureSection
          key={section.id}
          section={section}
          previews={previews}
          reverse={index % 2 === 1}
        />
      ))}
    </div>
  );
}

function FeatureSection({
  section,
  previews,
  reverse,
}: {
  section: FeatureItem;
  previews: FeaturePageCopy["previews"];
  reverse?: boolean;
}) {
  return (
    <section className="bg-background">
      <div className="container mx-auto max-w-7xl px-4 py-16 md:py-20">
        <div
          className={cn(
            "grid items-center gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12",
            reverse && "lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]",
          )}
        >
          <div className={cn(reverse && "lg:order-2")}>
            <h2 className="mt-4 text-balance text-lg font-semibold">
              {section.title}
            </h2>
            <p className="mt-2 max-w-xl text-lg leading-8 text-muted-foreground">
              {section.description}
            </p>

            <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
              {section.bullets.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span className="mt-1.5 size-2 rounded-full bg-foreground" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className={cn(reverse && "lg:order-1")}>
            <FeaturePlayer id={section.id} previews={previews} />
          </div>
        </div>
      </div>
    </section>
  );
}

function FeaturePlayer({
  id,
  previews,
}: {
  id: FeatureId;
  previews: FeaturePageCopy["previews"];
}) {
  return (
    <Card className="overflow-hidden pt-0">
      <DemoPlayer
        timeline={[...previewTimeline]}
        isActive
        activationDelayMs={0}
        introAnimationMs={0}
        baseWidth={860}
        baseHeight={420}
        defaultScale={1}
        padded={false}
        showFrame={false}
        showControls={false}
        showCenterOverlayButton={false}
        cursor={false}
      >
        {id === "products" ? (
          <ProductsPreview preview={previews.products} />
        ) : null}
        {id === "sales" ? <SalesPreview preview={previews.sales} /> : null}
        {id === "registers" ? (
          <RegistersPreview preview={previews.registers} />
        ) : null}
        {id === "closures" ? (
          <ClosuresPreview preview={previews.closures} />
        ) : null}
        {id === "history" ? (
          <HistoryPreview preview={previews.history} />
        ) : null}
        {id === "employees" ? (
          <EmployeesPreview preview={previews.employees} />
        ) : null}
        {id === "customers" ? (
          <CustomersPreview preview={previews.customers} />
        ) : null}
        {id === "settings" ? (
          <SettingsPreview preview={previews.settings} />
        ) : null}
        {id === "public-page" ? (
          <PublicPagePreview preview={previews["public-page"]} />
        ) : null}
      </DemoPlayer>
    </Card>
  );
}

function PreviewShell({
  title,
  subtitle,
  sidebar,
  content,
}: {
  title: string;
  subtitle: string;
  sidebar?: ReactNode;
  content: ReactNode;
}) {
  return (
    <div className="flex h-full bg-background">
      <div className="w-56 border-r border-border bg-muted/15 p-4">
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-background px-3 py-3">
          <div className="flex size-10 items-center justify-center rounded-2xl border border-border bg-muted/40">
            <IconBuildingStore className="size-5 text-foreground" />
          </div>
          <div>
            <div className="text-sm font-medium text-foreground">{title}</div>
            <div className="text-xs text-muted-foreground">{subtitle}</div>
          </div>
        </div>
        <div className="mt-4 flex flex-col gap-2">{sidebar}</div>
      </div>
      <div className="flex-1 p-4">{content}</div>
    </div>
  );
}

function ProductsPreview({ preview }: { preview: any }) {
  return (
    <PreviewShell
      title={preview.title}
      subtitle={preview.subtitle}
      sidebar={
        <>
          <SidebarPill
            icon={<IconSearch className="size-4 text-foreground" />}
            label={preview.sidebar[0]}
            active
          />
          <SidebarPill
            icon={<IconBarcode className="size-4 text-foreground" />}
            label={preview.sidebar[1]}
          />
          <SidebarPill
            icon={<IconPackage className="size-4 text-foreground" />}
            label={preview.sidebar[2]}
          />
        </>
      }
      content={
        <div className="grid gap-4">
          <div className="grid grid-cols-3 gap-3">
            {preview.metrics.map((item: any) => (
              <MetricTile
                key={item.label}
                label={item.label}
                value={item.value}
              />
            ))}
          </div>
          <div className="grid gap-3">
            {preview.rows.map((item: any) => (
              <ProductRow
                key={item.name}
                name={item.name}
                meta={item.meta}
                stock={item.stock}
              />
            ))}
          </div>
        </div>
      }
    />
  );
}

function SalesPreview({ preview }: { preview: any }) {
  return (
    <PreviewShell
      title={preview.title}
      subtitle={preview.subtitle}
      sidebar={
        <>
          <SidebarPill
            icon={<IconSearch className="size-4 text-foreground" />}
            label={preview.sidebar[0]}
            active
          />
          <SidebarPill
            icon={<IconBarcode className="size-4 text-foreground" />}
            label={preview.sidebar[1]}
          />
          <SidebarPill
            icon={<IconShoppingCart className="size-4 text-foreground" />}
            label={preview.sidebar[2]}
          />
        </>
      }
      content={
        <div className="grid h-full grid-cols-[1.15fr_0.85fr] gap-4">
          <div className="grid gap-3">
            {preview.results.map((item: any) => (
              <SearchResultRow
                key={item.name}
                name={item.name}
                price={item.price}
              />
            ))}
          </div>
          <div className="rounded-2xl border border-border bg-muted/20 p-4">
            <div className="text-sm font-medium text-foreground">
              {preview.cart.title}
            </div>
            <div className="mt-4 grid gap-2">
              {preview.cart.lines.map((item: any) => (
                <MiniLine
                  key={item.label}
                  label={item.label}
                  value={item.value}
                  strong={item.strong}
                />
              ))}
            </div>
          </div>
        </div>
      }
    />
  );
}

function RegistersPreview({ preview }: { preview: any }) {
  return (
    <PreviewShell
      title={preview.title}
      subtitle={preview.subtitle}
      sidebar={
        <>
          <SidebarPill
            icon={<IconCashRegister className="size-4 text-foreground" />}
            label={preview.sidebar[0]}
            active
          />
          <SidebarPill
            icon={<IconCashRegister className="size-4 text-foreground" />}
            label={preview.sidebar[1]}
          />
          <SidebarPill
            icon={<IconSettings className="size-4 text-foreground" />}
            label={preview.sidebar[2]}
          />
        </>
      }
      content={
        <div className="grid gap-3">
          {preview.cards.map((item: any) => (
            <RegisterCard
              key={item.name}
              name={item.name}
              detail={item.detail}
              badge={item.badge}
            />
          ))}
        </div>
      }
    />
  );
}

function ClosuresPreview({ preview }: { preview: any }) {
  return (
    <PreviewShell
      title={preview.title}
      subtitle={preview.subtitle}
      sidebar={
        <>
          <SidebarPill
            icon={<IconClock className="size-4 text-foreground" />}
            label={preview.sidebar[0]}
            active
          />
          <SidebarPill
            icon={<IconReceipt2 className="size-4 text-foreground" />}
            label={preview.sidebar[1]}
          />
          <SidebarPill
            icon={<IconChartBar className="size-4 text-foreground" />}
            label={preview.sidebar[2]}
          />
        </>
      }
      content={
        <div className="grid grid-cols-[1fr_1fr] gap-4">
          <div className="rounded-2xl border border-border bg-background p-4">
            <div className="text-sm font-medium text-foreground">
              {preview.currentShiftTitle}
            </div>
            <div className="mt-4 grid gap-2">
              {preview.lines.map((item: any) => (
                <MiniLine
                  key={item.label}
                  label={item.label}
                  value={item.value}
                  strong={item.strong}
                />
              ))}
            </div>
          </div>
          <div className="grid gap-2">
            {preview.stats.map((item: any) => (
              <StatusTile
                key={item.label}
                label={item.label}
                value={item.value}
              />
            ))}
          </div>
        </div>
      }
    />
  );
}

function HistoryPreview({ preview }: { preview: any }) {
  return (
    <PreviewShell
      title={preview.title}
      subtitle={preview.subtitle}
      sidebar={
        <>
          <SidebarPill
            icon={<IconSearch className="size-4 text-foreground" />}
            label={preview.sidebar[0]}
            active
          />
          <SidebarPill
            icon={<IconReceipt2 className="size-4 text-foreground" />}
            label={preview.sidebar[1]}
          />
          <SidebarPill
            icon={<IconFileInvoice className="size-4 text-foreground" />}
            label={preview.sidebar[2]}
          />
        </>
      }
      content={
        <div className="grid gap-3">
          {preview.rows.map((item: any) => (
            <SaleHistoryRow
              key={item.sale}
              sale={item.sale}
              status={item.status}
              total={item.total}
            />
          ))}
        </div>
      }
    />
  );
}

function EmployeesPreview({ preview }: { preview: any }) {
  return (
    <PreviewShell
      title={preview.title}
      subtitle={preview.subtitle}
      sidebar={
        <>
          <SidebarPill
            icon={<IconUsersGroup className="size-4 text-foreground" />}
            label={preview.sidebar[0]}
            active
          />
          <SidebarPill
            icon={<IconUserCircle className="size-4 text-foreground" />}
            label={preview.sidebar[1]}
          />
          <SidebarPill
            icon={<IconSettings className="size-4 text-foreground" />}
            label={preview.sidebar[2]}
          />
        </>
      }
      content={
        <div className="grid gap-3">
          {preview.rows.map((item: any) => (
            <EmployeeRow
              key={item.name}
              name={item.name}
              role={item.role}
              status={item.status}
            />
          ))}
        </div>
      }
    />
  );
}

function CustomersPreview({ preview }: { preview: any }) {
  return (
    <PreviewShell
      title={preview.title}
      subtitle={preview.subtitle}
      sidebar={
        <>
          <SidebarPill
            icon={<IconSearch className="size-4 text-foreground" />}
            label={preview.sidebar[0]}
            active
          />
          <SidebarPill
            icon={<IconUserCircle className="size-4 text-foreground" />}
            label={preview.sidebar[1]}
          />
          <SidebarPill
            icon={<IconFileInvoice className="size-4 text-foreground" />}
            label={preview.sidebar[2]}
          />
        </>
      }
      content={
        <div className="grid grid-cols-[1fr_0.9fr] gap-4">
          <div className="grid gap-3">
            {preview.rows.map((item: any) => (
              <CustomerRow
                key={item.name}
                name={item.name}
                detail={item.detail}
                statusLabel={preview.activeBadge}
              />
            ))}
          </div>
          <div className="rounded-2xl border border-border bg-muted/20 p-4">
            <div className="text-sm font-medium text-foreground">
              {preview.cardTitle}
            </div>
            <div className="mt-4 grid gap-2">
              {preview.cardLines.map((item: any) => (
                <MiniLine
                  key={item.label}
                  label={item.label}
                  value={item.value}
                />
              ))}
            </div>
          </div>
        </div>
      }
    />
  );
}

function SettingsPreview({ preview }: { preview: any }) {
  return (
    <PreviewShell
      title={preview.title}
      subtitle={preview.subtitle}
      sidebar={
        <>
          <SidebarPill
            icon={<IconSettings className="size-4 text-foreground" />}
            label={preview.sidebar[0]}
            active
          />
          <SidebarPill
            icon={<IconBuildingStore className="size-4 text-foreground" />}
            label={preview.sidebar[1]}
          />
          <SidebarPill
            icon={<IconFileInvoice className="size-4 text-foreground" />}
            label={preview.sidebar[2]}
          />
        </>
      }
      content={
        <div className="grid grid-cols-[1fr_1fr] gap-4">
          <div className="rounded-2xl border border-border bg-background p-4">
            <div className="text-sm font-medium text-foreground">
              {preview.generalTitle}
            </div>
            <div className="mt-4 grid gap-2">
              {preview.generalLines.map((item: any) => (
                <MiniLine
                  key={item.label}
                  label={item.label}
                  value={item.value}
                />
              ))}
            </div>
          </div>
          <div className="grid gap-2">
            {preview.stats.map((item: any) => (
              <StatusTile
                key={item.label}
                label={item.label}
                value={item.value}
              />
            ))}
          </div>
        </div>
      }
    />
  );
}

function PublicPagePreview({ preview }: { preview: any }) {
  return (
    <PreviewShell
      title={preview.title}
      subtitle={preview.subtitle}
      sidebar={
        <>
          <SidebarPill
            icon={<IconWorld className="size-4 text-foreground" />}
            label={preview.sidebar[0]}
            active
          />
          <SidebarPill
            icon={<IconSearch className="size-4 text-foreground" />}
            label={preview.sidebar[1]}
          />
          <SidebarPill
            icon={<IconBarcode className="size-4 text-foreground" />}
            label={preview.sidebar[2]}
          />
        </>
      }
      content={
        <div className="grid grid-cols-[1fr_0.9fr] gap-4">
          <div className="rounded-2xl border border-border bg-background p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-foreground">
                  {preview.url}
                </div>
                <div className="text-xs text-muted-foreground">
                  {preview.urlLabel}
                </div>
              </div>
              <Badge variant="secondary">{preview.verifiedBadge}</Badge>
            </div>
            <div className="mt-4 grid gap-2">
              {preview.lines.map((item: any) => (
                <MiniLine
                  key={item.label}
                  label={item.label}
                  value={item.value}
                />
              ))}
            </div>
          </div>
          <div className="grid gap-2">
            {preview.products.map((item: any) => (
              <ProductCard
                key={item.name}
                name={item.name}
                price={item.price}
                subtitle={preview.productSubtitle}
              />
            ))}
          </div>
        </div>
      }
    />
  );
}

function MetricTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-background px-3 py-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 text-base font-semibold text-foreground">
        {value}
      </div>
    </div>
  );
}

function StatusTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-border bg-background px-4 py-3 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-foreground">{value}</span>
    </div>
  );
}

function MiniLine({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-border/70 bg-muted/20 px-3 py-2 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className={cn("text-foreground", strong && "font-semibold")}>
        {value}
      </span>
    </div>
  );
}

function ProductRow({
  name,
  meta,
  stock,
}: {
  name: string;
  meta: string;
  stock: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-border bg-background px-4 py-3">
      <div>
        <div className="text-sm font-medium text-foreground">{name}</div>
        <div className="text-xs text-muted-foreground">{meta}</div>
      </div>
      <span className="text-sm font-medium text-foreground">{stock}</span>
    </div>
  );
}

function SearchResultRow({ name, price }: { name: string; price: string }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-border bg-background px-4 py-3">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-2xl border border-border bg-muted/40">
          <IconPackage className="size-5 text-foreground" />
        </div>
        <div className="text-sm font-medium text-foreground">{name}</div>
      </div>
      <span className="text-sm font-semibold text-foreground">{price}</span>
    </div>
  );
}

function RegisterCard({
  name,
  detail,
  badge,
}: {
  name: string;
  detail: string;
  badge: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-border bg-background px-4 py-3">
      <div>
        <div className="text-sm font-medium text-foreground">{name}</div>
        <div className="text-xs text-muted-foreground">{detail}</div>
      </div>
      <Badge variant="outline">{badge}</Badge>
    </div>
  );
}

function SaleHistoryRow({
  sale,
  status,
  total,
}: {
  sale: string;
  status: string;
  total: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-border bg-background px-4 py-3">
      <div>
        <div className="text-sm font-medium text-foreground">{sale}</div>
        <div className="text-xs text-muted-foreground">{status}</div>
      </div>
      <div className="text-sm font-semibold text-foreground">{total}</div>
    </div>
  );
}

function EmployeeRow({
  name,
  role,
  status,
}: {
  name: string;
  role: string;
  status: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-border bg-background px-4 py-3">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-full border border-border bg-muted/40 text-sm font-medium text-foreground">
          {name
            .split(" ")
            .map((part) => part[0])
            .join("")
            .slice(0, 2)}
        </div>
        <div>
          <div className="text-sm font-medium text-foreground">{name}</div>
          <div className="text-xs text-muted-foreground">{role}</div>
        </div>
      </div>
      <Badge variant="outline">{status}</Badge>
    </div>
  );
}

function CustomerRow({
  name,
  detail,
  statusLabel,
}: {
  name: string;
  detail: string;
  statusLabel: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-border bg-background px-4 py-3">
      <div>
        <div className="text-sm font-medium text-foreground">{name}</div>
        <div className="text-xs text-muted-foreground">{detail}</div>
      </div>
      <Badge variant="outline">{statusLabel}</Badge>
    </div>
  );
}

function ProductCard({
  name,
  price,
  subtitle,
}: {
  name: string;
  price: string;
  subtitle: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-background p-3">
      <div className="text-sm font-medium text-foreground">{name}</div>
      <div className="mt-1 text-xs text-muted-foreground">{subtitle}</div>
      <div className="mt-3 text-sm font-semibold text-foreground">{price}</div>
    </div>
  );
}

function Cta({ lang, copy }: { lang: string; copy: FeaturePageCopy }) {
  return (
    <section className="bg-background">
      <div className="container mx-auto max-w-5xl px-4 py-16 text-center md:py-20">
        <Badge variant="secondary">Mart POS</Badge>
        <h2 className="mt-4 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
          {copy.cta.title}
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
          {copy.cta.description}
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link href={`/${lang}/signup`}>{copy.cta.primary}</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href={`/${lang}/pricing`}>{copy.cta.secondary}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

export default async function FeaturesPage({ params }: Props) {
  const { lang } = await params;
  const { t } = await initTranslations(lang, ["landing"]);
  const copy = getCopy(t);

  return (
    <main>
      <Header />
      <div className="overflow-x-hidden">
        <Hero lang={lang} copy={copy} />
        <FeaturesContent sections={copy.sections} previews={copy.previews} />
        <Cta lang={lang} copy={copy} />
        <Footer lang={lang} />
      </div>
    </main>
  );
}
