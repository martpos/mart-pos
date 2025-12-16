import { createServer } from "@/lib/supabase/server";
import initTranslations from "@/i18n";
import { HeaderSection } from "../../components/header-section";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function PageWaste({
  params,
}: {
  params: Promise<{ id: string; lang: string }>;
}) {
  const { id: storeId, lang } = await params;
  const supabase = await createServer();
  const { t } = await initTranslations(lang, ["reports"]);

  // 📅 Periodo actual (mes)
  const start = new Date();
  start.setDate(1);
  start.setHours(0, 0, 0, 0);

  const end = new Date();

  // 📉 KPI: Merma vs Ventas
  const { data: summary, error: errorSummary } = await supabase.rpc(
    "get_waste_vs_sales_summary",
    {
      p_store_id: storeId,
      p_start_date: start.toISOString(),
      p_end_date: end.toISOString(),
    }
  );

  console.log(errorSummary);

  // 📦 Tabla resumen
  const { data: wasteByProduct, error: errorWasteByProduct } =
    await supabase.rpc("get_waste_report", {
      p_store_id: storeId,
      p_start_date: start.toISOString(),
      p_end_date: end.toISOString(),
    });

  console.log(errorWasteByProduct);

  const { data: wasteDetail, error: errorWasteDetail } = await supabase.rpc(
    "get_waste_report_detailed",
    {
      p_store_id: storeId,
      p_start_date: start.toISOString(),
      p_end_date: end.toISOString(),
    }
  );

  console.log(errorWasteDetail);

  return (
    <div className="space-y-8">
      <HeaderSection
        title={t("waste.title")}
        description={t("waste.description")}
      />

      {/* 📊 KPI */}
      {summary && (
        <div className="grid gap-4 md:grid-cols-3">
          <KpiCard
            title={t("waste.kpis.sales")}
            value={`$${Number(summary.sales_total).toLocaleString()}`}
          />
          <KpiCard
            title={t("waste.kpis.waste")}
            value={`$${Number(summary.waste_total).toLocaleString()}`}
          />
          <KpiCard
            title={t("waste.kpis.percentage")}
            value={`${summary.waste_percentage}%`}
          />
        </div>
      )}

      {/* 📦 Resumen por producto */}
      <Card>
        <CardHeader>
          <CardTitle>{t("waste.by_product")}</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("waste.product")}</TableHead>
                <TableHead className="text-right">
                  {t("waste.quantity")}
                </TableHead>
                <TableHead className="text-right">
                  {t("waste.total_cost")}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {wasteByProduct?.length ? (
                wasteByProduct.map((row: any) => (
                  <TableRow key={row.product_id}>
                    <TableCell>{row.product_name}</TableCell>
                    <TableCell className="text-right">
                      {row.total_quantity}
                    </TableCell>
                    <TableCell className="text-right">
                      ${Number(row.total_cost).toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={3} className="text-center">
                    {t("waste.no_data")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* 🧾 Detalle */}
      <Card>
        <CardHeader>
          <CardTitle>{t("waste.detail")}</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("waste.product")}</TableHead>
                <TableHead>{t("waste.reason")}</TableHead>
                <TableHead className="text-right">
                  {t("waste.quantity")}
                </TableHead>
                <TableHead className="text-right">
                  {t("waste.unit_cost")}
                </TableHead>
                <TableHead>{t("waste.date")}</TableHead>
                <TableHead>{t("waste.employee")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {wasteDetail?.length ? (
                wasteDetail.map((row: any) => (
                  <TableRow key={row.movement_id}>
                    <TableCell>{row.product_name}</TableCell>
                    <TableCell>{row.reason}</TableCell>
                    <TableCell className="text-right">{row.quantity}</TableCell>
                    <TableCell className="text-right">
                      ${Number(row.unit_cost).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      {new Date(row.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell>{row.employee_name}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center">
                    {t("waste.no_data")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

/* ---------------------------- */
/* Small components             */
/* ---------------------------- */

function KpiCard({ title, value }: { title: string; value: string }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-xl font-semibold">{value}</p>
      </CardContent>
    </Card>
  );
}
