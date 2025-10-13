// app/(pos-app)/billing/layout.tsx
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function BillingLayout({
  children,
}: {
  children: React.ReactNode;

}) {
  const tabs = [
    { href: "/billing/", label: "Resumen" },
    { href: "/billing/invoices", label: "Facturas" },
    { href: "/billing/plans", label: "Planes" },
  ];

  return (
    <main className="min-h-screen w-full bg-gradient-to-b from-gray-50 to-gray-100">
      <div className="max-w-5xl mx-auto py-10 px-6">
        <h1 className="text-3xl font-bold mb-6">💳 Facturación y Planes</h1>

        <nav className="flex space-x-4 border-b mb-8">
          {tabs.map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "pb-2 text-sm font-medium border-b-2 transition-colors",
                "hover:text-primary",
                tab.href === "/billing"
                  ? "border-primary text-primary"
                  : "border-transparent text-gray-500"
              )}
            >
              {tab.label}
            </Link>
          ))}
        </nav>

        <section>{children}</section>
      </div>
    </main>
  );
}
