"use client";

import { useActiveStoreEnvironment } from "@/hooks/pos/use-store-environment";
import { useStore } from "@/hooks/pos/use-stores";
import { siteConfig } from "@/lib/site-config/site-config-en";
import { ArrowRightIcon, FlaskConicalIcon } from "lucide-react";
import { useParams } from "next/navigation";
import { useTranslation } from "react-i18next";

export function SandboxModeBanner({ showLink = true }: { showLink?: boolean }) {
  const { t } = useTranslation("app-sandbox-banner");
  const params = useParams<{ lang: string }>();
  const activeStoreId = useStore((state) => state.activeStore?.id);
  const { environment, hasHydrated } = useActiveStoreEnvironment(activeStoreId);
  const lang = typeof params?.lang === "string" ? params.lang : "es";
  const articleLang = ["es", "es-CO", "en"].includes(lang) ? lang : "en";
  const articleUrl = `${siteConfig.url}/${articleLang}/blog/martpos-sandbox-mode`;

  if (!hasHydrated || environment !== "sandbox") {
    return null;
  }

  return (
    <div className="w-full flex items-center h-14 bg-muted text-foreground dark px-4 py-3 ">
      <div className="flex w-full justify-between gap-2">
        <div className="flex grow gap-3">
          <FlaskConicalIcon
            aria-hidden="true"
            className="mt-0.5 shrink-0 opacity-70"
            size={16}
          />
          <div className="flex grow w-full flex-col justify-between gap-2 md:flex-row">
            <p className="text-sm md:hidden">{t("mobileDescription")}</p>
            <p className="hidden text-sm md:block">{t("description")}</p>
          </div>
          {showLink && (
            <a
              className="group hidden whitespace-nowrap font-medium items-center text-sm md:inline-flex"
              href={articleUrl}
              target="_blank"
              rel="noreferrer noopener"
            >
              {t("link")}
              <ArrowRightIcon
                aria-hidden="true"
                className="-mt-0.5 ms-1 inline-flex opacity-60 transition-transform group-hover:translate-x-0.5"
                size={16}
              />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
