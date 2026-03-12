import { ComingSoon } from "@/components/pos/coming-soon";
import { SuppliersListPreview } from "./_components/suppliers-list-preview";
import initTranslations from "@/i18n";

export default async function Page({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const { t } = await initTranslations(lang, ["app-store-suppliers"]);

  return (
    <div className="flex items-center justify-center h-full">
      <ComingSoon
        title={t("comingSoon.title")}
        description={t("comingSoon.description")}
        features={[
          {
            title: t("comingSoon.features.management.title"),
            description: t("comingSoon.features.management.description"),
            icon: "IconUsersGroup",
          },
          {
            title: t("comingSoon.features.history.title"),
            description: t("comingSoon.features.history.description"),
            icon: "IconClipboardList",
          },
          {
            title: t("comingSoon.features.payments.title"),
            description: t("comingSoon.features.payments.description"),
            icon: "IconReceipt2",
          },
        ]}
      >
        <SuppliersListPreview />
      </ComingSoon>
    </div>
  );
}
