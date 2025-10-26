"use client";

import { Box, MonitorPlay, ShoppingCart } from "lucide-react";
import Section from "@/components/section";
import Image from "next/image";
import { useTranslation } from "react-i18next";
import BlurFade from "../magicui/blur-fade";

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
      icon: Box,
    },
    {
      id: 2,
      title: t("1.title"),
      content: t("1.content"),
      image: "/cash-register.png",
      icon: MonitorPlay,
    },
    {
      id: 3,
      title: t("2.title"),
      content: t("2.content"),
      image: "/pos.png",
      icon: ShoppingCart,
    },
  ];

  return (
    <Section
      title={t("title")}
      subtitle={t("subtitle")}
      description={t("description")}
    >
      <div className="mx-auto flex max-w-5xl mt-14 flex-col gap-10 lg:px-16">
        {data.map((item, index) => (
          <BlurFade key={index} delay={0.2 + index * 0.2} inView>
            <div
              key={item.id}
              className="flex flex-col items-start justify-between min-[960px]:flex-row min-[960px]:gap-10 relative"
            >
              {/* Contenido texto */}
              <div className="flex gap-4 min-[960px]:max-w-md relative z-10">
                <div className="flex flex-col justify-start gap-3 px-0 min-[960px]:gap-4 min-[960px]:px-4 min-[960px]:py-4">
                  <div className="flex items-center gap-2 text-primary">
                    <item.icon className="w-4 h-4" />
                    <h3 className="text-lg font-medium">{item.title}</h3>
                  </div>
                  <p className="text-muted-foreground text-sm">
                    {item.content}
                  </p>
                </div>
              </div>

              {/* Imagen */}
              <Image
                src={item.image}
                alt={item.title}
                width={400}
                height={240}
                className="z-10 aspect-auto w-full rounded-xl border object-cover min-[960px]:max-h-56 min-[960px]:w-auto shadow-none"
              />
            </div>
          </BlurFade>
        ))}
      </div>
    </Section>
  );
}
