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

export async function ErrorCard({
  title,
  description,
  details,
  backUrl,
  retry = false,
  actionLabel,
  actionVariant = "secondary",
  hideSidebar = false,
  icon,
}: {
  title: string;
  description: string;
  details?: string;

  backUrl?: string;
  retry?: boolean;
  actionLabel?: string;
  actionVariant?: "default" | "secondary" | "outline";
  hideSidebar?: boolean;
  icon?: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value === "true";

  const ActionButton = () => {
    if (retry) {
      return (
        <Button variant={actionVariant} onClick={() => location.reload()}>
          {actionLabel || "Reintentar"}
        </Button>
      );
    }

    if (backUrl) {
      return (
        <Link href={backUrl}>
          <Button variant={actionVariant}>{actionLabel || "Volver"}</Button>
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
            Si el problema persiste, contacta al administrador.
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
        <SiteHeader>Checkout</SiteHeader>
        {Content}
      </ContainerWidth>
    </SidebarProvider>
  );
}
