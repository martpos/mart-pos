import PricingSection from "@/components/sections/pricing";
import Section from "@/components/section";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Link from "next/link";

export const metadata = {
  title: "Planes mensuales | Mart POS",
  description:
    "Planes mensuales de Mart POS para tiendas y supermercados. Paga mes a mes sin contratos ni permanencia.",
  alternates: {
    canonical: "/pricing/monthly",
  },
};

export default function MonthlyPage() {
  return (
    <>
      {/* HERO */}
      <section
        id="pricing-monthly-hero"
        className="relative flex w-full flex-col items-center justify-center
        px-6 sm:px-10 md:px-20
        pt-24 sm:pt-28 md:pt-32"
      >
        <div className="max-w-3xl text-center space-y-6">
          <h1 className="text-4xl md:text-6xl font-bold leading-tight">
            Planes mensuales
          </h1>

          <p className="text-base sm:text-lg text-muted-foreground leading-7">
            Comienza sin compromiso. Activa una prueba gratuita de 30 días sin
            tarjeta y paga mes a mes mientras escalas tu tienda con Mart POS.
          </p>

          <div className="flex flex-wrap justify-center gap-3 pt-4">
            <Link
              href="/pricing/compare"
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              Comparar planes
            </Link>

            <Link
              href="/pricing/yearly"
              className={cn(buttonVariants({ variant: "secondary" }))}
            >
              Ver planes anuales
            </Link>
          </div>
        </div>
      </section>

      <PricingSection isSection={false} billing="monthly" />

      <Section
        subtitle="¿Para quién es el plan mensual?"
        description="El modelo mensual está pensado para negocios que valoran la flexibilidad y quieren crecer sin compromisos a largo plazo."
      >
        <ul className="mt-6 max-w-3xl mx-auto space-y-3 text-muted-foreground">
          <li>Tiendas nuevas o en etapa de validación</li>
          <li>Negocios que prefieren flexibilidad</li>
          <li>Minimarkets y tiendas de barrio</li>
          <li>Supermercados pequeños en crecimiento</li>
        </ul>
      </Section>
    </>
  );
}
