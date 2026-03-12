import { processExistingFiscalInvoice } from "@/lib/fiscal/orchestrator";
import { createServiceSupabase } from "@/lib/supabase/service";
import { NextRequest, NextResponse } from "next/server";

type InvoiceRow = {
  id: string;
  store_id: string;
  status: string;
  environment: "sandbox" | "production";
  last_attempt_at: string | null;
};

function isAuthorized(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;

  const auth = request.headers.get("authorization") || "";
  return auth === `Bearer ${secret}`;
}

function shouldRetry(lastAttemptAt: string | null, minAgeMinutes: number) {
  if (!lastAttemptAt) return true;
  const last = new Date(lastAttemptAt).getTime();
  if (!Number.isFinite(last)) return true;
  const now = Date.now();
  const minAgeMs = Math.max(0, minAgeMinutes) * 60 * 1000;
  return now - last >= minAgeMs;
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const url = new URL(request.url);
  const storeId = url.searchParams.get("storeId");
  const environment = url.searchParams.get("environment");
  const limit = Math.max(
    1,
    Math.min(50, Number(url.searchParams.get("limit") || 25)),
  );
  const minAgeMinutes = Math.max(
    0,
    Math.min(120, Number(url.searchParams.get("minAgeMinutes") || 10)),
  );

  const supabase = createServiceSupabase();
  let query = supabase
    .from("electronic_invoices")
    .select("id,store_id,status,environment,last_attempt_at")
    .in("status", ["failed", "submitted"])
    .order("updated_at", { ascending: true })
    .limit(limit);

  if (storeId) {
    query = query.eq("store_id", storeId);
  }

  if (environment === "sandbox" || environment === "production") {
    query = query.eq("environment", environment);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json(
      { error: "QUERY_FAILED", detail: error.message },
      { status: 500 },
    );
  }

  const candidates = ((data || []) as InvoiceRow[]).filter((row) =>
    shouldRetry(row.last_attempt_at, minAgeMinutes),
  );

  const result = {
    scanned: (data || []).length,
    attempted: 0,
    validated: 0,
    pending: 0,
    failed: 0,
    skipped: (data || []).length - candidates.length,
    errors: [] as Array<{ invoiceId: string; message: string }>,
  };

  for (const row of candidates) {
    result.attempted += 1;
    try {
      await processExistingFiscalInvoice({
        invoiceId: row.id,
        environment: row.environment,
      });
      result.validated += 1;
    } catch (error: any) {
      const message = String(error?.message || "UNKNOWN_ERROR");
      if (message.includes("FACTUS_DIAN_PENDING")) {
        result.pending += 1;
      } else {
        result.failed += 1;
      }
      result.errors.push({ invoiceId: row.id, message });
    }
  }

  return NextResponse.json(
    {
      ok: true,
      ...result,
    },
    { status: 200 },
  );
}

