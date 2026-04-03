"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { DesktopNav } from "@/components/marketing/desktop-nav";
import { Logo } from "@/components/common/logo";
import { MobileNav } from "@/components/marketing/mobile-nav";
import { Button } from "@/components/ui/button";
import { useScroll } from "@shared/hooks";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

export function Header() {
  const { t } = useTranslation("landing", { keyPrefix: "header" });
  const scrolled = useScroll(10);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const params = useParams<{ lang: string }>();
  const lang = params?.lang ?? "es";

  useEffect(() => {
    const supabase = createClient();

    const syncUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setIsAuthenticated(Boolean(user));
    };

    void syncUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_, session) => {
      setIsAuthenticated(Boolean(session?.user));
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return (
    <header
      className={cn("sticky top-0 z-50! w-full border-b border-transparent", {
        "border-border bg-background/95 backdrop-blur-sm supports-backdrop-filter:bg-background/50":
          scrolled,
      })}
    >
      <nav className="mx-auto flex h-14 w-full max-w-305 items-center justify-between px-4">
        <div className="flex items-center gap-5">
          <Link
            className="rounded-lg px-3 py-2.5 hover:bg-muted dark:hover:bg-muted/50"
            href={`/${lang}`}
          >
            <Logo className="h-4" />
          </Link>
          <DesktopNav />
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <Button asChild variant="outline">
            <Link
              href={
                isAuthenticated ? `/${lang}/store/dashboard` : `/${lang}/login`
              }
            >
              {isAuthenticated ? t("buttons.enter") : t("buttons.login")}
            </Link>
          </Button>
          <Button asChild>
            <Link href={`/${lang}/signup`}>{t("buttons.startFree")}</Link>
          </Button>
        </div>

        <MobileNav isAuthenticated={isAuthenticated} />
      </nav>
    </header>
  );
}

export default Header;
