import { LoadingRedirect } from "@/components/loading-redirect";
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
import { IconBuildingStore } from "@tabler/icons-react";
import Link from "next/link";
import { ErrorCard } from "../_components/error-card";
import { StoreList } from "./_components/store-item";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { PersistLastStore } from "../../_components/persist-last-store";

export default async function PageCheckoutSelectStore({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const { t } = await initTranslations(lang, ["checkout"]);
  const c = await cookies();
  const last_store_id = c.get("last_store_id")?.value;
  const last_cash_register_id = c.get("last_cash_register_id")?.value;

  if (last_store_id) {
    if (last_cash_register_id) {
      redirect(`/checkout/${last_store_id}/${last_cash_register_id}`);
    }
    redirect(`/checkout/${last_store_id}`);
  }

  const supabase = await createServer();

  const { data: stores, error: storesError } = await supabase
    .rpc("get_user_stores")
    .select("id, name, logo_url, is_active, is_owner, address");

  if (storesError) {
    return (
      <ErrorCard
        title={t("selectStore.errorTitle")}
        description={t("selectStore.errorDescription")}
        hideSidebar
        details={storesError.message}
        lang={lang}
      />
    );
  }

  if (!stores?.length) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <IconBuildingStore />
            </EmptyMedia>
            <EmptyTitle>{t("selectStore.emptyTitle")}</EmptyTitle>
            <EmptyDescription>
              {t("selectStore.emptyDescription")}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button asChild>
              <Link href="/">{t("selectStore.emptyButton")}</Link>
            </Button>
          </EmptyContent>
        </Empty>
      </div>
    );
  }

  if (stores.length === 1) {
    return (
      <PersistLastStore storeId={stores[0].id}>
        <LoadingRedirect to={`/checkout/${stores[0].id}`} />;
      </PersistLastStore>
    );
  }

  const ownerStores = stores.filter((s: any) => s.is_owner);
  const otherStores = stores.filter((s: any) => !s.is_owner);

  return (
    <div className="p-10 mt-10 space-y-10 max-w-2xl mx-auto">
      <div className="flex items-center justify-center flex-col">
        <h1 className="font-semibold text-lg">{t("selectStore.title")}</h1>
        <p className="text-muted-foreground text-sm">
          {t("selectStore.description")}
        </p>
      </div>

      {ownerStores.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-semibold">{t("selectStore.ownerStores")}</h2>
          <StoreList stores={ownerStores} />
        </div>
      )}

      {otherStores.length > 0 && (
        <div className="space-y-3 pt-6">
          <h2 className="font-semibold">{t("selectStore.otherStores")}</h2>
          <StoreList stores={otherStores} />
        </div>
      )}
    </div>
  );
}
