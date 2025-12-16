"use client";

import i18nConfig from "@/i18n-config";
import {
  IconBox,
  IconBrandStocktwits,
  IconCashRegister,
  IconInvoice,
  IconLayout,
  IconReport,
  IconSettings2,
  IconUsers,
} from "@tabler/icons-react";
import { useCurrentLocale } from "next-i18n-router/client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation } from "react-i18next";

interface StoreNavProps {
  storeId: string;
  singleStore: {
    id: string;
    name: string;
    logo_url?: string | null;
    created_at: string;
    currency_code?: string | null;
    address?: string | null;
    phone?: string | null;
    current_user_role: "owner" | "admin" | "cashier";
  };
}

export function StoreNav({ storeId, singleStore }: StoreNavProps) {
  const pathname = usePathname();
  const lang = useCurrentLocale(i18nConfig);
  const { t } = useTranslation("store");
  const userRole = singleStore.current_user_role;

  const links = [
    {
      key: "dashboard",
      href: `/${lang}/stores/${storeId}`,
      label: t("nav.dashboard"),
      icon: <IconLayout className="h-4 w-4" />,
      exact: true,
      visibleFor: ["owner", "admin"],
    },
    {
      key: "reports",
      href: `/${lang}/stores/${storeId}/reports`,
      label: "Reports",
      icon: <IconReport className="h-4 w-4" />,
      exact: true,
      visibleFor: ["owner", "admin"],
    },
    {
      key: "products",
      href: `/${lang}/stores/${storeId}/products`,
      label: t("nav.products"),
      icon: <IconBox className="h-4 w-4" />,
      visibleFor: ["owner", "admin"],
    },
    {
      key: "employees",
      href: `/${lang}/stores/${storeId}/employees`,
      label: t("nav.employees"),
      icon: <IconUsers className="h-4 w-4" />,
      visibleFor: ["owner", "admin", "cashier"],
    },
    {
      key: "cash-registers",
      href: `/${lang}/stores/${storeId}/cash-registers`,
      label: t("nav.cash_registers"),
      icon: <IconCashRegister className="h-4 w-4" />,
      visibleFor: ["owner", "admin", "cashier"],
    },
    {
      key: "sales-history",
      href: `/${lang}/stores/${storeId}/sales-history`,
      label: t("nav.sales_history"),
      icon: <IconInvoice className="h-4 w-4" />,
      visibleFor: ["owner", "admin"],
    },
    {
      key: "stock-movements",
      href: `/${lang}/stores/${storeId}/stock-movements`,
      label: t("nav.stock_movements"),
      icon: <IconBrandStocktwits className="h-4 w-4" />,
      visibleFor: ["owner", "admin"],
    },
    {
      key: "configurations",
      href: `/${lang}/stores/${storeId}/settings`,
      label: t("nav.configurations"),
      icon: <IconSettings2 className="h-4 w-4" />,
      visibleFor: ["owner", "admin"],
    },
  ];

  const filteredLinks = links.filter((link) =>
    link.visibleFor.includes(userRole)
  );

  const activeKey =
    filteredLinks.find((link) =>
      link.exact ? pathname === link.href : pathname.startsWith(link.href)
    )?.key ?? "dashboard";

  return (
    <Tabs
      value={activeKey}
      className="w-full bg-transparent overflow-x-auto scrollbar-none"
    >
      <TabsList className="flex justify-start gap-1 bg-transparent px-1 py-1 w-max">
        {filteredLinks.map((link) => (
          <TabsTrigger
            key={link.key}
            value={link.key}
            asChild
            className="data-[state=active]:shadow-none data-[state=active]:bg-muted w-fit data-[state=active]:text-primary text-muted-foreground hover:text-foreground transition-colors"
          >
            <Link
              href={link.href}
              className="flex items-center gap-2 px-3 py-2 rounded-md"
            >
              {link.icon}
              <span>{link.label}</span>
            </Link>
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
