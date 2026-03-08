import { ComingSoon } from "@/components/pos/coming-soon";
import { SuppliersListPreview } from "./_components/suppliers-list-preview";

export default function page() {
  return (
    <div className="flex items-center justify-center h-full">
      <ComingSoon
        title="Gestión de Proveedores"
        description="Centraliza y controla la información de tus proveedores para optimizar compras, pagos y relaciones comerciales."
        features={[
          {
            title: "Registro y administración de proveedores",
            description: "Perfil completo de contacto, estado y condiciones.",
            icon: "IconUsersGroup",
          },
          {
            title: "Historial de compras y órdenes",
            description: "Seguimiento de órdenes por proveedor y frecuencia.",
            icon: "IconClipboardList",
          },
          {
            title: "Control de pagos y saldos pendientes",
            description: "Visibilidad de cuentas por pagar y vencimientos.",
            icon: "IconReceipt2",
          },
        ]}
      >
        <SuppliersListPreview />
      </ComingSoon>
    </div>
  );
}
