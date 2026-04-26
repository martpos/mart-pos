import { POSHeader } from "@features/pos";
import { ChartAreaInteractive } from "./_components/chart-area-interactive";
import { AdditionalMetrics } from "./_components/additional-metrics";
import { SectionCards } from "./_components/section-cards";
import initTranslations from "@/i18n";

export default async function Page({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const { t } = await initTranslations(lang, [
    "app-business-nav",
    "app-store-dashboard",
  ]);

  return (
    <>
      <div className="sticky z-30 top-0">
        <POSHeader
          buttons={[
            {
              title: t("actions.goToSell", { ns: "app-business-nav" }),
              icon: "IconShoppingCart",
              isPrimary: true,
              href: "/sell",
            },
          ]}
        />
      </div>
      <div className="@container/main flex flex-col gap-2">
        <div className="flex flex-col gap-4 p-4">
          <SectionCards />
          <ChartAreaInteractive />
          <AdditionalMetrics />
          <div className="px-6 py-2 text-center text-sm text-muted-foreground">
            {t("page.moreMetricsBusiness", {
              ns: "app-store-dashboard",
              defaultValue:
                "Próximamente estarán disponibles más métricas clave para tu negocio.",
            })}
          </div>
        </div>
      </div>
    </>
  );
}
