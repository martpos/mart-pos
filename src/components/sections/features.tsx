"use client";

import Features from "@/components/features-horizontal";
import Section from "@/components/section";
import { Layers3, RefreshCw, MonitorSmartphone, Cloud } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function Component() {
  const { t } = useTranslation(undefined, {
    keyPrefix: "features",
  });

  const data = [
    {
      id: 1,
      title: t("0.title"),
      content: t("0.content"),
      image: "/inventories.png",
      icon: <Layers3 className="h-6 w-6 text-primary" />,
    },
    {
      id: 2,
      title: t("1.title"),
      content: t("1.content"),
      image: "/dashboard.png",
      icon: <RefreshCw className="h-6 w-6 text-primary" />,
    },
    {
      id: 3,
      title: t("2.title"),
      content: t("2.content"),
      image: "/cash-register.png",
      icon: <MonitorSmartphone className="h-6 w-6 text-primary" />,
    },
    {
      id: 4,
      title: t("3.title"),
      content: t("3.content"),
      image: "/dashboard.png",
      icon: <Cloud className="h-6 w-6 text-primary" />,
    },
  ];

  return (
    <Section title={t("title")} subtitle={t("subtitle")}>
      <Features collapseDelay={5000} linePosition="bottom" data={data} />
    </Section>
  );
}
