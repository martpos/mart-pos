// app/(pos-app)/billing/layout.tsx
import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface BillingLayoutProps {
  children: ReactNode;
}

const tabs = [
  { href: "/billing", label: "Resumen" },
  { href: "/billing/invoices", label: "Facturas" },
  { href: "/billing/plans", label: "Planes" },
];

export default function BillingLayout({ children }: BillingLayoutProps) {
  return (
    <div className="min-h-screen w-full bg-background p-6 lg:p-12">
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="space-y-3">
          <h1 className="text-3xl font-semibold tracking-tight">Facturación</h1>
          <p className="text-muted-foreground text-base">
            Administra tu suscripción y monitorea el uso de recursos.
          </p>
        </div>
        <nav className="border-b border-border/40">
          <div className="flex gap-1">
            {tabs.map((tab) => (
              <Link
                key={tab.href}
                href={tab.href}
                className={cn(
                  "relative px-4 py-3 text-sm font-medium transition-all duration-200",
                  "hover:text-foreground",
                  "after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5",
                  "after:transition-all after:duration-200",
                  "text-muted-foreground after:bg-transparent hover:after:bg-border"
                )}
              >
                {tab.label}
              </Link>
            ))}
          </div>
        </nav>

        {children}
      </div>
    </div>
  );
}
