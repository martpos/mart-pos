"use client";

import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import * as Icons from "@tabler/icons-react";
import { CardTitle, PageTitle, Text } from "@/components/typography";
import Link from "next/link";
import type { ReactNode } from "react";
import type { ComponentType } from "react";
import { useTranslation } from "react-i18next";

type FeatureItem = {
  title: string;
  description?: string;
  icon?: keyof typeof Icons;
};

interface ComingSoonProps {
  title: string;
  description?: string;
  features?: Array<string | FeatureItem>;
  storeUrl?: string;
  children?: ReactNode;
}

export function ComingSoon({
  title,
  description,
  features = [],
  storeUrl = "/store/dashboard",
  children,
}: ComingSoonProps) {
  const { t } = useTranslation("app-common");
  const normalizedFeatures: FeatureItem[] = features.map((feature) =>
    typeof feature === "string" ? { title: feature } : feature,
  );

  return (
    <div className="w-full">
      <header className="border-b border-border/70">
        <div className="mx-auto w-full max-w-6xl px-6 py-10">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
            <div className="flex min-h-[150px] flex-col justify-between">
              <div className="max-w-2xl">
                <PageTitle className="text-2xl leading-9">{title}</PageTitle>
                <Text variant="muted" className="mt-3">
                  {description ||
                    t("comingSoon.defaultDescription", {
                      defaultValue: "This feature will be available soon.",
                    })}
                </Text>
              </div>
              <div className="mt-6">
                <Button
                  variant="secondary"
                  className="w-fit cursor-pointer"
                  asChild
                >
                  <Link href={storeUrl}>
                    <ArrowLeft className="h-4 w-4" />
                    {t("comingSoon.back", { defaultValue: "Back" })}
                  </Link>
                </Button>
              </div>
            </div>

            {normalizedFeatures.length > 0 && (
              <div className="overflow-x-auto">
                <div className="flex min-w-max gap-3 pb-2">
                  {normalizedFeatures.map((feature, index) => {
                    const Icon = feature.icon
                      ? (Icons[feature.icon] as ComponentType<{
                          className?: string;
                        }>)
                      : null;

                    return (
                      <div
                        key={`${feature.title}-${index}`}
                        className="w-80 min-h-[150px] rounded-lg border bg-background p-5"
                      >
                        <div className="flex h-full flex-col">
                          <div className="mb-4">
                            {Icon ? (
                              <Icon className="size-4 text-muted-foreground" />
                            ) : (
                              <span className="block size-1.5 rounded-full bg-muted-foreground/80" />
                            )}
                          </div>
                          <CardTitle>{feature.title}</CardTitle>
                          <Text variant="caption" className="mt-2">
                            {feature.description ||
                              t("comingSoon.defaultFeatureDescription", {
                                defaultValue: "Coming soon in this section.",
                              })}
                          </Text>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-6xl px-6 py-10">
        <div className="relative">
          <div className="opacity-75">{children}</div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-background/85 via-background/45 to-transparent" />
          <div className="pointer-events-none absolute inset-0 bg-background/5" />
        </div>
      </div>
    </div>
  );
}
