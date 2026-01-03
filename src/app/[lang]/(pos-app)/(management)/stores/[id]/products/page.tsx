import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { getPlans } from "@/lib/getPlans";
import { createServer } from "@/lib/supabase/server";
import { IconArrowLeft, IconShieldOff } from "@tabler/icons-react";
import { IconAlertCircle } from "@tabler/icons-react";
import Link from "next/link";
import { HeaderSection } from "../components/header-section";
import { columns } from "./_components/columns";
import ProductDialog from "./_components/create-product-modal";
import { DataTable } from "./_components/data-table";
import { ProductFilters } from "./_components/product-filter";
import initTranslations from "@/i18n";
import { ExpiringProductsCard } from "./_components/expiring-products-card";
import { ExpiredProductsCard } from "./_components/expired-products-card";

export default async function ProductsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; lang: string }>;
  searchParams: Promise<{
    search?: string;
    productId?: string;
    sku?: string;
    status?: string;
    limit?: string;
    page?: string;
  }>;
}) {
  const supabase = await createServer();
  const { id: store_id, lang } = await params;
  const { t } = await initTranslations(lang, ["store-products"]);
  const SearchParams = await searchParams;
  const p_search = SearchParams.search || null;
  const p_product_id = SearchParams.productId || null;
  const p_sku = SearchParams.sku || null;
  const p_status = SearchParams.status || null;
  const p_limit = Number(SearchParams.limit) || 20;
  const p_page = Number(SearchParams.page) || 1;
  const p_offset = (p_page - 1) * p_limit;

  const { data: singleStore, error: storeError } = await supabase.rpc(
    "get_store_by_id",
    { p_store_id: store_id }
  );

  if (storeError) {
    return (
      <div className="text-red-600 p-4 bg-red-100 rounded-lg">
        <h2 className="font-semibold">{t("errors.store_load.title")}</h2>
        <p className="text-sm">
          {storeError.message || t("errors.store_load.message")}
        </p>
      </div>
    );
  }

  const DAYS = 7;

  const { data: expiringBatches, error: expiringError } = await supabase.rpc(
    "get_expiring_batches",
    { p_store_id: store_id, p_days: DAYS }
  );

  const { data: expiredBatches, error: expiredError } = await supabase.rpc(
    "get_expired_batches",
    { p_store_id: store_id }
  );

  // si falla, no rompas la página
  const expired = expiredError ? [] : (expiredBatches ?? []);
  const hasExpired = expired.length > 0;

  // si falla, no rompas la página: solo oculta la card
  const expiring = expiringError ? [] : (expiringBatches ?? []);
  const hasExpiring = expiring.length > 0;

  const { data: plan } = await supabase
    .rpc("get_subscription_by_store", {
      p_store_id: store_id,
      use_test_mode: process.env.SUPABASE_TEST_MODE || false,
    })
    .select("plan_name")
    .single();

  const { data: planUsage } = await supabase.rpc("get_plan_usage", {
    p_store_id: store_id,
  });

  const planLimits = getPlans().find((p) => p.name === plan?.plan_name);
  const maxProducts = planLimits?.max_products ?? 0;
  const usedProducts = planUsage?.products ?? 0;
  const hasReachedLimit = usedProducts >= maxProducts && maxProducts > 0;
  const canUpgradePlan = singleStore?.current_user_role === "owner";

  const hasActiveFilters =
    !!p_search || !!p_product_id || !!p_sku || !!p_status;

  // 🚫 Restricción por rol
  if (singleStore?.current_user_role === "cashier") {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon" className="bg-red-100 dark:bg-red-900/20">
            <IconShieldOff className="h-10 w-10 text-red-500 dark:text-red-400" />
          </EmptyMedia>
          <EmptyTitle>{t("access.restricted_title")}</EmptyTitle>
          <EmptyDescription>
            {t("access.restricted_description")}
          </EmptyDescription>
        </EmptyHeader>

        <EmptyContent>
          <Button asChild variant="outline">
            <Link href={`/stores/${store_id}`}>
              <IconArrowLeft className="mr-2 h-4 w-4" />
              {t("buttons.back_to_dashboard")}
            </Link>
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  const { data: products, error } = await supabase.rpc("get_store_products", {
    p_store_id: store_id,
    p_search,
    p_product_id,
    p_sku,
    p_status,
    p_limit,
    p_offset,
  });

  if (error) {
    return (
      <div className="text-red-600 p-4 bg-red-100 rounded-lg">
        <h2 className="font-semibold">{t("errors.products_load.title")}</h2>
        <p className="text-sm">
          {error.message || t("errors.products_load.message")}
        </p>
      </div>
    );
  }

  const productsWithCountry = products.map((product: any) => ({
    ...product,
    store_country: singleStore.country,
  }));

  <DataTable columns={columns} data={productsWithCountry} />;

  const hasProducts = products?.length > 0;

  return (
    <div className="space-y-6">
      {/* ⚠️ Mensaje de límite de plan */}
      {hasReachedLimit && plan?.plan_name === "free" && (
        <div
          className={`${
            canUpgradePlan
              ? "bg-amber-100 border-amber-300 text-amber-800"
              : "bg-red-100 border-red-300 text-red-800"
          } border px-4 py-3 rounded-md flex items-start gap-3`}
        >
          <IconAlertCircle
            className={`w-5 h-5 mt-0.5 flex-shrink-0 ${
              canUpgradePlan ? "text-amber-700" : "text-red-700"
            }`}
          />
          <div>
            <p className="font-semibold text-sm">{t("plan_limit.title")}</p>
            {canUpgradePlan ? (
              <p className="text-sm leading-tight opacity-90">
                {t("plan_limit.owner_message", {
                  used: usedProducts,
                  max: maxProducts,
                })}{" "}
                <Link
                  href="/billing"
                  className="underline font-medium hover:text-amber-900"
                >
                  {t("plan_limit.upgrade_link")}
                </Link>
                .
              </p>
            ) : (
              <p className="text-sm leading-tight opacity-90">
                {t("plan_limit.employee_message", {
                  used: usedProducts,
                  max: maxProducts,
                })}
              </p>
            )}
          </div>
        </div>
      )}

      {hasExpiring && (
        <ExpiringProductsCard storeId={store_id} days={DAYS} items={expiring} />
      )}

      {hasExpired && <ExpiredProductsCard storeId={store_id} items={expired} />}

      {/* 🧭 Encabezado */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
        <HeaderSection title={t("title")} description={t("description")} />
        <ProductDialog storeCountry={singleStore.country} storeId={store_id}>
          <Button size="sm" disabled={hasReachedLimit}>
            {t("buttons.create")}
          </Button>
        </ProductDialog>
      </div>

      {/* 🧮 Tabla de productos */}
      <div className="space-y-6">
        <ProductFilters
          initialValues={{
            search: p_search ?? "",
            productId: p_product_id ?? "",
            sku: p_sku ?? "",
            status: p_status ?? "",
            limit: p_limit,
            page: p_page,
          }}
        />

        {hasProducts ? (
          <DataTable columns={columns} data={productsWithCountry} />
        ) : hasActiveFilters ? (
          <DataTable columns={columns} data={[]} />
        ) : (
          <Empty>
            <EmptyHeader>
              <EmptyTitle>{t("empty.title")}</EmptyTitle>
              <EmptyDescription>{t("empty.description")}</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <ProductDialog
                storeCountry={singleStore.country}
                storeId={store_id}
              >
                <Button disabled={hasReachedLimit}>
                  {t("buttons.create")}
                </Button>
              </ProductDialog>
            </EmptyContent>
          </Empty>
        )}
      </div>
    </div>
  );
}
