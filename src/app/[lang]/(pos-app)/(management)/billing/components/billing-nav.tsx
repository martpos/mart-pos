"use client";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import {
  CreditCard,
  LayoutDashboard as IconLayout,
  Receipt,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function BillingNav({ lang }: { lang: string }) {
  const pathname = usePathname();

  const tabs = [
    {
      key: "summary",
      href: `/${lang}/billing`,
      label: "Resumen",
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
    <Tabs key={pathname} value={activeKey} className="w-full bg-transparent">
      <TabsList className="flex justify-start gap-1 bg-transparent px-1 py-1 w-max">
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
              <link.icon className="h-4 w-4" />
              <span>{link.label}</span>
            </Link>
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
