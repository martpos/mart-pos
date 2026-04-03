import { POSHeader } from "@features/pos";
import initTranslations from "@/i18n";

export default async function Page({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const { t } = await initTranslations(lang, [
    "app-business-nav",
    "app-store-business-page",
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
      <div className="flex flex-1 flex-col gap-4 p-4">
        <h1 className="text-2xl font-semibold">{t("title")}</h1>
        <p className="text-muted-foreground">{t("description")}</p>
      </div>
    </>
  );
}
