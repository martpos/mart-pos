"use client";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import {
  IconCreditCard,
  IconDiamond,
  IconLayout,
  IconReceipt,
} from "@tabler/icons-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslation } from "react-i18next";

export default function BillingNav({ lang }: { lang: string }) {
  const pathname = usePathname();
  const { t } = useTranslation("billing-overview");

  const tabs = [
    {
      key: "summary",
      href: `/${lang}/billing`,
      label: t("tabs.summary"),
      icon: IconLayout,
    },
    {
      key: "invoices",
      href: `/${lang}/billing/invoices`,
      label: t("tabs.invoices"),
      icon: IconReceipt,
    },
    {
      key: "plans",
      href: `/${lang}/billing/plans`,
      label: t("tabs.plans"),
      icon: IconDiamond,
    },
    {
      key: "payment-method",
      href: `/${lang}/billing/payment-method`,
      label: t("tabs.payment_method"),
      icon: IconCreditCard,
    },
  ];

  const activeKey =
    tabs.find(
      (link) =>
        pathname === link.href ||
        (link.href !== `/${lang}/billing` && pathname.startsWith(link.href))
    )?.key ?? "summary";

  return (
    <Tabs
      key={pathname}
      value={activeKey}
      className="bg-transparent overflow-x-auto scrollbar-none"
    >
      <TabsList className="flex justify-start gap-1 bg-transparent py-1 w-max">
        {tabs.map((link) => (
          <TabsTrigger
            key={link.key}
            value={link.key}
            asChild
            className={cn(
              "w-fit data-[state=active]:shadow-none data-[state=active]:bg-muted data-[state=active]:text-primary text-muted-foreground hover:text-foreground transition-colors"
            )}
          >
            <Link
              href={link.href}
              className="flex items-center gap-2 px-3 py-2 rounded-md"
            >
              <link.icon
                className={cn(
                  "h-4 w-4 transition-transform duration-150",
                  activeKey === link.key && "scale-110 text-primary"
                )}
              />
              <span className="text-sm font-medium">{link.label}</span>
            </Link>
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
