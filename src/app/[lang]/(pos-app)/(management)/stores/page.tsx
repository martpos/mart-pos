import { SiteHeader } from "@/components/site-header";
import initTranslations from "@/i18n";
import { createServer } from "@/lib/supabase/server";
import { CardStore } from "./_components/card-store";
import { StartTourStore } from "./_components/tour-stores";

export default async function StoresPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const supabase = await createServer();
  const { lang } = await params;
  const { t } = await initTranslations(lang, ["stores"]);

  const { data: stores, error: storesError } = await supabase
    .rpc("get_user_stores")
    .select(
      "id, name, logo_url, is_active, created_at, currency_code, default_tax, address, phone, legal_name, tax_id, business_id, is_owner"
    );

  if (storesError) {
    return (
      <div>{t("errors.load_error", { message: storesError.message })}</div>
    );
  }

  if (!stores || stores.length === 0) {
    return (
      <div className="p-6 text-center text-muted-foreground">
        {t("no_stores")}
      </div>
    );
  }

  const ownerStores = stores.filter((s) => s.is_owner);
  const employeeStores = stores.filter((s) => !s.is_owner);

  return (
    <>
      <StartTourStore store_id={stores[0].id}></StartTourStore>
      <SiteHeader>{t("title")}</SiteHeader>
      <div
        id="tour-stores"
        className="h-full w-full space-y-10 p-4 py-6 md:px-16 md:py-10"
      >
        {ownerStores.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold mb-4 text-foreground">
              {t("sections.owner")}
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {ownerStores.map((store) => (
                <CardStore key={store.id} store={store} lang={lang} />
              ))}
            </div>
          </section>
        )}

        {employeeStores.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold mb-4 text-foreground">
              {t("sections.employee")}
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {employeeStores.map((store) => (
                <CardStore key={store.id} store={store} lang={lang} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
