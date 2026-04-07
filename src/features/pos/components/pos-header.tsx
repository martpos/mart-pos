"use client";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import * as Icons from "@tabler/icons-react";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import React from "react";
import { useTranslation } from "react-i18next";
import { SandboxModeBanner } from "@/components/common/sandbox-mode-banner";
import { setPreferredDeviceEntryMode } from "../lib/device-mode";
import { usePOSDeviceMode } from "../hooks/use-pos-device-mode";

interface BreadcrumbLinkType {
  title: string;
  href: string;
}

interface ButtonType {
  title: string;
  icon?: keyof typeof Icons;
  isPrimary?: boolean;
  href?: string;
  onClick?: () => void;
  dataDemo?: string;
  disabled?: boolean;

  separatorBefore?: boolean; // NEW
}

interface POSHeaderProps {
  links?: BreadcrumbLinkType[];
  buttons?: ButtonType[];
  isStatic?: boolean;
  isStactic?: boolean;
}

const HIDDEN_BREADCRUMB_SEGMENTS = new Set(["store", "subscriptions"]);

const SEGMENT_TITLE_KEYS: Record<string, string> = {
  sell: "menu.sell",
  dashboard: "menu.dashboard",
  products: "menu.products",
  "stock-movements": "menu.stockMovements",
  "sales-history": "menu.salesHistory",
  "cash-registers": "menu.cashRegisters",
  "cash-closings": "menu.cashClosings",
  "electronic-invoicing": "menu.electronicInvoicing",
  employees: "menu.employees",
  customers: "menu.customers",
  suppliers: "menu.suppliers",
  settings: "menu.settings",
  usage: "menu.usage",
  invoices: "menu.invoices",
  plans: "menu.plans",
  ai: "menu.ai",
  "general-settings": "menu.generalSettings",
  "business-page": "menu.BusinessPage",
};

const ROUTE_TITLE_KEYS: Record<string, string> = {
  "/sell": "command.routes.sell",
  "/store/dashboard": "command.routes.storeDashboard",
  "/store/products": "command.routes.storeProducts",
  "/store/stock-movements": "command.routes.stockMovements",
  "/store/sales-history": "command.routes.salesHistory",
  "/store/cash-registers": "command.routes.cashRegisters",
  "/store/cash-closings": "menu.cashClosings",
  "/store/employees": "command.routes.employees",
  "/store/settings": "command.routes.storeSettings",
  "/store/electronic-invoicing": "command.routes.electronicInvoicing",
  "/subscriptions/usage": "command.routes.subscriptionsUsage",
  "/subscriptions/invoices": "command.routes.subscriptionsInvoices",
  "/subscriptions/plans": "command.routes.subscriptionsPlans",
  "/general-settings": "command.routes.generalSettings",
  "/settings/users": "command.routes.usersSettings",
  "/settings/taxes": "command.routes.taxesSettings",
  "/settings/printers": "command.routes.printersSettings",
  "/ai": "command.routes.ai",
  "/support/report-bug": "command.routes.reportBug",
};

