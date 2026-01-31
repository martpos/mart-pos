import { ComingSoon } from "@/pos/components/coming-soon";

export default function page() {
  return (
    <div className="flex items-center justify-center h-full">
      <ComingSoon
        title="Clientes"
        description="Lleva el control de tus clientes, sus compras y beneficios para brindar una mejor atención."
        features={[
          "Listado de clientes",
          "Historial de compras por cliente",
          "Sistema de puntos y recompensas",
          "Clasificación de clientes frecuentes",
        ]}
      />
    </div>
  );
}
