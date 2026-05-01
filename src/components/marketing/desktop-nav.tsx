"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useTranslation } from "react-i18next";

import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";

export function DesktopNav() {
  const { t } = useTranslation("landing", { keyPrefix: "header" });
  const params = useParams<{ lang: string }>();
  const lang = params?.lang ?? "es";

  return (
    <NavigationMenu className="hidden md:flex" viewport={false}>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuLink asChild className="px-4">
            <Link
              className="rounded-md p-2 hover:bg-accent"
              href={`/${lang}/features`}
            >
              {t("buttons.features")}
            </Link>
          </NavigationMenuLink>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink asChild className="px-4">
            <Link
              className="rounded-md p-2 hover:bg-accent"
              href={`/${lang}/pricing`}
            >
              {t("buttons.pricing")}
            </Link>
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}
