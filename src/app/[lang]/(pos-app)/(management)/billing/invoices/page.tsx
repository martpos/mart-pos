import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { format } from "date-fns";
import { es, enUS } from "date-fns/locale";
import { getInvoices, getUpcomingInvoice } from "../actions";
import { columns } from "./_components/columns";
import { DataTable } from "./_components/data-table";
import initTranslations from "@/i18n";

export default async function BillingInvoices({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const { t } = await initTranslations(lang, ["billing-invoices"]);

  const locale = lang === "es" ? es : enUS;

  const [invoices, upcomingInvoice] = await Promise.all([
    getInvoices(),
    getUpcomingInvoice(),
  ]);

  return (
    <div className="space-y-10">
      {/* --- Próxima factura --- */}
      <Card>
        <CardHeader>
          <CardTitle>{t("upcoming.title")}</CardTitle>
          <CardDescription>{t("upcoming.description")}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-3 text-sm text-muted-foreground">
          {upcomingInvoice ? (
            <>
              {/* Fecha estimada */}
              {upcomingInvoice.next_payment_attempt && (
                <p>
                  <strong className="text-foreground">
                    {t("upcoming.estimated_date")}
                  </strong>{" "}
                  {format(
                    new Date(upcomingInvoice.next_payment_attempt * 1000),
                    "PPPp",
                    { locale }
                  )}
                </p>
              )}

              {/* Monto estimado */}
              <p>
                <strong className="text-foreground">
                  {t("upcoming.estimated_amount")}
                </strong>{" "}
                ${(upcomingInvoice.amount_due / 100).toFixed(2)}{" "}
                {upcomingInvoice.currency.toUpperCase()}
              </p>

              {/* Detalle de líneas */}
              {upcomingInvoice.lines.length > 0 && (
                <ul className="list-disc pl-5 space-y-1">
                  {upcomingInvoice.lines.map((line: any, idx: number) => (
                    <li key={idx}>
                      {t("upcoming.line_item", {
                        description: line.description,
                        amount: (line.amount / 100).toFixed(2),
                        currency: upcomingInvoice.currency.toUpperCase(),
                      })}
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <p>{t("upcoming.no_invoice")}</p>
          )}
        </CardContent>
      </Card>

      {/* --- Historial de facturas --- */}
      <div className="space-y-4">
        <div className="flex gap-1 flex-col">
          <h2 className="text-lg font-semibold tracking-tight">
            {t("history.title")}
          </h2>
          <p className="text-sm text-muted-foreground max-w-md">
            {t("history.description")}
          </p>
        </div>

        {invoices && invoices.length > 0 ? (
          <DataTable columns={columns} data={invoices} />
        ) : (
          <p className="text-muted-foreground text-sm">
            {t("history.no_invoices")}
          </p>
        )}
      </div>
    </div>
  );
}
