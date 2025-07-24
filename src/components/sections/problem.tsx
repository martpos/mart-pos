import BlurFade from "@/components/magicui/blur-fade";
import Section from "@/components/section";
import { Card, CardContent } from "@/components/ui/card";
import { Settings, CloudOff, LayoutTemplate } from "lucide-react";

const problems = [
  {
    title: "Instalación y configuración complicadas",
    description:
      "Muchos POS requieren técnicos, instalaciones locales o hardware específico. Mart POS funciona 100% en la nube — listo para usar desde cualquier dispositivo.",
    icon: Settings,
  },
  {
    title: "No se adapta a tu tipo de producto",
    description:
      "La mayoría de sistemas POS no entienden que vendes por peso, cajas o variantes. Mart POS se adapta a productos estándar, a granel, unit/box o con tallas y colores.",
    icon: LayoutTemplate,
  },
  {
    title: "Sin sincronización entre dispositivos o sucursales",
    description:
      "Los cambios no se reflejan en tiempo real, causando errores de inventario y ventas. Mart POS sincroniza todo automáticamente en la nube, en todas tus tiendas.",
    icon: CloudOff,
  },
];

export default function Component() {
  return (
    <Section
      title="¿Por qué los POS tradicionales ya no funcionan?"
      subtitle="Los problemas que afectan tus ventas y operación"
      description="La mayoría de sistemas POS están desactualizados, son rígidos o demasiado técnicos. Aquí te mostramos los errores más comunes y cómo Mart POS los resuelve desde el primer día."
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
        {problems.map((problem, index) => (
          <BlurFade key={index} delay={0.2 + index * 0.2} inView>
            <Card className="bg-background border-none shadow-none">
              <CardContent className="p-6 space-y-4">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                  <problem.icon className="w-6 h-6 text-primary/50" />
                </div>
                <h3 className="text-xl font-semibold">{problem.title}</h3>
                <p className="text-muted-foreground">{problem.description}</p>
              </CardContent>
            </Card>
          </BlurFade>
        ))}
      </div>
    </Section>
  );
}
