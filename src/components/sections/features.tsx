"use client";

import Features from "@/components/features-horizontal";
import Section from "@/components/section";
import {
  IconStackFront,
  IconRefresh,
  IconDeviceDesktop,
  IconCloud,
} from "@tabler/icons-react";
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
      image: "/product.png",
      className: "scale-[1.5] origin-center",
      icon: IconStackFront,
    },
    {
      id: 2,
      title: t("1.title"),
      content: t("1.content"),
      image: "/employees.png",
      className: "scale-[1.3] origin-center",
      icon: IconRefresh,
    },
    {
      id: 3,
      title: t("2.title"),
      content: t("2.content"),
      image: "/cash-sessions-open.png",
      icon: IconDeviceDesktop,
    },
    {
      id: 4,
      title: t("3.title"),
      content: t("3.content"),
      image: "/pos.png",
      icon: IconCloud,
    },
  ];

  return (
    <Section title={t("title")} subtitle={t("subtitle")}>
      <Features collapseDelay={5000} linePosition="bottom" data={data} />
    </Section>
  );
}
