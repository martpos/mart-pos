"use client";

import { Button } from "@/components/ui/button";
import { IconArrowRight, IconMail } from "@tabler/icons-react";
import { motion } from "framer-motion";
import Link from "next/link";

export default function HowItWorksCta() {
  return (
    <section className="bg-secondary/35">
      <div className="container mx-auto max-w-7xl px-4">
        <div className="relative">
          <GuideRail />

          <div className="grid grid-cols-12">
            <div className="col-span-12 lg:col-span-6">
              <div className="px-6 py-12 sm:px-10 lg:px-12 lg:py-14">
                <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:leading-tight">
                  Prueba Mart POS
                  <br />
                  <span className="font-medium tracking-normal text-muted-foreground">
                    Empieza Hoy Y Vende Desde El Primer Día
                  </span>
                </h2>

                <p className="mt-5 max-w-lg text-sm text-muted-foreground sm:text-base">
                  Configura tu tienda, carga tu catálogo y empieza a cobrar en
                  minutos.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Button asChild>
                    <Link href="/signup">
                      Empezar Ahora
                      <IconArrowRight className="size-4!" />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>

            <div className="col-span-12 p-4 sm:p-6 lg:col-span-6 lg:p-8">
              <div className="relative flex h-[280px] items-center justify-center overflow-hidden rounded-2xl bg-secondary/20">
                <FlowGraphic />
              </div>
            </div>
          </div>

          <GuideRail />
        </div>
      </div>
    </section>
  );
}

function GuideRail() {
  return (
    <div className="grid h-6 grid-cols-12 lg:h-8">
      <div className="col-span-1" />
      <div className="col-span-10 grid grid-cols-3">
        <div className="relative">
          <svg className="absolute left-0 top-0 h-full w-px overflow-visible">
            <line
              x1="0.5"
              y1="0"
              x2="0.5"
              y2="100%"
              stroke="hsl(var(--border))"
              strokeDasharray="4 4"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <div className="relative">
          <svg className="absolute left-0 top-0 h-full w-px overflow-visible">
            <line
              x1="0.5"
              y1="0"
              x2="0.5"
              y2="100%"
              stroke="hsl(var(--border))"
              strokeDasharray="4 4"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <div className="relative">
          <svg className="absolute right-0 top-0 h-full w-px overflow-visible">
            <line
              x1="0.5"
              y1="0"
              x2="0.5"
              y2="100%"
              stroke="hsl(var(--border))"
              strokeDasharray="4 4"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
      <div className="col-span-1" />
    </div>
  );
}

function FlowGraphic() {
  return (
    <svg
      viewBox="0 0 560 220"
      className="relative z-10 h-auto w-full max-w-[520px]"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="wave-a" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="hsl(var(--muted-foreground))" stopOpacity="0.18" />
          <stop offset="100%" stopColor="hsl(var(--foreground))" stopOpacity="0.25" />
        </linearGradient>
        <linearGradient id="wave-b" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="hsl(var(--foreground))" stopOpacity="0.22" />
          <stop offset="100%" stopColor="hsl(var(--muted-foreground))" stopOpacity="0.12" />
        </linearGradient>
      </defs>

      <motion.g>
        <motion.path
          d="M20 150 C70 115, 120 95, 170 110 C220 125, 270 175, 320 164 C370 153, 420 95, 470 86 C505 80, 530 88, 548 98"
          stroke="url(#wave-a)"
          strokeWidth="2.2"
          strokeLinecap="round"
          animate={{
            d: [
              "M20 150 C70 115, 120 95, 170 110 C220 125, 270 175, 320 164 C370 153, 420 95, 470 86 C505 80, 530 88, 548 98",
              "M20 147 C70 129, 120 118, 170 108 C220 98, 270 132, 320 146 C370 160, 420 140, 470 108 C505 92, 530 90, 548 96",
              "M20 156 C70 132, 120 110, 170 98 C220 86, 270 118, 320 136 C370 154, 420 162, 470 148 C505 138, 530 126, 548 116",
              "M20 150 C70 115, 120 95, 170 110 C220 125, 270 175, 320 164 C370 153, 420 95, 470 86 C505 80, 530 88, 548 98",
            ],
            opacity: [0.55, 0.85, 0.55],
          }}
          transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.path
          d="M20 150 C70 115, 120 95, 170 110 C220 125, 270 175, 320 164 C370 153, 420 95, 470 86 C505 80, 530 88, 548 98"
          stroke="hsl(var(--foreground))"
          strokeOpacity="0.35"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeDasharray="18 420"
          animate={{ strokeDashoffset: [0, -438] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "linear" }}
        />
        <motion.path
          d="M18 132 C68 95, 122 82, 173 95 C224 108, 275 150, 326 142 C377 134, 426 88, 476 72 C509 62, 530 66, 548 74"
          stroke="url(#wave-b)"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeDasharray="3 6"
          animate={{
            d: [
              "M18 132 C68 95, 122 82, 173 95 C224 108, 275 150, 326 142 C377 134, 426 88, 476 72 C509 62, 530 66, 548 74",
              "M18 139 C68 121, 122 106, 173 100 C224 94, 275 116, 326 128 C377 140, 426 132, 476 112 C509 100, 530 94, 548 92",
              "M18 126 C68 90, 122 78, 173 86 C224 94, 275 126, 326 136 C377 146, 426 112, 476 90 C509 78, 530 72, 548 70",
              "M18 132 C68 95, 122 82, 173 95 C224 108, 275 150, 326 142 C377 134, 426 88, 476 72 C509 62, 530 66, 548 74",
            ],
            opacity: [0.35, 0.7, 0.35],
          }}
          transition={{ duration: 5.3, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.path
          d="M18 132 C68 95, 122 82, 173 95 C224 108, 275 150, 326 142 C377 134, 426 88, 476 72 C509 62, 530 66, 548 74"
          stroke="hsl(var(--muted-foreground))"
          strokeOpacity="0.45"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="12 320"
          animate={{ strokeDashoffset: [0, -332] }}
          transition={{ duration: 2.1, repeat: Infinity, ease: "linear" }}
        />
      </motion.g>

      <path
        d="M20 206 L548 206"
        stroke="hsl(var(--border))"
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      <Dot x={170} y={110} delay={0} />
      <Dot x={320} y={164} delay={0.2} />
      <Dot x={470} y={86} delay={0.4} />
      <Dot x={173} y={95} delay={0.1} />
      <Dot x={326} y={142} delay={0.3} />
      <Dot x={476} y={72} delay={0.5} />
    </svg>
  );
}

function Dot({ x, y, delay }: { x: number; y: number; delay: number }) {
  return (
    <motion.g
      animate={{ scale: [1, 1.16, 1], opacity: [0.75, 1, 0.75] }}
      transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut", delay }}
      style={{ transformOrigin: `${x}px ${y}px` }}
    >
      <circle cx={x} cy={y} r="5.5" fill="hsl(var(--background))" stroke="hsl(var(--foreground))" strokeOpacity="0.25" />
      <circle cx={x} cy={y} r="2.2" fill="hsl(var(--foreground))" fillOpacity="0.55" />
    </motion.g>
  );
}
