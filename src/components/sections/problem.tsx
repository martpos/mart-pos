"use client";

import BlurFade from "@/components/magicui/blur-fade";
import Section from "@/components/section";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ReactNode } from "react";

const ILLUSTRATION_SCALE_CLASS = "scale-[0.62]";

export default function Component() {
  const problems = [
    {
      title: "No están en la nube",
      description:
        "Muchos puntos de venta siguen instalados en un solo computador y no se pueden operar desde cualquier lugar.",
      illustration: <LocalOnlySvg />,
    },
    {
      title: "Sin respaldo confiable",
      description:
        "Si el equipo falla o se daña, ventas, inventario y clientes pueden perderse porque todo queda local.",
      illustration: <NoBackupSvg />,
    },
    {
      title: "Alta barrera de entrada",
      description:
        "Muchos puntos de venta son difíciles de usar, requieren muchos pasos y generan mala experiencia para el equipo.",
      illustration: <HardToUseSvg />,
    },
  ];

  return (
    <Section
      title="El problema actual"
      subtitle="Puntos de venta tradicionales que frenan el negocio"
      description="La mayoría de sistemas siguen siendo locales, sin respaldo real y difíciles de escalar."
    >
      <div className="mx-auto mt-8 w-full max-w-6xl md:mt-16">
        <div className="grid gap-6 md:grid-cols-3">
          {problems.map((problem, index) => (
            <BlurFade key={index} delay={0.2 + index * 0.2} inView>
              <div className="relative">
                {index < problems.length - 1 && (
                  <div
                    aria-hidden
                    className="pointer-events-none absolute right-[-24px] top-1/2 z-0 hidden h-px w-6 -translate-y-1/2 bg-border md:block"
                  >
                    <span className="absolute right-0 top-1/2 size-1.5 -translate-y-1/2 rounded-full bg-muted-foreground/50" />
                  </div>
                )}

                <Card className="relative space-y-0! z-10 h-full border bg-card text-center shadow-zinc-950/5 transition-all">
                  <CardHeader className="space-y-1.5 p-0">
                    <CardDecorator>{problem.illustration}</CardDecorator>
                  </CardHeader>

                  <CardContent className="pt-0">
                    <div className="space-y-1.5">
                      <span className="block text-sm font-medium">
                        {problem.title}
                      </span>
                      <span className="block text-muted-foreground text-sm">
                        {problem.description}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </BlurFade>
          ))}
        </div>
      </div>
    </Section>
  );
}

const CardDecorator = ({ children }: { children: ReactNode }) => (
  <div className="transition-all mask-radial-from-40% mask-radial-to-60% relative mx-auto size-30 duration-200 [--color-border:color-mix(in_oklab,var(--color-zinc-950)10%,transparent)] group-hover:[--color-border:color-mix(in_oklab,var(--color-zinc-950)20%,transparent)] dark:[--color-border:color-mix(in_oklab,var(--color-white)15%,transparent)] dark:group-hover:[--color-border:color-mix(in_oklab,var(--color-white)20%,transparent)]">
    <div
      aria-hidden
      className="absolute inset-0 transition-all bg-[linear-gradient(to_right,var(--color-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] bg-[size:24px_24px] dark:opacity-50"
    />

    <div className="transition-all absolute inset-0 m-auto flex size-22 items-center justify-center">
      {children}
    </div>
  </div>
);

function LocalOnlySvg() {
  return (
    <svg
      viewBox="0 0 80 80"
      className={`size-40 shrink-0 origin-center ${ILLUSTRATION_SCALE_CLASS}`}
      fill="none"
      aria-hidden
    >
      <ellipse cx="40" cy="58" rx="20" ry="4" fill="#E5E7EB" />
      <path
        d="M26 52h30c7 0 12-5 12-11s-5-11-11-11h-1c-1-7-7-12-14-12-7 0-13 4-15 10h-2c-6 0-11 5-11 11s5 13 12 13Z"
        fill="#D1D5DB"
      />
      <path d="M27 45c2-4 8-7 14-7 7 0 12 2 16 6v7H27v-6Z" fill="#9CA3AF" />
      <rect x="30" y="47" width="6" height="3" rx="1" fill="#D1D5DB" />
      <rect x="38" y="47" width="8" height="3" rx="1" fill="#D1D5DB" />
      <rect x="48" y="47" width="6" height="3" rx="1" fill="#D1D5DB" />
      <rect x="51" y="54.5" width="10" height="6.5" rx="1.5" fill="#6B7280" />
      <rect x="52.5" y="56" width="7" height="2" rx="1" fill="#E5E7EB" />
      <rect x="57" y="22" width="9" height="9" rx="2.5" fill="#4B5563" />
      <rect x="60.5" y="23.5" width="2" height="6" rx="1" fill="#E5E7EB" />
      <rect x="58.5" y="25.5" width="6" height="2" rx="1" fill="#E5E7EB" />
      <rect x="21" y="31" width="4" height="4" rx="1" fill="#9CA3AF" />
      <rect x="17" y="37" width="5" height="5" rx="1.2" fill="#9CA3AF" />
      <rect x="63" y="40" width="4" height="4" rx="1" fill="#9CA3AF" />
    </svg>
  );
}

