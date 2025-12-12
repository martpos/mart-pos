import Link from "next/link";
import Image from "next/image";

import Section from "@/components/section";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "Planes y precios | Mart POS",
  description:
    "Conoce los planes y precios de Mart POS. Opciones mensuales y anuales para tiendas, minimarkets y supermercados. Prueba gratuita de 30 días sin tarjeta.",
  alternates: {
    canonical: "/pricing",
  },
};

export default function PricingPage() {
  return (
    <>
      {/* ================= HERO ================= */}
      <section
        id="pricing-hero"
        className="
          relative flex w-full flex-col items-center justify-center
          px-6 sm:px-10 md:px-20
          py-24 sm:py-28 md:py-32
        "
      >
        <div className="max-w-3xl text-center space-y-6">
          <h1 className="text-4xl md:text-6xl font-bold leading-tight">
            Planes y precios
          </h1>

          <p className="text-base sm:text-lg text-muted-foreground leading-7">
            Elige el plan de Mart POS que mejor se adapte a tu tienda. Comienza
            con una prueba gratuita de 30 días sin tarjeta y paga mes a mes o
            ahorra con planes anuales.
          </p>

          <div className="flex flex-wrap justify-center gap-3 pt-4">
            <Link
              href="/pricing/monthly"
              className={cn(buttonVariants({ variant: "default" }))}
            >
              Ver planes mensuales
            </Link>

            <Link
              href="/pricing/yearly"
              className={cn(buttonVariants({ variant: "secondary" }))}
            >
              Ver planes anuales
            </Link>

            <Link
              href="/pricing/compare"
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              Comparar planes
            </Link>
          </div>
        </div>
      </section>

      {/* ================= FEATURE / IMAGE ================= */}
      <section className="relative bg-muted/30 py-24">
        <div className="container mx-auto px-6 max-w-6xl grid gap-12 md:grid-cols-2 items-center">
          {/* TEXTO */}
          <div className="space-y-4">
            <h2 className="text-3xl font-semibold">
              Todo lo que tu tienda necesita para vender
            </h2>

            <p className="text-muted-foreground leading-7">
              Todos los planes de Mart POS incluyen ventas rápidas, inventario
              en tiempo real, control por empleados, multi-tienda y soporte
              optimizado para negocios en Colombia.
            </p>
          </div>

          {/* IMAGEN */}
          <div className="relative rounded-xl overflow-hidden border bg-background shadow-sm">
            <Image
              src="/pos/dark/pos.png"
              alt="Vista del sistema Mart POS"
              width={1200}
              height={600}
              className="w-full h-auto"
              priority
            />
          </div>
        </div>
      </section>

      {/* ================= MONTHLY VS YEARLY ================= */}
      <Section
        subtitle="¿Plan mensual o plan anual?"
        description="Ambas opciones ofrecen acceso completo a Mart POS. La diferencia está en la forma de pago y el ahorro."
      >
        <div className="grid gap-8 md:grid-cols-2 max-w-4xl mx-auto">
          <div className="rounded-xl border p-6 bg-background">
            <h3 className="text-lg font-semibold">Plan mensual</h3>

            <p className="mt-3 text-muted-foreground">
              Ideal para comenzar sin compromiso. Paga mes a mes, prueba el
              sistema y escala cuando tu tienda lo necesite.
            </p>

            <Link
              href="/pricing/monthly"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "mt-4 inline-flex"
              )}
            >
              Ver planes mensuales
            </Link>
          </div>

          <div className="rounded-xl border p-6 bg-background">
            <h3 className="text-lg font-semibold">Plan anual</h3>

            <p className="mt-3 text-muted-foreground">
              Pensado para negocios establecidos. Ahorra pagando por año y
              mantén costos predecibles durante todo el período.
            </p>

            <Link
              href="/pricing/yearly"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "mt-4 inline-flex"
              )}
            >
              Ver planes anuales
            </Link>
          </div>
        </div>
      </Section>

      {/* ================= CTA FINAL ================= */}
      <Section
        subtitle="¿Aún no estás seguro?"
        description="Compara las funciones y límites de cada plan para tomar la mejor decisión para tu negocio."
      >
        <div className="flex justify-center">
          <Link
            href="/pricing/compare"
            className={cn(buttonVariants({ variant: "default" }))}
          >
            Comparar planes
          </Link>
        </div>
      </Section>
    </>
  );
}
