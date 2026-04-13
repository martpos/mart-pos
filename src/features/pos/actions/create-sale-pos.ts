"use server";

import { createServer } from "@/lib/supabase/server";
import { appLogger } from "@/lib/observability/logger";
import { processFiscalInvoiceForSale } from "@/lib/fiscal/orchestrator";
import { PostgrestError } from "@supabase/supabase-js";
import { executeCreateSale } from "../lib/critical-actions";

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

  const { data, error, saleId } = await executeCreateSale(
    {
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
    },
    {
      shouldAutoSubmitFiscal,
      createSaleRpc: async (payload) => supabase.rpc("create_sale_pos", payload),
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
