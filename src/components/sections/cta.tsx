"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Barcode,
  Boxes,
  CreditCard,
  FileSpreadsheet,
  Receipt,
  ShieldCheck,
  Store,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";

const floatingFeatures = [
  {
    icon: Store,
    className: "left-[8%] top-14 -rotate-12 lg:left-[14%]",
    duration: 4.8,
    driftX: 4,
    driftY: 8,
    driftRotate: 1.5,
    delay: 0.05,
  },
  {
    icon: Barcode,
    className: "right-[10%] top-16 rotate-6 lg:right-[15%]",
    duration: 5.6,
    driftX: -5,
    driftY: 7,
    driftRotate: -1.25,
    delay: 0.12,
  },
  {
    icon: Boxes,
    className: "left-[12%] top-[42%] -translate-y-1/2 rotate-3 lg:left-[18%]",
    duration: 4.2,
    driftX: 6,
    driftY: 6,
    driftRotate: 1.2,
    delay: 0.18,
  },
  {
    icon: CreditCard,
    className:
      "right-[12%] top-[44%] -translate-y-1/2 -rotate-6 lg:right-[18%]",
    duration: 5.1,
    driftX: -6,
    driftY: 9,
    driftRotate: -1.6,
    delay: 0.24,
  },
  {
    icon: Receipt,
    className: "bottom-14 left-[14%] -rotate-6 lg:left-[24%]",
    duration: 4.6,
    driftX: 5,
    driftY: -7,
    driftRotate: 1.5,
    delay: 0.3,
  },
  {
    icon: ShieldCheck,
    className: "bottom-14 right-[12%] rotate-12 lg:right-[20%]",
    duration: 5.8,
    driftX: -5,
    driftY: -8,
    driftRotate: -1.5,
    delay: 0.36,
  },
  {
    icon: Users,
    className: "left-[22%] top-6 rotate-12 lg:left-[28%]",
    duration: 4.9,
    driftX: 4,
    driftY: 7,
    driftRotate: 1.2,
    delay: 0.42,
  },
  {
    icon: FileSpreadsheet,
    className: "right-[22%] top-6 -rotate-12 lg:right-[28%]",
    duration: 5.3,
    driftX: -4,
    driftY: 7,
    driftRotate: -1.2,
    delay: 0.48,
  },
];

function FloatingFeature({
  icon: Icon,
  className,
  duration,
  driftX,
  driftY,
  driftRotate,
  delay,
}: {
  icon: typeof Store;
  className: string;
  duration: number;
  driftX: number;
  driftY: number;
  driftRotate: number;
  delay: number;
}) {
  return (
    <motion.div
      className={cn(
        "absolute cursor-grab rounded-2xl border bg-card p-3 text-primary outline outline-1 outline-border/60 outline-offset-1 active:cursor-grabbing md:p-4",
        className,
      )}
      initial={{ opacity: 0, scale: 0.72 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: false, amount: 0.6 }}
      animate={{
        x: [0, driftX, 0, -driftX * 0.75, 0],
        y: [0, -driftY, 0, driftY * 0.65, 0],
        rotate: [0, driftRotate, 0, -driftRotate, 0],
      }}
      drag
      dragConstraints={{ top: -24, right: 24, bottom: 24, left: -24 }}
      dragElastic={0.18}
      dragMomentum={false}
      whileDrag={{ scale: 1.06, zIndex: 20 }}
      transition={{
        opacity: { duration: 0.22, delay },
        scale: {
          type: "spring",
          stiffness: 340,
          damping: 18,
          delay,
        },
        x: {
          duration,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
          delay: delay + 0.12,
        },
        rotate: {
          duration,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
          delay: delay + 0.12,
        },
      }}
    >
      <div className="*:size-6 *:text-muted-foreground *:lg:size-8">
        <Icon />
      </div>
    </motion.div>
  );
}

export default function CtaSection() {
  const { t } = useTranslation("landing", { keyPrefix: "cta" });

  return (
    <section
      id="cta"
      className="relative flex md:h-[500px] w-full items-center justify-center py-24 md:py-36 "
    >
      <div className="absolute inset-0 hidden select-none md:block">
        {floatingFeatures.map((feature, index) => (
          <FloatingFeature key={index} {...feature} />
        ))}
      </div>

      <div className="relative z-10 mx-auto max-w-4xl px-4 text-center">
        <motion.h2
          className="mb-4 text-balance font-semibold text-3xl leading-[1.1] tracking-tight md:text-4xl"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.45 }}
        >
          {t("title")}
          <br />
          {t("subtitle")}
        </motion.h2>

        <motion.p
          className="mx-auto mb-6 max-w-2xl text-lg text-muted-foreground md:text-xl"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.45, delay: 0.08 }}
        >
          {t("description")}
        </motion.p>

        <motion.div
          className="flex items-center justify-center gap-4"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.45, delay: 0.16 }}
        >
          <Button asChild>
            <Link href="/signup?plan=trial">{t("buttons.startTrial")}</Link>
          </Button>
        </motion.div>
      </div>
    </section>
  );
}
