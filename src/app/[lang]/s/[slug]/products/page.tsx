import initTranslations from "@/i18n";
import { getPublicStoreBySlug } from "@/features/stores/queries/get-public-store";
import { shouldBypassNextImageOptimization } from "@/lib/image-utils";
import { IconChevronLeft } from "@tabler/icons-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CatalogAllProducts } from "../_components/catalog-all-products";

export default async function StoreProductsPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  const { t } = await initTranslations(lang, ["app-public-store"]);

  const store = await getPublicStoreBySlug(slug);
  if (!store) notFound();

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-4 py-5">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link
            href={`/${lang}/s/${slug}`}
            className="flex items-center gap-3 text-muted-foreground hover:text-foreground transition-colors"
          >
            <IconChevronLeft className="h-5 w-5 shrink-0" />
            {store.logo_url ? (
              <div className="relative h-8 w-8 shrink-0">
                <Image
                  src={store.logo_url}
                  alt={store.store_name}
                  fill
                  className="rounded-lg object-cover"
                  sizes="32px"
                  unoptimized={shouldBypassNextImageOptimization(store.logo_url)}
                />
              </div>
            ) : null}
          </Link>
          <h1 className="font-semibold">
            {t("products.title")} · {store.store_name}
          </h1>
        </div>

        <CatalogAllProducts
          slug={slug}
          currencyCode={store.currency_code}
          whatsappUrl={store.whatsapp_url}
          storeName={store.store_name}
        />
      </div>
    </div>
  );
}
