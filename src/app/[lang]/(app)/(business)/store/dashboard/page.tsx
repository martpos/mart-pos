import POSHeader from "@/components/pos/pos-header";
import { ChartAreaInteractive } from "./_components/chart-area-interactive";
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
      <div className="sticky top-0">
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
          <span className="flex justify-center items-center text-center text-sm text-muted-foreground w-full">
            {t("page.moreMetrics", { ns: "app-store-dashboard" })}
          </span>
        </div>
      </div>
    </>
  );
}
