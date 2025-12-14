import { AppSidebar } from "@/components/app-sidebar";
import { ContainerWidth } from "@/components/container-width";
import { SiteHeader } from "@/components/site-header";
import { SidebarProvider } from "@/components/ui/sidebar";
import initTranslations from "@/i18n";
import { IconLoader } from "@tabler/icons-react";
import { cookies } from "next/headers";

export default async function loading() {
  const cookieStore = await cookies();
  const lang = cookieStore.get("NEXT_LOCALE")?.value || "es";
  const { t } = await initTranslations(lang, ["checkout"]);

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
      defaultOpen={false}
    >
      <AppSidebar variant="sidebar" collapsible="icon" />
      <ContainerWidth>
        <SiteHeader>{t("layout.header")}</SiteHeader>
        <div className="h-full w-full flex items-center justify-center">
          <IconLoader className="animate-spin h-5 w-5 text-muted-foreground" />
        </div>
      </ContainerWidth>
    </SidebarProvider>
  );
}
