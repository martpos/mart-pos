import { SidebarInset } from "@/components/ui/sidebar";
import { getActiveStoreSessionAction } from "@/actions/store/get-active-store-session";
import { POSSidebar } from "@/components/pos/pos-sidebar";
import { SidebarProviderApp } from "@/providers/sidebar-provider";
import { Metadata } from "next";
import { ReactNode } from "react";
import { HeaderNavSubscriptions } from "./_components/header-nav-subscriptions";
import RouteTranslationsProvider from "@/components/route-translations-provider";

export const metadata: Metadata = {
  title: "Mart POS",
};

export default async function LayoutBusiness({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const { data: activeStore } = await getActiveStoreSessionAction();
  const namespaces = [
    "app-common",
    "app-subscriptions",
    "app-sidebar",
    "app-sandbox-banner",
  ];

  return (
    <RouteTranslationsProvider lang={lang} namespaces={namespaces}>
      <SidebarProviderApp>
        <POSSidebar activeStore={activeStore} />
        <SidebarInset>
          <HeaderNavSubscriptions />
          {children}
        </SidebarInset>
      </SidebarProviderApp>
    </RouteTranslationsProvider>
  );
}
