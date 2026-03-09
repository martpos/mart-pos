"use server";

import { createServer } from "@/lib/supabase/server";
import { processFiscalInvoiceForSale } from "@/lib/fiscal/orchestrator";
import { PostgrestError } from "@supabase/supabase-js";

function extractSaleId(value: unknown): string | null {
  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  const pick = (input: unknown): string | null => {
    if (!input) return null;
    if (typeof input === "string") {
      return uuidPattern.test(input) ? input : null;
    }
    if (Array.isArray(input)) {
      for (const item of input) {
        const found = pick(item);
        if (found) return found;
      }
      return null;
    }
    if (typeof input === "object") {
      for (const key of ["id", "sale_id", "saleId"]) {
        const found = pick((input as Record<string, unknown>)[key]);
        if (found) return found;
      }
    }
    return null;
  };

  return pick(value);
}

export interface CreateSaleItem {
  product_id: string;
  qty: number;
  unit_price: number;
  original_unit_price?: number;
  cost?: number | null;
  discount: number;
  tax: number;
  name: string;
}

export async function createSalePOSAction({
  storeId,
  sessionId,
  employeeId,
  customerId,
  items,
  method,
  amount,
  invoiceId,
  moneyReceived,
  saleDate,
  isOffline,
  changeAmount,
}: {
  storeId: string;
  sessionId: string | null;
  employeeId: string;
  customerId?: string | null;
  items: CreateSaleItem[];
  method: "cash" | "card";
  amount: number;
  invoiceId: number;
  moneyReceived: number | null;
  saleDate: string | null;
  isOffline: boolean;
  changeAmount: number;
}): Promise<{ data: any; error: PostgrestError | null }> {
  const supabase = await createServer();
  const shouldAutoSubmitFiscal =
    process.env.FACTUS_AUTO_SUBMIT_ON_SALE === "true";
  const fiscalEnvironment =
    process.env.FACTUS_DEFAULT_ENV === "production" ? "production" : "sandbox";
  console.info("[SALE][createSalePOSAction] start", {
    storeId,
    sessionId,
    employeeId,
    customerId: customerId ?? null,
    itemCount: items.length,
    amount,
    method,
    invoiceId,
  });

  try {
    const { data, error } = await supabase.rpc("create_sale_pos", {
      p_store_id: storeId,
      p_cash_session_id: sessionId,
      p_items: items,
      p_method: method,
      p_amount: amount,
      p_invoice_id: invoiceId,
      p_money_received: moneyReceived,
      p_sale_date: saleDate,
      p_is_offline: isOffline,
      p_change_amount: changeAmount,
      p_employee_id: employeeId,
      p_customer_id: customerId ?? null,
    });

    const saleId = extractSaleId(data);
    console.info("[SALE][createSalePOSAction] rpc result", {
      hasError: Boolean(error),
      errorCode: error?.code,
      errorMessage: error?.message,
      saleId,
      rawType: Array.isArray(data) ? "array" : typeof data,
    });

    if (!error && saleId && shouldAutoSubmitFiscal && customerId) {
      try {
        console.info("[FISCAL][auto-submit] start", {
          storeId,
          saleId,
          environment: fiscalEnvironment,
        });
        await processFiscalInvoiceForSale({
          storeId,
          saleId,
          environment: fiscalEnvironment,
        });
        console.info("[FISCAL][auto-submit] success", {
          storeId,
          saleId,
        });
      } catch (fiscalError) {
        console.error("Factus auto-submit failed", fiscalError);
      }
    }

    return { data, error };
  } catch (error: any) {
    return { data: null, error };
  }
}
