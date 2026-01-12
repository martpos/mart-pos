import { AppSidebar } from "@/components/app-sidebar";
import { ContainerWidth } from "@/components/container-width";
import { SiteHeader } from "@/components/site-header";
import { SidebarProvider } from "@/components/ui/sidebar";
import { cookies } from "next/headers";
import initTranslations from "@/i18n";
import { ProgressProvider } from "@/providers/business-progress-provider";

export default async function LayoutCheckout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value === "true";
  const { lang } = await params;
  const { t } = await initTranslations(lang, ["checkout"]);

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
      defaultOpen={defaultOpen}
    >
      <ProgressProvider>
        <AppSidebar variant="sidebar" collapsible="icon" />
        <ContainerWidth>
          <SiteHeader>{t("layout.header")}</SiteHeader>
          {children}
        </ContainerWidth>
      </ProgressProvider>
    </SidebarProvider>
  );
}
