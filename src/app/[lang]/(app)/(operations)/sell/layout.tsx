import { ReactNode } from "react";
import { getActiveStoreSessionAction } from "@/actions/store/get-active-store-session";
import SellLayoutClient from "./_components/sell-layout-client";
import RouteTranslationsProvider from "@/components/route-translations-provider";

export default async function Layout({
  children,
  params,
}: {
  children?: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const { data: activeStore } = await getActiveStoreSessionAction();
  const namespaces = [
    "app-common",
    "app-sell",
    "app-store-customers",
    "settings",
    "app-sandbox-banner",
  ];

  return (
    <RouteTranslationsProvider lang={lang} namespaces={namespaces}>
      <SellLayoutClient activeStore={activeStore}>{children}</SellLayoutClient>
    </RouteTranslationsProvider>
  );
}
