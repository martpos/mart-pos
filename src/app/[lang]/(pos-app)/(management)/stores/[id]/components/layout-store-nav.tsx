"use client";

import i18nConfig from "@/i18n-config";
import {
  IconBox,
  IconCashRegister,
  IconLayout,
  IconUsers,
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

  // ✅ Definimos las secciones visibles según rol
  const links = [
    {
      href: `/${lang}/stores/${storeId}`,
      label: "Overview",
      icon: <IconLayout className="h-4 w-4 mr-1" />,
      exact: true,
      visibleFor: ["owner", "admin", "cashier"],
    },
    // {
    //   href: `/${lang}/stores/${storeId}/categories`,
    //   label: "Categorías",
    //   icon: <IconTags className="h-4 w-4 mr-1" />,
    //   visibleFor: ["owner", "admin"],
    // },
    {
      href: `/${lang}/stores/${storeId}/products`,
      label: "Productos",
      icon: <IconBox className="h-4 w-4 mr-1" />,
      visibleFor: ["owner", "admin"], // 👈 Solo owner/admin
    },
    {
      href: `/${lang}/stores/${storeId}/employees`,
      label: "Empleados",
      icon: <IconUsers className="h-4 w-4 mr-1" />,
      visibleFor: ["owner", "admin", "cashier"],
    },
    {
      href: `/${lang}/stores/${storeId}/cash-registers`,
      label: "Cajas",
      icon: <IconCashRegister className="h-4 w-4 mr-1" />,
      visibleFor: ["owner", "admin", "cashier"],
    },
  ];

  // ✅ Filtramos los enlaces según el rol actual
  const filteredLinks = links.filter((link) =>
    link.visibleFor.includes(userRole)
  );

  return (
    <div className="px-4">
      <nav className="flex gap-6">
        {filteredLinks.map((link) => {
          const isActive = link.exact
            ? pathname === link.href
            : pathname.startsWith(link.href);

          return (
            <div
              key={link.href}
              className="relative flex flex-col items-center"
            >
              <Link
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-1 px-1 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {link.icon}
                {link.label}
              </Link>
              {isActive && (
                <span className="absolute -bottom-[2px] left-0 right-0 h-[2px] bg-primary rounded transition-all duration-300" />
              )}
            </div>
          );
        })}
      </nav>
    </div>
  );
}
