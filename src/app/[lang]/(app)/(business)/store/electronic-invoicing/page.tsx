import { ComingSoon } from "@/pos/components/coming-soon";

export default function page() {
  return (
    <div className="flex items-center justify-center h-full">
      <ComingSoon
        title="Facturación Electrónica"
        description="Emite facturas electrónicas en cumplimiento con la DIAN, gestiona tus documentos fiscales y mantén tu negocio al día con la normativa colombiana."
        features={[
          "Emisión de facturas electrónicas DIAN",
          "Notas crédito y notas débito",
          "Gestión de clientes y datos fiscales",
          "Numeración y resolución DIAN",
          "Historial y estado de documentos electrónicos",
        ]}
      />
    </div>
  );
}
