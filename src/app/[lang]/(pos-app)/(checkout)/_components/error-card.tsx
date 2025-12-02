import { AppSidebar } from "@/components/app-sidebar";
import { ContainerWidth } from "@/components/container-width";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { SidebarProvider } from "@/components/ui/sidebar";
import { cookies } from "next/headers";
import Link from "next/link";
import initTranslations from "@/i18n";
import clsx from "clsx";

export async function ErrorCard({
  title,
  description,
  details,
  backUrl,
  actionLabel,
  actionVariant = "default",
  hideSidebar = false,
  icon,
  lang,
  debug = false,
}: {
  title: string;
  description: string;
  serenity?: string;
  details?: string;
  backUrl?: string;
  actionLabel?: string;
  actionVariant?:
    | "default"
    | "secondary"
    | "outline"
    | "ghost"
    | "link"
    | "destructive";
  hideSidebar?: boolean;
  icon?: React.ReactNode;
  lang?: string;
  debug?: boolean;
}) {
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value === "true";
  const { t } = await initTranslations(lang || "es", ["checkout"]);

  const Content = (
    <div className="w-full h-full flex items-center justify-center p-10">
      <div className={clsx("max-w-lg w-full rounded-lg p-6")}>
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="default">
              {icon ?? <span className={clsx("text-3xl")}>!</span>}
            </EmptyMedia>

            <EmptyTitle>{title}</EmptyTitle>

            <EmptyDescription>{description}</EmptyDescription>
          </EmptyHeader>

          <EmptyContent className="space-y-4">
            {/* Botón */}
            {backUrl && (
              <Link href={backUrl}>
                <Button variant={actionVariant}>
                  {actionLabel || t("error-card.fallbackAction")}
                </Button>
              </Link>
            )}

            {/* Detalle técnico solo debug */}
            {debug && details && (
              <pre className="text-xs text-red-700 bg-red-100 border border-red-300 p-3 rounded-md whitespace-pre-wrap mt-4">
                {details}
              </pre>
            )}
          </EmptyContent>
        </Empty>
      </div>
    </div>
  );

  // Vista sin sidebar
  if (hideSidebar) return Content;

  // Vista con SidebarProvider (NO tocar)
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
      <AppSidebar variant="sidebar" collapsible="icon" />
      <ContainerWidth>
        <SiteHeader>{t("layout.header")}</SiteHeader>
        {Content}
      </ContainerWidth>
    </SidebarProvider>
  );
}
