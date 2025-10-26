/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { cn } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { ArrowRightIcon, Loader } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { AnimatedShinyText } from "../magicui/animated-shiny-text";
import { LineShadowText } from "../magicui/line-shadow-text";
import { Input } from "../ui/input";

const ease = [0.16, 1, 0.3, 1];

function HeroPill() {
  const { t } = useTranslation("landing", { keyPrefix: "hero" });

  return (
    <div className="z-10 flex items-center justify-center">
      <div
        className={cn(
          "group rounded-full border border-black/5 bg-neutral-100 text-sm text-white transition-all ease-in hover:cursor-pointer hover:bg-neutral-200 dark:border-white/5 dark:bg-neutral-900 dark:hover:bg-neutral-800"
        )}
      >
        <AnimatedShinyText className="inline-flex items-center justify-center py-1 px-4 transition ease-out hover:text-neutral-600 hover:duration-300 hover:dark:text-neutral-400">
          <Link href="/blog/introducing-mart-pos">{t("pill.text")}</Link>
          <ArrowRightIcon className="ml-1 size-3 transition-transform duration-300 ease-in-out group-hover:translate-x-0.5" />
        </AnimatedShinyText>
      </div>
    </div>
  );
}

function HeroTitles() {
  const { t } = useTranslation("landing", { keyPrefix: "hero" });

  return (
    <div className="flex w-full max-w-3xl justify-center items-center flex-col space-y-4 overflow-hidden">
      <motion.h1
        className="text-4xl text-center font-semibold md:font-black leading-tight text-foreground  sm:text-5xl md:text-6xl"
        initial={{ filter: "blur(10px)", opacity: 0, y: 50 }}
        animate={{ filter: "blur(0px)", opacity: 1, y: 0 }}
        transition={{ duration: 1, ease, staggerChildren: 0.2 }}
      >
        {[t("titles.line1"), t("titles.line2")].map((text, index) => {
          const parts = text.includes("minutos")
            ? text.split("minutos")
            : [text];

          return (
            <motion.span
              key={index}
              className="inline-block text-balance font-semibold md:font-bold bg-clip-text text-transparent 
  bg-gradient-to-b from-neutral-950 to-neutral-600 
  dark:from-neutral-50 dark:to-neutral-400 dark:bg-opacity-50"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.8,
                delay: index * 0.2,
                ease,
              }}
            >
              {parts.length > 1 ? (
                <>
                  {parts[0]}
                  <LineShadowText>complicaciones</LineShadowText>
                  {parts[1]}
                </>
              ) : (
                text
              )}
            </motion.span>
          );
        })}
      </motion.h1>
      <motion.p
        className="max-w-2xl text-center text-lg leading-7 text-muted-foreground sm:text-xl sm:leading-9 text-balance"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.8, ease }}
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
        transition={{ delay: 0.8, duration: 0.8, ease }}
      >
        <div className="flex flex-col justify-center items-center w-full sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 pt-4">
          <div className="w-full flex gap-4 justify-center items-center">
            <Button size={"lg"} asChild>
              <Link href={"/signup?trial=true"}>Start Free Trial</Link>
            </Button>
            <Button size={"lg"} variant={"secondary"}>
              <Link href={"/login"}>Login</Link>
            </Button>
          </div>
        </div>
      </motion.div>
      <motion.p
        className="mt-5 max-w-md text-sm text-muted-foreground"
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
  const { t } = useTranslation("landing", { keyPrefix: "hero" });

  return (
    <motion.div
      className="relative mx-auto flex w-full px-10 items-center justify-center"
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.2, duration: 1, ease }}
    >
      <Image
        alt={t("image_alt")}
        className="mt-16 border rounded-lg"
        width={1203}
        height={753}
        src={`/pos.png`}
        priority
      />
    </motion.div>
  );
}

export default function Hero2() {
  return (
    <section id="hero">
      <div className="relative flex w-full justify-center items-center flex-col px-4 md:px-22 pt-20 sm:pt-24 md:pt-20">
        <div className="h-[45dvh]">
          <HeroTitles />
          <HeroCTA />
        </div>
        <HeroImage />
        <div className="pointer-events-none absolute inset-x-0 -bottom-12 h-1/5 bg-gradient-to-t from-background via-background to-transparent lg:h-1/5"></div>
      </div>
    </section>
  );
}
