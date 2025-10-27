"use client";

import Section from "@/components/section";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useTranslation } from "react-i18next";

export default function CtaSection() {
  const { t } = useTranslation(undefined, { keyPrefix: "cta" });

  return (
    <Section
      id="cta"
      title={t("title")}
      subtitle={t("subtitle")}
      description={t("description")}
      className="bg-sidebar"
    >
      <div className="flex py-5 flex-col w-full sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
        <div className="w-full flex gap-4 justify-center items-center">
          <Button size={"lg"} asChild>
            <Link href={"/signup?plan=trial"}>Start Free Trial</Link>
          </Button>
          <Button size={"lg"} variant={"secondary"}>
            <Link href={"/login"}>Login</Link>
          </Button>
        </div>
      </div>
    </Section>
  );
}
