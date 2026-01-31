import { ComingSoon } from "@/pos/components/coming-soon";

export default function page() {
  return (
    <div className="flex items-center justify-center h-full">
      <ComingSoon
        title="Mart POS AI"
        description="Tu asistente inteligente que analiza los datos de tu negocio en tiempo real para ayudarte a vender más y comprar mejor."
        features={[
          "Análisis predictivo de ventas y agotados",
          "Recomendaciones inteligentes de compra a proveedores",
          "Chat interactivo para consultas métricas y financieras",
          "Detección automática de productos con baja rotación",
          "Optimización de márgenes de ganancia por producto",
        ]}
      />
    </div>
  );
}