export default function POSHeader({
  links,
  buttons,
  isStatic,
  isStactic,
}: POSHeaderProps) {
  const { t } = useTranslation("app-sidebar");
  const pathname = usePathname();
  const router = useRouter();
  const { lang }: { lang: string } = useParams();
  const { config: deviceConfig } = usePOSDeviceMode();
  const isStaticMode = isStatic ?? isStactic ?? false;
  const [hasMounted, setHasMounted] = React.useState(false);
  const isAdminDeviceMode =
    hasMounted && deviceConfig.preferredEntryMode === "admin";

  React.useEffect(() => {
    setHasMounted(true);
  }, []);

  const resolveTranslatedTitle = React.useCallback(
    (primaryKey?: string, fallbackKey?: string, rawSegment?: string) => {
      const primaryValue = primaryKey ? t(primaryKey) : null;
      if (primaryKey && primaryValue && primaryValue !== primaryKey) {
        return primaryValue;
      }

      const fallbackValue = fallbackKey ? t(fallbackKey) : null;
      if (fallbackKey && fallbackValue && fallbackValue !== fallbackKey) {
        return fallbackValue;
      }

      return rawSegment
        ? rawSegment.charAt(0).toUpperCase() +
            rawSegment.slice(1).replaceAll("-", " ")
        : "";
    },
    [t],
  );

  const defaultLinks = React.useMemo<BreadcrumbLinkType[]>(() => {
    const segments = pathname.split("/").filter(Boolean);
    const localeStrippedSegments =
      segments[0] === lang ? segments.slice(1) : segments;

    return localeStrippedSegments.reduce<BreadcrumbLinkType[]>(
      (acc, segment, index) => {
        const partialSegments = localeStrippedSegments.slice(0, index + 1);
        const hrefWithoutLang = `/${partialSegments.join("/")}`;
        const routeKey = ROUTE_TITLE_KEYS[hrefWithoutLang];
        const segmentKey = SEGMENT_TITLE_KEYS[segment];

        if (!routeKey && HIDDEN_BREADCRUMB_SEGMENTS.has(segment)) {
          return acc;
        }

        const title = resolveTranslatedTitle(routeKey, segmentKey, segment);

        acc.push({
          title,
          href: `/${lang}${hrefWithoutLang}`,
        });

        return acc;
      },
      [],
    );
  }, [lang, pathname, resolveTranslatedTitle]);

  const breadcrumbLinks = links || defaultLinks;

  const renderIcon = (iconName?: keyof typeof Icons) => {
    if (!iconName) return null;
    const IconComponent = Icons[
      iconName
    ] as unknown as React.ComponentType<any>;
    if (!IconComponent) return null;
    return <IconComponent className="size-5" />;
  };

  const mapButtonForDeviceMode = React.useCallback(
    (button: ButtonType): ButtonType => {
      if (!isAdminDeviceMode || button.href !== "/sell") return button;
      return {
        ...button,
        href: undefined,
        title: t("deviceMode.useAsPos", {
          defaultValue: "Usar este dispositivo como POS",
        }),
        onClick: () => {
          setPreferredDeviceEntryMode("pos");
          router.push(`/${lang}/sell`);
        },
      };
    },
    [isAdminDeviceMode, lang, router, t],
  );

  const resolvedButtons = React.useMemo(
    () => (buttons || []).map((button) => mapButtonForDeviceMode(button)),
    [buttons, mapButtonForDeviceMode],
  );
  const secondaryButtons = resolvedButtons.filter((b) => !b.isPrimary);
  const primaryButton = resolvedButtons.find((b) => b.isPrimary);

  return (
    <header className="bg-background sticky top-0 z-20 flexw-full items-center border-b ">
      <div className="flex flex-col">
        <SandboxModeBanner />
        <div className="flex items-center h-14 p-4 w-full justify-between">
          <div className="flex w-full items-center gap-3">
            <div className={isStaticMode ? "hidden" : "md:hidden shrink-0"}>
              <SidebarTrigger className="size-9 border" variant="outline" />
            </div>
            <Breadcrumb className="min-w-0 flex-1">
              <BreadcrumbList className="min-w-0">
                {breadcrumbLinks.map((link, index) => (
                  <React.Fragment key={link.href}>
                    {index !== 0 && (
                      <BreadcrumbSeparator
                        className={isStaticMode ? "block" : "hidden md:block"}
                      />
                    )}
                    <BreadcrumbItem
                      className={
                        isStaticMode
                          ? "block min-w-0 capitalize"
                          : "hidden min-w-0 capitalize md:block"
                      }
                    >
                      {index === breadcrumbLinks.length - 1 ? (
                        <BreadcrumbPage className="truncate">
                          {link.title}
                        </BreadcrumbPage>
                      ) : (
                        <BreadcrumbLink asChild>
                          <Link href={link.href} className="truncate">
                            {link.title}
                          </Link>
                        </BreadcrumbLink>
                      )}
                    </BreadcrumbItem>
                  </React.Fragment>
                ))}
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          <div className="flex w-fit shrink-0 items-center gap-3">
            {secondaryButtons.map((btn, idx) => (
              <React.Fragment key={idx + btn.title}>
                {btn.separatorBefore && (
                  <Separator
                    orientation="vertical"
                    className={
                      isStaticMode ? "mx-1 h-6" : "mx-1 h-6 hidden md:block"
                    }
                  />
                )}

                <Button
                  variant="secondary"
                  className={
                    isStaticMode
                      ? "flex size-11 w-fit px-3 justify-between border"
                      : "hidden md:flex size-11 md:w-fit md:px-3 justify-center md:justify-between border"
                  }
                  onClick={btn.onClick}
                  data-demo={btn.dataDemo}
                  disabled={btn.disabled}
                  size="icon-lg"
                  asChild={Boolean(btn.href) && !btn.disabled}
                >
                  {btn.href ? (
                    <Link
                      href={`/${lang}${btn.href}`}
                      className={
                        isStaticMode
                          ? "flex items-center justify-start gap-2"
                          : "flex items-center justify-center md:justify-start gap-2"
                      }
                      aria-label={btn.title}
                      title={btn.title}
                    >
                      {renderIcon(btn.icon)}
                      <span
                        className={isStaticMode ? "inline" : "hidden md:inline"}
                      >
                        {btn.title}
                      </span>
                    </Link>
                  ) : (
                    <span
                      className={
                        isStaticMode
                          ? "flex items-center justify-start gap-2"
                          : "flex items-center justify-center md:justify-start gap-2"
                      }
                      aria-label={btn.title}
                      title={btn.title}
                    >
                      {renderIcon(btn.icon)}
                      <span
                        className={isStaticMode ? "inline" : "hidden md:inline"}
                      >
                        {btn.title}
                      </span>
                    </span>
                  )}
                </Button>
              </React.Fragment>
            ))}

            {hasMounted && secondaryButtons.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="secondary"
                    size="icon-lg"
                    className={isStaticMode ? "hidden" : "md:hidden border"}
                    aria-label="More actions"
                    title="More actions"
                  >
                    <Icons.IconDots className="size-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="min-w-48">
                  {secondaryButtons.map((btn, idx) => {
                    const itemIcon = renderIcon(btn.icon);

                    if (btn.href) {
                      return (
                        <DropdownMenuItem key={idx + btn.title} asChild>
                          <Link
                            href={`/${lang}${btn.href}`}
                            className="cursor-pointer"
                          >
                            {itemIcon}
                            <span>{btn.title}</span>
                          </Link>
                        </DropdownMenuItem>
                      );
                    }

                    return (
                      <DropdownMenuItem
                        key={idx + btn.title}
                        onClick={btn.disabled ? undefined : btn.onClick}
                        className={btn.disabled ? "opacity-50" : "cursor-pointer"}
                        disabled={btn.disabled}
                      >
                        {itemIcon}
                        <span>{btn.title}</span>
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {primaryButton && (
              <React.Fragment>
                {primaryButton.separatorBefore && (
                  <Separator
                    orientation="vertical"
                    className={isStaticMode ? "h-6!" : "h-6! hidden md:block"}
                  />
                )}

                <Button
                  variant="default"
                  className={
                    isStaticMode
                      ? "w-fit px-3 justify-between"
                      : "md:w-fit md:px-3 justify-center md:justify-between"
                  }
                  onClick={primaryButton.onClick}
                  data-demo={primaryButton.dataDemo}
                  disabled={primaryButton.disabled}
                  size="icon-lg"
                  asChild={Boolean(primaryButton.href) && !primaryButton.disabled}
                >
                  {primaryButton.href ? (
                    <Link
                      href={`/${lang}${primaryButton.href}`}
                      className={
                        isStaticMode
                          ? "flex items-center justify-start gap-2"
                          : "flex items-center justify-center md:justify-start gap-2"
                      }
                      aria-label={primaryButton.title}
                      title={primaryButton.title}
                    >
                      {renderIcon(primaryButton.icon)}
                      <span
                        className={isStaticMode ? "inline" : "hidden md:inline"}
                      >
                        {primaryButton.title}
                      </span>
                    </Link>
                  ) : (
                    <div
                      className={
                        isStaticMode
                          ? "flex items-center justify-start gap-2"
                          : "flex items-center justify-center md:justify-start gap-2"
                      }
                      aria-label={primaryButton.title}
                      title={primaryButton.title}
                    >
                      {renderIcon(primaryButton.icon)}
                      <span
                        className={isStaticMode ? "inline" : "hidden md:inline"}
                      >
                        {primaryButton.title}
                      </span>
                    </div>
                  )}
                </Button>
              </React.Fragment>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
