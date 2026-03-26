import { SidebarInset } from "@/components/ui/sidebar";
import { getActiveStoreSessionAction } from "@/actions/store/get-active-store-session";
import { POSSidebar } from "@/components/pos/pos-sidebar";
import { SidebarProviderApp } from "@/providers/sidebar-provider";
import RouteTranslationsProvider from "@/components/route-translations-provider";
import initTranslations from "@/i18n";
import { MposCoreBridgeProvider } from "@/lib/mpos-core/bridge-controller";
import { PrintersHeader } from "./printers-header";
import { PrintersNav } from "./printers-nav";

export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const { data: activeStore } = await getActiveStoreSessionAction();
  const namespaces = ["app-common", "app-sidebar", "settings"];
  await initTranslations(lang, namespaces);

  return (
    <RouteTranslationsProvider lang={lang} namespaces={namespaces}>
      <MposCoreBridgeProvider>
        <SidebarProviderApp>
          <POSSidebar activeStore={activeStore} />
          <SidebarInset>
            <PrintersHeader />
            <PrintersNav />
            {children}
          </SidebarInset>
        </SidebarProviderApp>
      </MposCoreBridgeProvider>
    </RouteTranslationsProvider>
  );
}
