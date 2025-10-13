// eslint-disable-next-line @typescript-eslint/no-non-null-asserted-optional-chain
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { getInvoices } from "../actions";

export default async function BillingInvoices() {
  const invoices = await getInvoices();

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm">
      <h2 className="text-xl font-semibold mb-4">📄 Historial de facturas</h2>

      {invoices && invoices?.length === 0 ? (
        <p className="text-gray-500">Aún no tienes facturas.</p>
      ) : (
        <table className="min-w-full divide-y divide-gray-200 text-sm">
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
              invoices.map((inv) => (
                <tr key={inv.id} className="border-t">
                  <td className="px-4 py-2">
                    {format(new Date(inv?.created!), "PPP", { locale: es })}
                  </td>
                  <td className="px-4 py-2">
                    ${inv.amount_paid.toFixed(2)} {inv.currency}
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
                        className="text-gray-600 hover:underline"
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
  );
}
