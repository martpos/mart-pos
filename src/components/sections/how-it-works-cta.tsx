"use client";

import { Button } from "@/components/ui/button";
import { IconArrowRight } from "@tabler/icons-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useTranslation } from "react-i18next";

export default function HowItWorksCta() {
  const { t } = useTranslation("landing", { keyPrefix: "how-it-works-cta" });
  const params = useParams<{ lang: string }>();
  const lang = params?.lang ?? "es";

  return (
    <section className="bg-secondary/35">
      <div className="container mx-auto max-w-7xl px-4">
        <div className="relative">
          <GuideRail />

          <div className="grid grid-cols-12">
            <div className="col-span-12 lg:col-span-6">
              <div className="px-6 py-12 sm:px-10 lg:px-12 lg:py-14">
                <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:leading-tight">
                  {t("title.line1")}
                  <br />
                  <span className="font-medium tracking-normal text-muted-foreground">
                    {t("title.line2")}
                  </span>
                </h2>

                <p className="mt-5 max-w-lg text-sm text-muted-foreground sm:text-base">
                  {t("description")}
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Button asChild>
                    <Link href={`/${lang}/signup`}>
                      {t("button")}
                      <IconArrowRight className="size-4!" />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>

            <div className="col-span-12 p-4 sm:p-6 lg:col-span-6 lg:p-8">
              <div className="relative flex h-70 items-center justify-center overflow-hidden">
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
      className="relative z-10 h-auto w-full max-w-130 [--wave-primary:hsl(var(--foreground))] [--wave-secondary:hsl(var(--muted-foreground))] dark:[--wave-primary:#fff] dark:[--wave-secondary:#fff]"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="wave-a" x1="0" y1="0" x2="1" y2="0">
          <stop
            offset="0%"
            stopColor="var(--wave-secondary)"
            stopOpacity="0.18"
          />
          <stop
            offset="100%"
            stopColor="var(--wave-primary)"
            stopOpacity="0.25"
          />
        </linearGradient>
        <linearGradient id="wave-b" x1="0" y1="0" x2="1" y2="0">
          <stop
            offset="0%"
            stopColor="var(--wave-primary)"
            stopOpacity="0.22"
          />
          <stop
            offset="100%"
            stopColor="var(--wave-secondary)"
            stopOpacity="0.12"
          />
        </linearGradient>
      </defs>

      <g>
        <path
          d="M20 150 C70 115, 120 95, 170 110 C220 125, 270 175, 320 164 C370 153, 420 95, 470 86 C505 80, 530 88, 548 98"
          stroke="url(#wave-a)"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.72"
        />
        <path
          d="M18 132 C68 95, 122 82, 173 95 C224 108, 275 150, 326 142 C377 134, 426 88, 476 72 C509 62, 530 66, 548 74"
          stroke="url(#wave-b)"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeDasharray="3 6"
          opacity="0.5"
        />
      </g>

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
    <g>
      <circle
        cx={x}
        cy={y}
        r="5.5"
        fill="hsl(var(--background))"
        stroke="hsl(var(--foreground))"
        strokeOpacity="0.25"
      />
      <circle
        cx={x}
        cy={y}
        r="2.2"
        fill="hsl(var(--foreground))"
        fillOpacity="0.55"
      />
    </g>
  );
}
