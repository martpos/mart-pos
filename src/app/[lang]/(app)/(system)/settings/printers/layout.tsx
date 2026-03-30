import { getActiveStoreSessionAction } from "@/actions/store/get-active-store-session";
import { POSSidebar } from "@/components/pos/pos-sidebar";
import RouteTranslationsProvider from "@/components/route-translations-provider";
import { SidebarInset } from "@/components/ui/sidebar";
import initTranslations from "@/i18n";
import { MposCoreBridgeProvider } from "@/lib/mpos-core/bridge-controller";
import { SidebarProviderApp } from "@/providers/sidebar-provider";
import { PrintersHeader } from "./printers-header";

export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const { data: activeStore } = await getActiveStoreSessionAction();
  const namespaces = [
    "app-common",
    "app-sidebar",
    "settings",
    "app-sandbox-banner",
  ];
  await initTranslations(lang, namespaces);

  return (
    <RouteTranslationsProvider lang={lang} namespaces={namespaces}>
      <MposCoreBridgeProvider>
        <SidebarProviderApp>
          <POSSidebar activeStore={activeStore} />
          <SidebarInset>
            <div className="sticky top-0 z-30">
              <PrintersHeader />
            </div>
            {children}
          </SidebarInset>
        </SidebarProviderApp>
      </MposCoreBridgeProvider>
    </RouteTranslationsProvider>
  );
}
