import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HeaderSection } from "../components/header-section";
import {
  IconTrendingDown,
  IconChartBar,
  IconPackage,
} from "@tabler/icons-react";
import initTranslations from "@/i18n";

export default async function PageReports({
  params,
}: {
  params: Promise<{ id: string; lang: string }>;
}) {
  const { lang, id: storeId } = await params;
  const { t } = await initTranslations(lang, ["reports"]);

  return (
    <div className="space-y-8">
      <HeaderSection title={t("title")} description={t("description")} />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* 📉 Merma */}
        <Link href={`/${lang}/stores/${storeId}/reports/waste`}>
          <Card className="cursor-pointer hover:border-primary transition">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">{t("waste.title")}</CardTitle>
              <IconTrendingDown className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                {t("waste.description")}
              </p>
            </CardContent>
          </Card>
        </Link>

        {/* 📊 Ventas (placeholder futuro) */}
        <Card className="opacity-50 cursor-not-allowed">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">{t("sales.title")}</CardTitle>
            <IconChartBar className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {t("sales.coming_soon")}
            </p>
          </CardContent>
        </Card>

        {/* 📦 Inventario (placeholder futuro) */}
        <Card className="opacity-50 cursor-not-allowed">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">{t("inventory.title")}</CardTitle>
            <IconPackage className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {t("inventory.coming_soon")}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
