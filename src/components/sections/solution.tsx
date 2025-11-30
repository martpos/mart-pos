"use client";

import Section from "@/components/section";
import { Cpu, Lock, Sparkles, Zap } from "lucide-react";

import Image from "next/image";
import { useTranslation } from "react-i18next";

export default function Component() {
  const { t } = useTranslation(undefined, {
    keyPrefix: "solution",
  });

  const features = [
    {
      title: t("features.0.title"),
      description: t("features.0.description"),
      icon: Zap,
    },
    {
      title: t("features.1.title"),
      description: t("features.1.description"),
      icon: Cpu,
    },
    {
      title: t("features.2.title"),
      description: t("features.2.description"),
      icon: Lock,
    },
    {
      title: t("features.3.title"),
      description: t("features.3.description"),
      icon: Sparkles,
    },
  ];

  return (
    <Section
      title={t("title")}
      subtitle={t("subtitle")}
      description={t("description")}
      className="bg-card"
    >
      <div className="mask-b-from-75% mask-l-from-75% mask-b-to-95% mask-l-to-95% relative -mx-4 pr-3 pt-3 md:-mx-12">
        <div className="perspective-midrange">
          <div className="rotate-x-6 -skew-2">
            <div className="aspect-88/36 relative">
              <Image
                src="/pos/dark/overview.png"
                className="absolute border rounded-md inset-0 z-10 object-cover [object-position:0px_-1px]"
                alt="mart pos overview illustration dark"
                width={2797}
                height={1137}
              />
              <Image
                src="/pos/dark/overview.png"
                className="hidden dark:block border rounded-md object-cover [object-position:0px_-1px]"
                alt="mart pos overview illustration dark"
                width={2797}
                height={1137}
              />
              <Image
                src="/pos/dark/overview.png"
                className="dark:hidden border rounded-md  object-cover [object-position:0px_-1px]"
                alt="mart pos overview illustration light"
                width={2797}
                height={1137}
              />
            </div>
          </div>
        </div>
      </div>
      <div className="relative mx-auto grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-8 lg:grid-cols-4">
        {features.map((feature, index) => {
          return (
            <div key={index} className="space-y-3">
              <div className="flex items-center gap-2">
                <feature.icon className="size-4" />
                <h3 className="text-sm font-medium">{feature.title}</h3>
              </div>
              <p className="text-muted-foreground text-sm">
                {feature.description}
              </p>
            </div>
          );
        })}
      </div>
    </Section>
  );
}
