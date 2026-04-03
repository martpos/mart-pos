import { Icons } from "@/components/common/icons";
import { PageTitle, Text } from "@/components/common/typography";
import Link from "next/link";
import { SaleSearchForm } from "./_components/sale-search-form";
import initTranslations from "@/i18n";

interface PageProps {
  params: Promise<{ lang: string }>;
}

export default async function PublicSaleSearchPage({ params }: PageProps) {
  const { lang } = await params;
  const { t } = await initTranslations(lang, ["app-sale"]);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-1 items-center justify-center">
        <div className="w-full max-w-xl space-y-6 text-center">
          <div className="space-y-2">
            <Icons.logo className="mx-auto h-7 w-7" />
            <PageTitle className="text-2xl">{t("search.title")}</PageTitle>
            <Text variant="muted" className="mx-auto max-w-xl">
              {t("search.description")}
            </Text>
          </div>

          <SaleSearchForm />
        </div>
      </div>

      <footer className="pt-4 text-center">
        <Text asChild variant="caption" className="inline-block">
          <span>
            {t("common.poweredBy")}{" "}
            <Link
              href={`/${lang}`}
              className="cursor-pointer underline-offset-2 hover:underline"
            >
              Mart POS
            </Link>
          </span>
        </Text>
      </footer>
    </main>
  );
}
