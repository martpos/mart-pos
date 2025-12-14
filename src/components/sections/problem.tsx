"use client";

import BlurFade from "@/components/magicui/blur-fade";
import Section from "@/components/section";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  IconCloudOff,
  IconLayoutBoard,
  IconSettings,
} from "@tabler/icons-react";
import { ReactNode } from "react";
import { useTranslation } from "react-i18next";

export default function Component() {
  const { t } = useTranslation(undefined, {
    keyPrefix: "problem",
  });

  const problems = [
    {
      title: t("problems.0.title"),
      description: t("problems.0.description"),
      icon: IconSettings,
    },
    {
      title: t("problems.1.title"),
      description: t("problems.1.description"),
      icon: IconLayoutBoard,
    },
    {
      title: t("problems.2.title"),
      description: t("problems.2.description"),
      icon: IconCloudOff,
    },
  ];

  return (
    <Section
      title={t("title")}
      subtitle={t("subtitle")}
      description={t("description")}
    >
      <Card className="mx-auto mt-8 grid w-full max-w-6xl divide-y overflow-hidden shadow-zinc-950/5 transition-all md:mt-16 md:grid-cols-3 md:divide-x md:divide-y-0 text-center">
        {problems.map((problem, index) => (
          <BlurFade key={index} delay={0.2 + index * 0.2} inView>
            <div className="group p-5 shadow-zinc-950/5">
              <CardHeader>
                <CardDecorator>
                  <problem.icon className="size-6 stroke-[1.2px] text-muted-foreground" />
                </CardDecorator>
                <h3 className="text-sm font-medium">{problem.title}</h3>
              </CardHeader>

              <CardContent>
                <p className="text-muted-foreground text-sm">
                  {problem.description}
                </p>
              </CardContent>
            </div>
          </BlurFade>
        ))}
      </Card>
    </Section>
  );
}

const CardDecorator = ({ children }: { children: ReactNode }) => (
  <div className="transition-all mask-radial-from-40% mask-radial-to-60% relative mx-auto size-36 duration-200 [--color-border:color-mix(in_oklab,var(--color-zinc-950)10%,transparent)] group-hover:[--color-border:color-mix(in_oklab,var(--color-zinc-950)20%,transparent)] dark:[--color-border:color-mix(in_oklab,var(--color-white)15%,transparent)] dark:group-hover:[--color-border:color-mix(in_oklab,var(--color-white)20%,transparent)]">
    <div
      aria-hidden
      className="absolute inset-0 transition-all bg-[linear-gradient(to_right,var(--color-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] bg-[size:24px_24px] dark:opacity-50"
    />

    <div className="bg-background transition-all absolute inset-0 m-auto flex size-12 items-center justify-center border-l border-t">
      {children}
    </div>
  </div>
);
