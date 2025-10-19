import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { createServer } from "@/lib/supabase/server";
import { FileX, ReceiptText } from "lucide-react";

interface PageProps {
  params: { invoice_id: string };
}

export default async function InvoicePage({ params }: PageProps) {
  const supabase = await createServer();

  const { data, error } = await supabase.rpc("print_sale_receipt", {
    p_sale_id: params.invoice_id,
    p_format: "ticket",
  });

  if (error) {
    console.error("❌ Error:", error);
    return (
      <Empty className="max-w-md mx-auto text-center py-24">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <FileX className="h-8 w-8 text-red-500" />
          </EmptyMedia>
          <EmptyTitle>Error al cargar factura</EmptyTitle>
          <EmptyDescription>{error.message}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  if (!data) {
    return (
      <Empty className="max-w-md mx-auto text-center py-24">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <ReceiptText className="h-8 w-8 text-muted-foreground" />
          </EmptyMedia>
          <EmptyTitle>Factura no encontrada</EmptyTitle>
          <EmptyDescription>
            No existe una factura con el ID proporcionado.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  const { sale, store, employee, items } = data;

  return (
    <div className="w-full max-w-4xl mx-auto px-6 py-16 space-y-10">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold tracking-tight">
          Factura #{sale.id}
        </h1>

        {/* 🖨️ Este botón se convierte en Client Component dinámico */}
        <ClientPrintButton data={data} />
      </div>

      <Card className="border">
        <CardHeader>
          <CardTitle className="text-xl font-semibold">Detalles</CardTitle>
          <CardDescription className="text-muted-foreground">
            Información de la venta y artículos vendidos.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-10">
          {/* Información general */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
            <div className="space-y-3">
              <InfoItem label="Estado">
                <StatusBadge status={sale.status} />
              </InfoItem>
              <InfoItem label="Fecha de pago">
                {new Date(sale.date).toLocaleString("es-CO")}
              </InfoItem>
              <InfoItem label="Método de pago">{sale.payment_method}</InfoItem>
              <InfoItem label="Total pagado">
                ${Number(sale.payment_amount).toFixed(2)} {sale.currency}
              </InfoItem>
            </div>

            <div className="space-y-3">
              <InfoItem label="Empleado">
                {employee?.name || "No disponible"}
              </InfoItem>
              <InfoItem label="Tienda">{store?.name}</InfoItem>
              {store?.phone && (
                <InfoItem label="Teléfono">{store.phone}</InfoItem>
              )}
            </div>
          </div>

          <Separator />

          {/* Totales */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
            <div className="space-y-3">
              <InfoItem label="Subtotal">
                ${Number(sale.subtotal).toFixed(2)}
              </InfoItem>
              <InfoItem label="Descuento">
                ${Number(sale.discount_total).toFixed(2)}
              </InfoItem>
              <InfoItem label="IVA">
                ${Number(sale.tax_total).toFixed(2)}
              </InfoItem>
              <InfoItem label="Total final">
                ${Number(sale.grand_total).toFixed(2)}
              </InfoItem>
            </div>
          </div>

          <Separator />

          {/* Productos */}
          <div className="space-y-3">
            <h3 className="text-base font-semibold">
              Artículos vendidos {items.length > 0 ? `(${items.length})` : ""}
            </h3>
            <div className="rounded-lg border-none overflow-hidden">
              <Table className="border-none">
                <TableHeader>
                  <TableRow>
                    <TableHead>Producto</TableHead>
                    <TableHead>Cantidad</TableHead>
                    <TableHead>Precio</TableHead>
                    <TableHead>Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item: any, idx: number) => (
                    <TableRow key={idx}>
                      <TableCell>{item.name}</TableCell>
                      <TableCell>{item.quantity}</TableCell>
                      <TableCell>
                        ${Number(item.unit_price).toFixed(2)}
                      </TableCell>
                      <TableCell>${Number(item.total).toFixed(2)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/* 🔹 Subcomponentes auxiliares */
function InfoItem({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <p className="flex justify-between gap-4">
      <span className="text-muted-foreground">{label}:</span>
      <span className="font-medium">{children}</span>
    </p>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colorMap: Record<string, string> = {
    completed: "bg-green-100 text-green-800",
    draft: "bg-yellow-100 text-yellow-800",
    canceled: "bg-red-100 text-red-800",
  };
  const color = colorMap[status?.toLowerCase()] || "bg-gray-100 text-gray-800";
  return <Badge className={color}>{status}</Badge>;
}

/* 🧾 Botón de impresión — este sí es Client Component */
import dynamic from "next/dynamic";
const ClientPrintButton = dynamic(
  () => import("./print-button").then((m) => m.ClientPrintButton),
  {}
);
