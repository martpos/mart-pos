import BlurFade from "@/components/magicui/blur-fade";
import Section from "@/components/section";
import { Card, CardContent } from "@/components/ui/card";
import { Settings, CloudOff, LayoutTemplate } from "lucide-react";

const problems = [
  {
    title: "Complejidad de Configuración",
    description:
      "La mayoría de los sistemas POS requieren instalación específica por dispositivo, configuración técnica e incluso instalación presencial. Esto retrasa la puesta en marcha y genera frustración en los propietarios.",
    icon: Settings,
  },
  {
    title: "Sin Sincronización en la Nube",
    description:
      "Sin sincronización en la nube, las actualizaciones realizadas en un terminal no se reflejan en los demás. Esto genera trabajo duplicado, desajustes en el inventario y caos operativo entre dispositivos.",
    icon: CloudOff,
  },
  {
    title: "Estructura de Productos Rígida",
    description:
      "La mayoría de los sistemas POS imponen un esquema de productos fijo. Ya sea que vendas por peso, ofrezcas paquetes o uses unidades especiales — tu sistema debe adaptarse a ti, no al revés.",
    icon: LayoutTemplate,
  },
];

export default function Component() {
  return (
    <Section
      title="Problema"
      subtitle="Qué está mal con los POS actuales"
      description="Los sistemas antiguos generan más problemas de los que resuelven. Estas son las principales barreras para la mayoría de los negocios."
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
