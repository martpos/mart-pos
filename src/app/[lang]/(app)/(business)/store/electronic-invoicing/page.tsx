import { ComingSoon } from "@/pos/components/coming-soon";

export default function page() {
  return (
    <div className="flex items-center justify-center h-full">
      <ComingSoon
        title="Facturación Electrónica"
        description="Emite facturas electrónicas en cumplimiento con la DIAN, gestiona tus documentos fiscales y mantén tu negocio al día con la normativa colombiana."
        features={[
          {
            title: "Emisión de facturas electrónicas DIAN",
            description: "Flujo de emisión validado bajo normativa vigente.",
            icon: "IconFileInvoice",
          },
          {
            title: "Notas crédito y notas débito",
            description: "Ajustes fiscales vinculados a documentos emitidos.",
            icon: "IconArrowsDiff",
          },
          {
            title: "Gestión de clientes y datos fiscales",
            description: "Datos tributarios centralizados para facturación.",
            icon: "IconIdBadge2",
          },
          {
            title: "Numeración y resolución DIAN",
            description: "Control de rangos autorizados y vigencia.",
            icon: "IconHash",
          },
          {
            title: "Historial y estado de documentos electrónicos",
            description: "Trazabilidad completa por envío y validación.",
            icon: "IconHistory",
          },
        ]}
      />
    </div>
  );
}
