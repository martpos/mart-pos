"use client";

import React from "react";
import Link from "next/link";
import { MenuIcon, XIcon } from "lucide-react";
import { useParams } from "next/navigation";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Portal, PortalBackdrop } from "@/components/ui/portal";
import { cn } from "@/lib/utils";

export function MobileNav({
  isAuthenticated = false,
}: {
  isAuthenticated?: boolean;
}) {
  const { t } = useTranslation("landing", { keyPrefix: "header" });
  const [open, setOpen] = React.useState(false);
  const params = useParams<{ lang: string }>();
  const lang = params?.lang ?? "es";

  React.useEffect(() => {
    if (!open) return;

    const close = () => setOpen(false);
    window.addEventListener("resize", close);
    return () => window.removeEventListener("resize", close);
  }, [open]);

  return (
    <div className="relative md:hidden">
      <Button
        aria-controls="mobile-menu"
        aria-expanded={open}
        aria-label={t("mobile.toggleMenu")}
        className="md:hidden"
        onClick={() => setOpen((prev) => !prev)}
        size="icon"
        variant="outline"
      >
        <div
          className={cn(
            "transition-all",
            open ? "scale-100 opacity-100" : "scale-0 opacity-0",
          )}
        >
          <XIcon />
        </div>
        <div
          className={cn(
            "absolute transition-all",
            open ? "scale-0 opacity-0" : "scale-100 opacity-100",
          )}
        >
          <MenuIcon />
        </div>
      </Button>

      {open ? (
        <Portal className="top-14">
          <PortalBackdrop
            data-state={open ? "open" : "closed"}
            onClick={() => setOpen(false)}
          />
          <div
            id="mobile-menu"
            className={cn(
              "size-full overflow-y-auto p-4",
              "data-[slot=open]:zoom-in-97 ease-out data-[slot=open]:animate-in",
            )}
            data-slot={open ? "open" : "closed"}
          >
            <div className="mx-auto w-full max-w-md overflow-hidden rounded-2xl border bg-background p-4">
              <div className="flex w-full flex-col gap-y-2">
                <Link
                  href={`/${lang}/features`}
                  className="rounded-lg p-2 text-sm active:bg-muted dark:active:bg-muted/50"
                  onClick={() => setOpen(false)}
                >
                  {t("buttons.features")}
                </Link>
                <Link
                  href={`/${lang}/pricing`}
                  className="rounded-lg p-2 text-sm active:bg-muted dark:active:bg-muted/50"
                  onClick={() => setOpen(false)}
                >
                  {t("buttons.pricing")}
                </Link>
              </div>

              <div className="mt-5 flex flex-col gap-2">
                <Button asChild className="w-full" variant="outline">
                  <Link
                    href={
                      isAuthenticated
                        ? `/${lang}/store/dashboard`
                        : `/${lang}/login`
                    }
                    onClick={() => setOpen(false)}
                  >
                    {isAuthenticated ? t("buttons.enter") : t("buttons.login")}
                  </Link>
                </Button>
                <Button asChild className="w-full">
                  <Link href={`/${lang}/signup`} onClick={() => setOpen(false)}>
                    {t("buttons.startFree")}
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </Portal>
      ) : null}
    </div>
  );
}
