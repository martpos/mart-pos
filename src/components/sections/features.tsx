import Features from "@/components/features-horizontal";
import Section from "@/components/section";
import { Layers3, RefreshCw, MonitorSmartphone, Cloud } from "lucide-react";

const data = [
  {
    id: 1,
    title: "Sistema de inventario flexible",
    content:
      "Crea y gestiona productos por unidad, peso o paquete. Mart POS se adapta a cómo vendes.",
    image: "/inventories.png",
    icon: <Layers3 className="h-6 w-6 text-primary" />,
  },
  {
    id: 2,
    title: "Tiempo real",
    content:
      "Las ventas, productos y cambios se actualizan al instante en todas tus cajas y dispositivos.",
    image: "/dashboard.png",
    icon: <RefreshCw className="h-6 w-6 text-primary" />,
  },
  {
    id: 3,
    title: "Todo integrado",
    content:
      "Crea cajas registradoras y asigna inventarios específicos. Perfecto para tiendas con múltiples puntos de venta.",
    image: "/cash-register.png",
    icon: <MonitorSmartphone className="h-6 w-6 text-primary" />,
  },
  {
    id: 4,
    title: "Basado en la nube",
    content:
      "Accede a Mart POS desde cualquier lugar, sin instalaciones ni limitaciones de hardware.",
    image: "/dashboard.png",
    icon: <Cloud className="h-6 w-6 text-primary" />,
  },
];

export default function Component() {
  return (
    <Section title="Funciones" subtitle="Qué puedes hacer con Mart POS">
      <Features collapseDelay={5000} linePosition="bottom" data={data} />
    </Section>
  );
}
