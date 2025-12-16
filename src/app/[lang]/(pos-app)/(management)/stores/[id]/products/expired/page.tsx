import { createServer } from "@/lib/supabase/server";
import initTranslations from "@/i18n";
import { HeaderSection } from "../../components/header-section";
import {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/components/ui/empty";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ExpiredBatchesTable } from "../_components/expired-batches-table";

export default async function PageExpired({
  params,
}: {
  params: Promise<{ id: string; lang: string }>;
}) {
  const supabase = await createServer();
  const { id: storeId, lang } = await params;
  const { t } = await initTranslations(lang, ["store-products"]);

  // 🔐 Validar acceso a la tienda
  const { data: store, error: storeError } = await supabase.rpc(
    "get_store_by_id",
    { p_store_id: storeId }
  );

  if (storeError) {
    return <div>{t("expired.errors.load_store")}</div>;
  }

  if (!["owner", "admin"].includes(store.current_user_role)) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>{t("access.restricted_title")}</EmptyTitle>
          <EmptyDescription>
            {t("access.restricted_description")}
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild variant="outline">
            <Link href={`/stores/${storeId}/products`}>
              {t("expired.actions.back_to_products")}
            </Link>
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  // 📦 Obtener batches vencidos
  const { data: expired, error } = await supabase.rpc("get_expired_batches", {
    p_store_id: storeId,
  });

  if (error) {
    return <div>{t("expired.errors.load_expired")}</div>;
  }

  const hasExpired = expired && expired.length > 0;

  return (
    <div className="space-y-6">
      <HeaderSection
        title={t("expired.title")}
        description={t("expired.description")}
      />

      {!hasExpired ? (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>{t("expired.empty_title")}</EmptyTitle>
            <EmptyDescription>
              {t("expired.empty_description")}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button asChild variant="outline">
              <Link href={`/stores/${storeId}/products`}>
                {t("expired.actions.back_to_products")}
              </Link>
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <ExpiredBatchesTable storeId={storeId} items={expired} />
      )}
    </div>
  );
}
