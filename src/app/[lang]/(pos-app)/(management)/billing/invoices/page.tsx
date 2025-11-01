import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { getInvoices, getUpcomingInvoice } from "../actions";
import { columns } from "./_components/columns";
import { DataTable } from "./_components/data-table";

export default async function BillingInvoices() {
  const [invoices, upcomingInvoice] = await Promise.all([
    getInvoices(),
    getUpcomingInvoice(),
  ]);

  return (
    <div className="space-y-10">
      <Card>
        <CardHeader>
          <CardTitle>Próxima factura</CardTitle>
          <CardDescription>
            Detalles de la próxima factura programada con Stripe.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          {upcomingInvoice ? (
            <>
              {upcomingInvoice.next_payment_attempt && (
                <p>
                  <strong className="text-foreground">
                    Fecha estimada de cobro:
                  </strong>{" "}
                  {format(
                    new Date(upcomingInvoice.next_payment_attempt * 1000),
                    "PPPp",
                    { locale: es }
                  )}
                </p>
              )}
              <p>
                <strong className="text-foreground">Monto estimado:</strong> $
                {(upcomingInvoice.amount_due / 100).toFixed(2)}{" "}
                {upcomingInvoice.currency.toUpperCase()}
              </p>
              {upcomingInvoice.lines.length > 0 && (
                <ul className="list-disc pl-5 space-y-1">
                  {upcomingInvoice.lines.map((line: any, idx: number) => (
                    <li key={idx}>
                      {line.description} — ${(line.amount / 100).toFixed(2)}{" "}
                      {upcomingInvoice.currency.toUpperCase()}
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <p>No hay próxima factura programada.</p>
          )}
        </CardContent>
      </Card>

      <div className="space-y-4">
        <div className="flex gap-1 flex-col">
          <h2 className="text-lg font-semibold tracking-tight">
            Historial de facturas
          </h2>
          <p className="text-sm text-muted-foreground max-w-md">
            Consulta tus facturas anteriores, incluyendo el estado de pago,
            montos y enlaces para ver o descargar los comprobantes.
          </p>
        </div>

        {invoices && invoices.length > 0 ? (
          <DataTable columns={columns} data={invoices} />
        ) : (
          <p className="text-muted-foreground text-sm">
            Aún no tienes facturas registradas.
          </p>
        )}
      </div>
    </div>
  );
}
