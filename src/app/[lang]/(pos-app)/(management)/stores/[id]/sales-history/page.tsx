import { createServer } from "@/lib/supabase/server";
import { HeaderSection } from "../components/header-section";
import { columns } from "./_components/columns";
import { DataTable } from "./_components/data-table";
import { ErrorToastHandler } from "./_components/error-toast-handler";
import Filters from "./_components/filters";
import initTranslations from "@/i18n";

export default async function SalesHistoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; lang: string }>;
  searchParams: Promise<{
    start?: string;
    end?: string;
    status?: string;
    employeeId?: string;
    limit?: string;
    offset?: string;
    saleId?: string;
  }>;
}) {
  const { id: store_id, lang } = await params;
  const { t } = await initTranslations(lang, ["store-history-sales"]);

  const {
    start,
    end,
    status,
    employeeId,
    limit: limitParam,
    offset: offsetParam,
    saleId,
  } = await searchParams;

  const limit = Number(limitParam) || 10;
  const offset = Number(offsetParam) || 0;

  const today = new Date();
  const defaultEnd = today;
  const defaultStart = new Date(today);
  defaultStart.setDate(today.getDate() - 7);

  const parsedStart = start ? new Date(start) : defaultStart;
  const parsedEnd = end ? new Date(end) : defaultEnd;

  const supabase = await createServer();

  const rpcParams: Record<string, any> = {
    p_store_id: store_id,
    p_start_date: parsedStart.toISOString(),
    p_end_date: parsedEnd.toISOString(),
    p_status: status || null,
    p_employee_id: employeeId || null,
    p_limit: limit,
    p_offset: offset,
    p_sale_id: saleId,
  };

  const { data, error } = await supabase.rpc("get_sales_history", rpcParams);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3">
        <HeaderSection
          title={t("page.title")}
          description={t("page.description")}
        />

        {error && <ErrorToastHandler message={error.message} />}
      </div>

      <Filters
        initialStart={parsedStart.toISOString()}
        initialEnd={parsedEnd.toISOString()}
        initialStatus={status || ""}
        initialEmployeeId={employeeId || ""}
      />

      <DataTable
        totalCount={data ? data[0]?.total_count : 0}
        columns={columns}
        data={data || []}
      />
    </div>
  );
}
