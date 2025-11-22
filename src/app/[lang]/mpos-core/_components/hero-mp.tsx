"use client";

import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";

const ease = [0.16, 1, 0.3, 1];

export function HeroMP({ lang }: { lang: string }) {
  return (
    <section
      id="hero"
      className="relative flex w-full flex-col items-center justify-center 
      px-6 sm:px-10 md:px-20 
      pt-24 sm:pt-28 md:pt-24"
    >
      <div
        className="min-h-[45dvh] w-full max-w-3xl flex flex-col items-center justify-center 
      space-y-6 sm:space-y-8"
      >
        {/* TITLE */}
        <motion.h1
          className="text-center font-bold md:font-black leading-tight text-foreground 
          text-4xl md:text-6xl"
          initial={{ filter: "blur(10px)", opacity: 0, y: 50 }}
          animate={{ filter: "blur(0px)", opacity: 1, y: 0 }}
          transition={{ duration: 1, ease }}
        >
          <motion.span
            className="inline-block bg-clip-text text-transparent 
            bg-gradient-to-b from-neutral-900 to-neutral-500 
            dark:from-neutral-50 dark:to-neutral-400"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease }}
          >
            MPOS-Core
          </motion.span>
        </motion.h1>

        {/* DESCRIPTION */}
        <motion.p
          className="max-w-2xl text-center text-base sm:text-lg leading-7 text-muted-foreground 
          sm:leading-9"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8, ease }}
        >
          La aplicación oficial que permite a Mart POS conectarse con tus
          impresoras USB para imprimir tickets y facturas de forma local.
          Rápido, estable y sin configuraciones complicadas.
        </motion.p>

        {/* CTA BUTTONS */}
        <motion.div
          className="flex w-full flex-col sm:flex-row justify-center items-center 
          gap-4 sm:gap-6 pt-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.8, ease }}
        >
          <Button size="lg" className="w-full sm:w-auto" asChild>
            <Link href="/downloads/mpos-core-win.exe">
              Descargar para Windows
            </Link>
          </Button>

          <Button
            size="lg"
            variant="secondary"
            className="w-full sm:w-auto"
            asChild
          >
            <Link href="https://github.com/mart-pos/mpos-core/releases/tag/mpos-core#:~:text=MPOS.Core%2D1.1.1%2Darm64.dmg">
              Descargar para macOS
            </Link>
          </Button>
        </motion.div>
      </div>

      {/* HERO IMAGE */}
      <motion.div
        className="relative max-w-3xl flex w-full justify-center px-2 sm:px-6 md:px-12"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.0, duration: 1.0, ease }}
      >
        <Image
          alt="MPOS-Core dashboard preview"
          className="mt-12 sm:mt-16 rounded-xl"
          width={1300}
          height={700}
          src={`/mpos-core-preview-${lang}.png`}
          priority
        />
      </motion.div>

      {/* GRADIENT FADE */}
      <div
        className="pointer-events-none absolute inset-x-0 -bottom-12 
      h-1/5 bg-gradient-to-t from-background via-background to-transparent"
      ></div>
    </section>
  );
}
