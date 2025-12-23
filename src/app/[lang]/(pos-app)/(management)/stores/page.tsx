import { SiteHeader } from "@/components/site-header";
import initTranslations from "@/i18n";
import { redirect } from "next/navigation";
import { CardStore } from "./_components/card-store";
import { getUserStores } from "./get-user-stores";
import { cookies } from "next/headers";

export const revalidate = 600;

export default async function StoresPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const { t } = await initTranslations(lang, ["stores"]);
  const c = await cookies();
  const last_store_id = c.get("last_store_id")?.value;

  if (last_store_id) {
    redirect(`/stores/${last_store_id}`);
  }

  const stores = await getUserStores();

  if (!stores || stores.length === 0) {
    return (
      <div className="p-6 text-center text-muted-foreground">
        {t("no_stores")}
      </div>
    );
  }

  if (stores.length === 1) {
    redirect(`/stores/${stores[0].id}`);
  }

  const ownerStores = stores.filter((s) => s.is_owner);
  const employeeStores = stores.filter((s) => !s.is_owner);

  return (
    <>
      <SiteHeader>{t("title")}</SiteHeader>

      <div className="space-y-10 p-4 md:px-16 md:py-10">
        {ownerStores.length > 0 && (
          <section>
            <h2 className="mb-4 text-xl font-semibold">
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
            <h2 className="mb-4 text-xl font-semibold">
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
