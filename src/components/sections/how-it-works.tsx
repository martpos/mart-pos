import Features from "@/components/features-vertical";
import Section from "@/components/section";
import { Box, MonitorPlay, ShoppingCart } from "lucide-react";

const data = [
  {
    id: 1,
    title: "1. Crea tu inventario",
    content:
      "Agrega todos tus productos con nombres, precios, niveles de stock y más. Mart POS admite distintos tipos de productos para adaptarse a las necesidades de tu negocio.",
    image: "/inventories.png",
    icon: <Box className="w-6 h-6 text-primary" />,
  },
  {
    id: 2,
    title: "2. Configura una caja registradora",
    content:
      "Crea una caja de ventas y vincúlala a tu inventario. Puedes crear múltiples cajas para diferentes dispositivos, todas sincronizadas en la nube.",
    image: "/cash-register.png",
    icon: <MonitorPlay className="w-6 h-6 text-primary" />,
  },
  {
    id: 3,
    title: "3. Comienza a vender",
    content:
      "Ingresa a la interfaz del punto de venta, busca o escanea productos y realiza tu primera venta. Es rápido, simple y diseñado para un uso fluido en el día a día.",
    image: "/pos.png",
    icon: <ShoppingCart className="w-6 h-6 text-primary" />,
  },
];

export default function Component() {
  return (
    <Section
      title="Cómo funciona"
      subtitle="Comienza en 3 pasos simples"
      description="Empieza a gestionar tu tienda en minutos, sin necesidad de capacitación."
    >
      <Features data={data} />
    </Section>
  );
}
