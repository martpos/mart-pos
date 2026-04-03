import { createServer } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Text } from "@/components/common/typography";
import Link from "next/link";
import { PublicSaleResult } from "../_components/public-sale-result";
import initTranslations from "@/i18n";

interface PageProps {
  params: Promise<{ lang: string; query: string }>;
}

export const dynamic = "force-dynamic";

export default async function PublicSaleByQueryPage({ params }: PageProps) {
  const { lang, query } = await params;
  const { t } = await initTranslations(lang, ["app-sale"]);
  const decodedQuery = decodeURIComponent(query ?? "").trim();
  const supabase = await createServer();

  const { data, error } = await supabase.rpc(
    "get_public_sale_by_number_or_cufe",
    {
      p_query: decodedQuery,
    },
  );

  const found = Boolean(data?.found);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex-1">
        {error ? (
          <Card className="border-red-500/30 bg-red-500/5">
            <CardHeader>
              <CardTitle className="text-base text-red-700">
                {t("result.errorTitle")}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-red-700">
              {error.message}
            </CardContent>
          </Card>
        ) : !found ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("result.notFoundTitle")}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              {t("result.notFoundDescription")}
            </CardContent>
          </Card>
        ) : (
          <PublicSaleResult data={data} />
        )}
      </div>

      <footer className="mt-auto pt-4 text-center">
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
