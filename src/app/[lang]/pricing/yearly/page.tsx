import PricingSection from "@/components/sections/pricing";
import Section from "@/components/section";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Link from "next/link";

export const metadata = {
  title: "Planes anuales | Mart POS",
  description:
    "Planes anuales de Mart POS para tiendas y supermercados. Ahorra pagando por año y comienza con una prueba gratuita de 30 días.",
  alternates: {
    canonical: "/pricing/yearly",
  },
};

export default function YearlyPage() {
  return (
    <>
      {/* HERO */}
      <section
        id="pricing-yearly-hero"
        className="relative flex w-full flex-col items-center justify-center
        px-6 sm:px-10 md:px-20
        pt-24 sm:pt-28 md:pt-32"
      >
        <div className="max-w-3xl text-center space-y-6">
          <h1 className="text-4xl md:text-6xl font-bold leading-tight">
            Planes anuales
          </h1>

          <p className="text-base sm:text-lg text-muted-foreground leading-7">
            Ahorra pagando por año. Activa una prueba gratuita de 30 días sin
            tarjeta y obtén un precio preferencial para escalar tu tienda con
            Mart POS.
          </p>

          <div className="flex flex-wrap justify-center gap-3 pt-4">
            <Link
              href="/pricing/compare"
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              Comparar planes
            </Link>

            <Link
              href="/pricing/monthly"
              className={cn(buttonVariants({ variant: "secondary" }))}
            >
              Ver planes mensuales
            </Link>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <PricingSection isSection={false} billing="yearly" />

      {/* CONTEXTO */}
      <Section
        subtitle="¿Para quién es el plan anual?"
        description="El plan anual está diseñado para negocios establecidos que buscan estabilidad, ahorro y costos predecibles durante todo el año."
      >
        <ul className="mt-6 max-w-3xl mx-auto space-y-3 text-muted-foreground">
          <li>Tiendas con ventas constantes</li>
          <li>Negocios que quieren reducir costos a largo plazo</li>
          <li>Supermercados y minimarkets en crecimiento</li>
          <li>Empresas con múltiples sucursales</li>
        </ul>
      </Section>
    </>
  );
}
