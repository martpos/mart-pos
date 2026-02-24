"use client";

import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useTranslation } from "react-i18next";

function HeroTitles() {
  const { t } = useTranslation("landing", { keyPrefix: "hero" });

  return (
    <div className="flex w-full max-w-204.5 justify-center items-center flex-col space-y-4 overflow-hidden">
      <motion.h1
        className="text-4xl text-center font-semibold md:font-black leading-tight text-foreground  sm:text-5xl md:text-6xl"
        initial={{ filter: "blur(10px)", opacity: 0, y: 50 }}
        animate={{ filter: "blur(0px)", opacity: 1, y: 0 }}
        transition={{ duration: 1, staggerChildren: 0.2 }}
      >
        {[t("titles.line1"), t("titles.line2")].map((text, index) => {
          return (
            <motion.span
              key={index}
              className="inline-block text-balance font-semibold md:font-bold bg-clip-text text-transparent bg-linear-to-b from-neutral-950 to-neutral-600 dark:from-neutral-50 dark:to-neutral-400 dark:bg-opacity-50"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.8,
                delay: index * 0.2,
              }}
            >
              {text}
            </motion.span>
          );
        })}
      </motion.h1>
      <motion.p
        className="max-w-2xl text-center text-lg leading-7 text-muted-foreground sm:text-xl sm:leading-9 text-balance"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.8 }}
      >
        {t("description")}
      </motion.p>
    </div>
  );
}

function HeroCTA() {
  const toastT = useTranslation("landing", { keyPrefix: "hero" }).t;

  return (
    <div className="flex w-full justify-center items-center flex-col ">
      <motion.div
        className="mt-6 flex w-full sm:flex-row sm:space-x-4 sm:space-y-0"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.8 }}
      >
        <div className="flex flex-col justify-center items-center w-full sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 pt-4">
          <div className="w-full flex gap-4 justify-center items-center">
            <Button size={"lg"} asChild>
              <Link href="/signup?plan=trial">
                {toastT("buttons.startTrial")}
              </Link>
            </Button>
            <Button size={"lg"} variant={"secondary"}>
              <Link href="/login">{toastT("buttons.login")}</Link>
            </Button>
          </div>
        </div>
      </motion.div>
      <motion.p
        className="mt-5 max-w-md text-center text-sm text-muted-foreground"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.0, duration: 0.8 }}
      >
        {toastT("footer_note")}
      </motion.p>
    </div>
  );
}

function HeroImage() {
  return (
    <motion.div
      className="relative mx-auto flex w-full px-10 items-center justify-center"
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.2, duration: 1 }}
    >
      <Image
        src="/pos/dark/pos.png"
        className="hidden mt-16 dark:block border rounded-lg object-cover object-[0px_-1px]"
        alt="mart pos illustration dark"
        width={1203}
        height={753}
      />
      <Image
        src="/pos/light/pos.png"
        className="dark:hidden mt-16 border rounded-lg object-cover object-[0px_-1px]"
        alt="mart pos illustration light"
        width={1203}
        height={753}
      />
    </motion.div>
  );
}

export default function Hero2() {
  return (
    <section id="hero">
      <div className="relative flex w-full justify-center items-center flex-col px-4 md:px-22 pt-20 sm:pt-24 md:pt-20">
        <div className="min-h-[45dvh]">
          <HeroTitles />
          <HeroCTA />
        </div>
        <HeroImage />
        <div className="pointer-events-none absolute inset-x-0 -bottom-12 h-1/5 bg-linear-to-t from-background via-background to-transparent lg:h-1/5"></div>
      </div>
    </section>
  );
}
