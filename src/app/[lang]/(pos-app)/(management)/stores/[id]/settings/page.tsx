import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import initTranslations from "@/i18n";
import { createServer } from "@/lib/supabase/server";
import { IconShieldOff } from "@tabler/icons-react";
import { IconArrowLeft } from "@tabler/icons-react";
import Link from "next/link";
import { HeaderSection } from "../components/header-section";
import DesactiveStoreFormCard from "./_components/desactive-store-form-card";
import StoreSettingsCard from "./_components/store-settings-card";
import StoreLogoCard from "./_components/store-logo-card";

export default async function PageSettingsStore({
  params,
}: {
  params: Promise<{ id: string; lang: string }>;
}) {
  const supabase = await createServer();
  const { id: storeId, lang } = await params;
  const { t } = await initTranslations(lang, ["store-settings"]);

  const { data: singleStore, error: storeError } = await supabase.rpc(
    "get_store_by_id",
    { p_store_id: storeId }
  );

  if (singleStore?.current_user_role !== "owner") {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon" className="bg-red-100 dark:bg-red-900/20">
            <IconShieldOff className="h-10 w-10 text-red-500 dark:text-red-400" />
          </EmptyMedia>
          <EmptyTitle>{t("page.restricted_title")}</EmptyTitle>
          <EmptyDescription
            dangerouslySetInnerHTML={{
              __html: t("page.restricted_description"),
            }}
          />
        </EmptyHeader>

        <EmptyContent>
          <Button asChild variant="outline">
            <Link href={`/stores/${storeId}`}>
              <IconArrowLeft className="mr-2 h-4 w-4" />
              {t("page.restricted_back")}
            </Link>
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  if (storeError || !singleStore) {
    return (
      <div className="p-6">
        {t("page.error_loading")} {storeError?.message}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <HeaderSection
        title={t("page.title")}
        description={t("page.description")}
      />
      <StoreLogoCard store={singleStore} />
      <StoreSettingsCard store={singleStore} />
      <DesactiveStoreFormCard store={singleStore} />
    </div>
  );
}