function NoBackupSvg() {
  return (
    <svg
      viewBox="0 0 80 80"
      className={`size-40 shrink-0 origin-center ${ILLUSTRATION_SCALE_CLASS}`}
      fill="none"
      aria-hidden
    >
      <ellipse cx="40" cy="56" rx="19" ry="3.5" fill="#E5E7EB" />
      <ellipse cx="40" cy="23" rx="18" ry="8" fill="#9CA3AF" />
      <path d="M22 23v22c0 4 8 8 18 8s18-4 18-8V23" fill="#D1D5DB" />
      <ellipse cx="40" cy="45" rx="18" ry="8" fill="#9CA3AF" />
      <ellipse cx="40" cy="33.5" rx="18" ry="7" fill="#BFC5CE" />
      <ellipse cx="32" cy="23" rx="2" ry="1" fill="#D1D5DB" />
      <ellipse cx="40" cy="22.5" rx="2" ry="1" fill="#D1D5DB" />
      <ellipse cx="48" cy="23" rx="2" ry="1" fill="#D1D5DB" />
      <ellipse cx="32" cy="45" rx="2" ry="1" fill="#D1D5DB" />
      <ellipse cx="40" cy="44.5" rx="2" ry="1" fill="#D1D5DB" />
      <ellipse cx="48" cy="45" rx="2" ry="1" fill="#D1D5DB" />
      <rect x="24" y="31" width="5" height="2" rx="1" fill="#9CA3AF" />
      <rect x="51" y="31" width="5" height="2" rx="1" fill="#9CA3AF" />
      <rect x="54" y="50" width="10" height="10" rx="2.5" fill="#4B5563" />
      <rect x="58" y="52" width="2" height="6" rx="1" fill="#E5E7EB" />
      <rect x="56" y="54" width="6" height="2" rx="1" fill="#E5E7EB" />
      <rect x="16" y="48" width="4" height="4" rx="1" fill="#9CA3AF" />
      <rect x="18" y="18" width="4" height="4" rx="1" fill="#9CA3AF" />
    </svg>
  );
}

function HardToUseSvg() {
  return (
    <svg
      viewBox="0 0 80 80"
      className={`size-40 shrink-0 origin-center ${ILLUSTRATION_SCALE_CLASS}`}
      fill="none"
      aria-hidden
    >
      <ellipse cx="40" cy="66.5" rx="20" ry="3.5" fill="#E5E7EB" />
      <rect x="10" y="14" width="60" height="52" rx="8" fill="#D1D5DB" />
      <rect x="16" y="20" width="48" height="8" rx="3" fill="#9CA3AF" />
      <circle cx="20" cy="24" r="1.2" fill="#D1D5DB" />
      <circle cx="24" cy="24" r="1.2" fill="#D1D5DB" />
      <rect x="16" y="32" width="12" height="12" rx="2" fill="#D1D5DB" />
      <rect x="30" y="32" width="34" height="4" rx="2" fill="#9CA3AF" />
      <rect x="30" y="40" width="20" height="4" rx="2" fill="#9CA3AF" />
      <rect x="52" y="40" width="12" height="4" rx="2" fill="#D1D5DB" />
      <rect x="32" y="34" width="4" height="1.5" rx="0.75" fill="#D1D5DB" />
      <rect x="38" y="34" width="7" height="1.5" rx="0.75" fill="#D1D5DB" />
      <rect x="47" y="34" width="5" height="1.5" rx="0.75" fill="#D1D5DB" />
      <rect x="32" y="42" width="5" height="1.5" rx="0.75" fill="#D1D5DB" />
      <rect x="39" y="42" width="6" height="1.5" rx="0.75" fill="#D1D5DB" />
      <rect x="16" y="48" width="20" height="10" rx="2" fill="#9CA3AF" />
      <rect x="38" y="48" width="10" height="10" rx="2" fill="#D1D5DB" />
      <rect x="50" y="48" width="14" height="10" rx="2" fill="#9CA3AF" />
      <rect x="18" y="50" width="8" height="2" rx="1" fill="#D1D5DB" />
      <rect x="18" y="53.5" width="14" height="2" rx="1" fill="#D1D5DB" />
      <rect x="40" y="51" width="6" height="6" rx="1.2" fill="#9CA3AF" />
      <rect x="52" y="50" width="10" height="2" rx="1" fill="#D1D5DB" />
      <rect x="52" y="53.5" width="8" height="2" rx="1" fill="#D1D5DB" />
      <rect x="16" y="60" width="48" height="2" rx="1" fill="#9CA3AF" />
      <rect x="56" y="10" width="8" height="8" rx="2" fill="#4B5563" />
      <rect x="59" y="11.5" width="2" height="5" rx="1" fill="#E5E7EB" />
      <rect x="57.5" y="13" width="5" height="2" rx="1" fill="#E5E7EB" />
      <rect x="12" y="20" width="2" height="6" rx="1" fill="#BFC5CE" />
      <rect x="66" y="28" width="2" height="10" rx="1" fill="#BFC5CE" />
    </svg>
  );
}
