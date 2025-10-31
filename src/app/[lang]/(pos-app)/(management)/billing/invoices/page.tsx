import { format } from "date-fns";
import { es } from "date-fns/locale";
import { getInvoices, getUpcomingInvoice } from "../actions";

export default async function BillingInvoices() {
  const [invoices, upcomingInvoice] = await Promise.all([
    getInvoices(),
    getUpcomingInvoice(),
  ]);

  console.log(invoices);

  return (
    <div className="rounded-md space-y-8">
      {/* 🧾 Próxima factura */}
      <div>
        <h2 className="text-xl font-semibold mb-2">Próxima factura</h2>

        {upcomingInvoice ? (
          <div className="border rounded-md p-4 bg-muted/30">
            {/* Fecha de cobro estimada */}
            {upcomingInvoice.next_payment_attempt && (
              <p className="text-sm text-muted-foreground mb-1">
                Fecha estimada de cobro:{" "}
                <strong>
                  {format(
                    new Date(upcomingInvoice.next_payment_attempt * 1000),
                    "PPPp",
                    { locale: es }
                  )}
                </strong>
              </p>
            )}

            {/* Monto estimado */}
            <p className="text-sm text-muted-foreground mb-2">
              Monto estimado a pagar:
              <strong>
                ${(upcomingInvoice.amount_due / 100).toFixed(2)}{" "}
                {upcomingInvoice.currency.toUpperCase()}
              </strong>
            </p>

            {/* Detalle de líneas */}
            <ul className="text-sm text-muted-foreground list-disc pl-5 space-y-1">
              {upcomingInvoice.lines.map((line: any, idx: number) => (
                <li key={idx}>
                  {line.description} — ${(line.amount / 100).toFixed(2)}{" "}
                  {upcomingInvoice.currency.toUpperCase()}
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="text-gray-500">No hay facturas próximas.</p>
        )}
      </div>

      {/* 📜 Historial de facturas */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Historial de facturas</h2>

        {invoices && invoices.length === 0 ? (
          <p className="text-gray-500">Aún no tienes facturas.</p>
        ) : (
          <table className="min-w-full divide-y text-sm">
            <thead>
              <tr className="text-gray-500">
                <th className="px-4 py-2 text-left">Fecha</th>
                <th className="px-4 py-2 text-left">Monto</th>
                <th className="px-4 py-2 text-left">Estado</th>
                <th className="px-4 py-2 text-left">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {invoices &&
                invoices?.map((inv) => (
                  <tr key={inv.id} className="border-t">
                    <td className="px-4 py-2">
                      {(() => {
                        const created = inv.created;

                        if (typeof created === "number") {
                          return format(new Date(created * 1000), "PPP", {
                            locale: es,
                          });
                        }

                        if (
                          typeof created === "string" &&
                          !isNaN(Date.parse(created))
                        ) {
                          return format(new Date(created), "PPP", {
                            locale: es,
                          });
                        }

                        return "Sin fecha";
                      })()}
                    </td>

                    <td className="px-4 py-2">
                      ${inv.amount_paid} {inv.currency}
                    </td>
                    <td className="px-4 py-2 capitalize">
                      <span
                        className={`font-medium ${
                          inv.status === "paid"
                            ? "text-green-600"
                            : inv.status === "open"
                              ? "text-yellow-600"
                              : "text-red-600"
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="px-4 py-2 flex gap-2">
                      {inv.hosted_invoice_url && (
                        <a
                          href={inv.hosted_invoice_url}
                          className="text-blue-600 hover:underline"
                        >
                          Ver factura
                        </a>
                      )}
                      {inv.invoice_pdf && (
                        <a
                          href={inv.invoice_pdf}
                          className="text-muted-foreground hover:underline"
                        >
                          Descargar PDF
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
