import { AppSidebar } from "@/components/app-sidebar";
import { ContainerWidth } from "@/components/container-width";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SidebarProvider } from "@/components/ui/sidebar";
import { cookies } from "next/headers";
import Link from "next/link";
import initTranslations from "@/i18n";

export async function ErrorCard({
  title,
  description,
  details,
  backUrl,
  actionLabel,
  actionVariant = "secondary",
  hideSidebar = false,
  icon,
  lang,
}: {
  title: string;
  description: string;
  details?: string;

  backUrl?: string;
  actionLabel?: string;
  actionVariant?: "default" | "secondary" | "outline";
  hideSidebar?: boolean;
  icon?: React.ReactNode;
  lang?: string;
}) {
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value === "true";
  const { t } = await initTranslations(lang || "es", ["checkout"]);

  const ActionButton = () => {
    if (backUrl) {
      return (
        <Link href={backUrl}>
          <Button variant={actionVariant}>
            {actionLabel || t("error-card.fallbackAction")}
          </Button>
        </Link>
      );
    }

    return null;
  };

  const Content = (
    <div className="w-full h-full flex items-center justify-center p-10">
      <Card className="max-w-lg w-full">
        <CardHeader className="space-y-3">
          {icon && <div className="text-4xl">{icon}</div>}

          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>

        {details && (
          <CardContent>
            <pre className="text-xs text-red-600 bg-red-50 border border-red-200 p-3 rounded-md whitespace-pre-wrap">
              {details}
            </pre>
          </CardContent>
        )}

        <CardFooter className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {t("error-card.footerNote")}
          </p>

          <ActionButton />
        </CardFooter>
      </Card>
    </div>
  );

  if (hideSidebar) {
    return <>{Content}</>;
  }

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
