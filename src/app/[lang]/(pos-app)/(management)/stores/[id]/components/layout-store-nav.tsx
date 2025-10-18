"use client";

import i18nConfig from "@/i18n-config";
import {
  IconBox,
  IconBrandStocktwits,
  IconCashRegister,
  IconInvoice,
  IconLayout,
  IconUsers,
  IconUserSquare,
} from "@tabler/icons-react";
import { useCurrentLocale } from "next-i18n-router/client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function StoreNav({
  storeId,
  singleStore,
}: {
  storeId: string;
  singleStore: {
    id: string;
    name: string;
    logo_url?: string | null;
    created_at: string;
    currency_code?: string | null;
    default_tax?: number | null;
    address?: string | null;
    phone?: string | null;
    legal_name?: string | null;
    current_user_role: "owner" | "admin" | "cashier";
    tax_id?: string | null;
  };
}) {
  const pathname = usePathname();
  const lang = useCurrentLocale(i18nConfig);
  const userRole = singleStore.current_user_role;

  const links = [
    {
      href: `/${lang}/stores/${storeId}`,
      label: "Dashboard",
      icon: <IconLayout className="h-4 w-4" />,
      exact: true,
      visibleFor: ["owner", "admin", "cashier"],
    },
    {
      href: `/${lang}/stores/${storeId}/products`,
      label: "Productos",
      icon: <IconBox className="h-4 w-4" />,
      visibleFor: ["owner", "admin"],
    },
    {
      href: `/${lang}/stores/${storeId}/employees`,
      label: "Empleados",
      icon: <IconUsers className="h-4 w-4" />,
      visibleFor: ["owner", "admin", "cashier"],
    },
    {
      href: `/${lang}/stores/${storeId}/cash-registers`,
      label: "Cajas",
      icon: <IconCashRegister className="h-4 w-4" />,
      visibleFor: ["owner", "admin", "cashier"],
    },
    {
      href: `/${lang}/stores/${storeId}/sales-history`,
      label: "Historial de ventas",
      icon: <IconInvoice className="h-4 w-4" />,
      visibleFor: ["owner", "admin", "cashier"],
    },
    {
      href: `/${lang}/stores/${storeId}/stock`,
      label: "Stock movimientos",
      icon: <IconBrandStocktwits className="h-4 w-4" />,
      visibleFor: ["owner", "admin", "cashier"],
    },
    {
      href: `/${lang}/stores/${storeId}/my-profile-employee`,
      label: "Mi perfil de empleado",
      icon: <IconUserSquare className="h-4 w-4" />,
      visibleFor: ["owner", "admin", "cashier"],
    },
  ];

  const filteredLinks = links.filter((link) =>
    link.visibleFor.includes(userRole)
  );

  return (
    <div className="">
      <nav className="flex gap-4 overflow-x-auto scrollbar-none py-2">
        {filteredLinks.map((link) => {
          const isActive = link.exact
            ? pathname === link.href
            : pathname.startsWith(link.href);

          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive ? "page" : undefined}
              className={`group flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive
                  ? "text-primary bg-muted"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              }`}
            >
              {link.icon}
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
