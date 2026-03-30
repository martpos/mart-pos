import { SidebarInset } from "@/components/ui/sidebar";
import { getActiveStoreSessionAction } from "@/actions/store/get-active-store-session";
import POSHeader from "@/components/pos/pos-header";
import { POSSidebar } from "@/components/pos/pos-sidebar";
import { SidebarProviderApp } from "@/providers/sidebar-provider";
import { Metadata } from "next";
import { ReactNode } from "react";
import RouteTranslationsProvider from "@/components/route-translations-provider";
import initTranslations from "@/i18n";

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
    "app-general-settings",
    "app-sidebar",
    "app-sandbox-banner",
  ];
  const { t } = await initTranslations(lang, namespaces);

  return (
    <RouteTranslationsProvider lang={lang} namespaces={namespaces}>
      <SidebarProviderApp>
        <POSSidebar activeStore={activeStore} />
        <SidebarInset>
          <POSHeader
            buttons={[
              {
                title: t("actions.goToStore"),
                icon: "IconBuildingStore",
                href: "/store/dashboard",
                isPrimary: true,
              },
            ]}
          />
          {children}
        </SidebarInset>
      </SidebarProviderApp>
    </RouteTranslationsProvider>
  );
}
