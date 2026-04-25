"use server";

import type { MeasureUnitCode } from "@features/inventory";
import { createServer } from "@/lib/supabase/server";
import { appLogger } from "@/lib/observability/logger";
import { processFiscalInvoiceForSale } from "@features/fiscal";
import { getFactusUnitMeasureId } from "@features/fiscal";
import { PostgrestError } from "@supabase/supabase-js";
import { executeCreateSale } from "../lib/critical-actions";

export interface CreateSaleItem {
  product_id: string;
  presentation_id?: string | null;
  qty: number;
  unit_price: number;
  original_unit_price?: number;
  cost?: number | null;
  discount: number;
  tax: number;
  name: string;
  measure_unit_code?: MeasureUnitCode | null;
  unit_measure_id?: number | null;
}

function resolveUnitMeasureIds(items: CreateSaleItem[]): CreateSaleItem[] {
  return items.map((item) => {
    if (Number(item.unit_measure_id) > 0) return item;
    if (!item.measure_unit_code) return item;
    return { ...item, unit_measure_id: getFactusUnitMeasureId(item.measure_unit_code) };
  });
}

export async function createSalePOSAction({
  storeId,
  environment,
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
  environment: "sandbox" | "production";
  sessionId: string | null;
  employeeId: string;
  customerId?: string | null;
  items: CreateSaleItem[];
  method: "cash" | "card" | "mixed";
  amount: number;
  invoiceId: number | null;
  moneyReceived: number | null;
  saleDate: string | null;
  isOffline: boolean;
  changeAmount: number;
}): Promise<{ data: any; error: PostgrestError | null }> {
  const supabase = await createServer();
  const shouldAutoSubmitFiscal =
    process.env.FACTUS_AUTO_SUBMIT_ON_SALE === "true";
  appLogger.info("SALE", "create_sale_pos start", {
    storeId,
    sessionId,
    employeeId,
    customerId: customerId ?? null,
    itemCount: items.length,
    amount,
    method,
    invoiceId,
  });

  const resolvedItems = resolveUnitMeasureIds(items);

  const { data, error, saleId } = await executeCreateSale(
    {
      storeId,
      environment,
      sessionId,
      employeeId,
      customerId,
      items: resolvedItems,
      method,
      amount,
      invoiceId,
      moneyReceived,
      saleDate,
      isOffline,
      changeAmount,
    },
    {
      shouldAutoSubmitFiscal,
      createSaleRpc: async (payload) =>
        supabase.rpc("create_sale_pos", payload),
      autoSubmitFiscal: async ({ storeId, saleId, environment }) => {
        appLogger.info("FISCAL", "auto-submit start", {
          storeId,
          saleId,
          environment,
        });
        await processFiscalInvoiceForSale({
          storeId,
          saleId,
          environment,
          saleItemsOverride: resolvedItems,
        });
        appLogger.info("FISCAL", "auto-submit success", {
          storeId,
          saleId,
        });
      },
    },
  );

  appLogger.info("SALE", "create_sale_pos rpc result", {
    hasError: Boolean(error),
    errorCode: error?.code,
    errorMessage: error?.message,
    saleId,
    rawType: Array.isArray(data) ? "array" : typeof data,
  });

  if (error) {
    appLogger.error("SALE", "create_sale_pos RPC failed", {
      storeId,
      sessionId,
      employeeId,
      environment,
      error,
      customerId: customerId ?? null,
    });
  }

  return { data, error };
}
