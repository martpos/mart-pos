"use client";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import {
  CreditCard,
  LayoutDashboard as IconLayout,
  Receipt,
  Gem,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function BillingNav({ lang }: { lang: string }) {
  const pathname = usePathname();

  const tabs = [
    {
      key: "summary",
      href: `/${lang}/billing`,
      label: "Plan Usage",
      icon: IconLayout,
    },
    {
      key: "invoices",
      href: `/${lang}/billing/invoices`,
      label: "Facturas",
      icon: Receipt,
    },
    {
      key: "plans",
      href: `/${lang}/billing/plans`,
      label: "Planes",
      icon: Gem, // 💎 reemplazo visual más claro
    },
    {
      key: "payment-method",
      href: `/${lang}/billing/payment-method`,
      label: "Payment Method",
      icon: CreditCard,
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
      className="w-full bg-transparent overflow-x-auto scrollbar-none"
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
