"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";

export function DesktopNav() {
  const params = useParams<{ lang: string }>();
  const lang = params?.lang ?? "es";

  return (
    <NavigationMenu className="hidden md:flex" viewport={false}>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuLink asChild className="px-4">
            <Link
              className="rounded-md p-2 hover:bg-accent"
              href={`/${lang}/pricing`}
            >
              Precios
            </Link>
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}
