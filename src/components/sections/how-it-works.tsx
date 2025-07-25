"use client";
import Features from "@/components/features-vertical";
import Section from "@/components/section";
import { Box, MonitorPlay, ShoppingCart } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function Component() {
  const { t } = useTranslation(undefined, {
    keyPrefix: "how-it-works",
  });

  const data = [
    {
      id: 1,
      title: t("0.title"),
      content: t("0.content"),
      image: "/inventories.png",
      icon: <Box className="w-6 h-6 text-primary" />,
    },
    {
      id: 2,
      title: t("1.title"),
      content: t("1.content"),
      image: "/cash-register.png",
      icon: <MonitorPlay className="w-6 h-6 text-primary" />,
    },
    {
      id: 3,
      title: t("2.title"),
      content: t("2.content"),
      image: "/pos.png",
      icon: <ShoppingCart className="w-6 h-6 text-primary" />,
    },
  ];

  return (
    <Section
      title={t("title")}
      subtitle={t("subtitle")}
      description={t("description")}
    >
      <Features data={data} />
    </Section>
  );
}
