import { ComingSoon } from "@/pos/components/coming-soon";

export default function page() {
  return (
    <div className="flex items-center justify-center h-full">
      <ComingSoon
        title="Gestión de Proveedores"
        description="Centraliza y controla la información de tus proveedores para optimizar compras, pagos y relaciones comerciales."
        features={[
          "Registro y administración de proveedores",
          "Historial de compras y órdenes",
          "Control de pagos y saldos pendientes",
        ]}
      />
    </div>
  );
}
