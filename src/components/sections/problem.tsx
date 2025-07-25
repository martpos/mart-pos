"use client";

import BlurFade from "@/components/magicui/blur-fade";
import Section from "@/components/section";
import { Card, CardContent } from "@/components/ui/card";
import { Settings, CloudOff, LayoutTemplate } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function Component() {
  const { t } = useTranslation(undefined, {
    keyPrefix: "problem",
  });

  const problems = [
    {
      title: t("problems.0.title"),
      description: t("problems.0.description"),
      icon: Settings,
    },
    {
      title: t("problems.1.title"),
      description: t("problems.1.description"),
      icon: LayoutTemplate,
    },
    {
      title: t("problems.2.title"),
      description: t("problems.2.description"),
      icon: CloudOff,
    },
  ];

  return (
    <Section
      title={t("title")}
      subtitle={t("subtitle")}
      description={t("description")}
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
        {problems.map((problem, index) => (
          <BlurFade key={index} delay={0.2 + index * 0.2} inView>
            <Card className="bg-background border-none shadow-none">
              <CardContent className="p-6 space-y-4">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                  <problem.icon className="w-6 h-6 text-primary/50" />
                </div>
                <h3 className="text-xl font-semibold">{problem.title}</h3>
                <p className="text-muted-foreground">{problem.description}</p>
              </CardContent>
            </Card>
          </BlurFade>
        ))}
      </div>
    </Section>
  );
}
