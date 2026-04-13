import { Metadata } from "next";
import AppLayoutClient from "./_components/app-layout-client";
import { getActiveStoreSessionAction } from "@features/stores";
import { getStoresAction } from "@features/stores";
import { checkUserBusinessStatusAction } from "@features/stores";
import { QueryProvider } from "@/providers/query-provider";
import { redirect } from "next/navigation";
import RouteTranslationsProvider from "@/components/route-translations-provider";

export const metadata: Metadata = {
  title: "Mart POS",
};

export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const { data: status, error } = await checkUserBusinessStatusAction();
  const shouldRedirectToSetup =
    !error && !!status && (!status.has_business || !status.has_employee);

  if (shouldRedirectToSetup) {
    redirect(`/${lang}/setup`);
  }
  const { data: stores } = await getStoresAction();
  const { data: activeStore } = await getActiveStoreSessionAction();
  let resolvedRole = activeStore?.employee_role ?? null;
  if (!resolvedRole && Array.isArray(stores) && stores.length === 1) {
    resolvedRole = Array.isArray(stores) ? (stores[0]?.employee_role ?? null) : null;
  }
  if (resolvedRole === "cashier") {
    redirect(`/${lang}/employee`);
  }

  return (
    <RouteTranslationsProvider
      lang={lang}
      namespaces={[
        "app-common",
        "app-sidebar",
        "app-sandbox-banner",
        "app-general-settings",
        "app-sell",
      ]}
    >
      <QueryProvider>
        <AppLayoutClient
          activeStore={activeStore}
          storesCount={Array.isArray(stores) ? stores.length : 0}
        >
          {children}
        </AppLayoutClient>
      </QueryProvider>
    </RouteTranslationsProvider>
  );
}
