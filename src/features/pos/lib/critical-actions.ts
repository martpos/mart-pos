import type { MeasureUnitCode } from "@features/inventory";
import { toOperationalPostgrestError } from "../../../lib/errors/operational-error.ts";
import type { PostgrestError } from "@supabase/supabase-js";
import {
  validateCashSessionInput,
  validateCreateSaleInput,
  validateUpdateSaleStatusInput,
} from "./action-guards.ts";

export interface CreateSaleActionItem {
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

export interface CreateSaleActionInput {
  storeId: string;
  environment: "sandbox" | "production";
  sessionId: string | null;
  employeeId: string;
  customerId?: string | null;
  items: CreateSaleActionItem[];
  method: "cash" | "card" | "mixed";
  amount: number;
  invoiceId: number | null;
  moneyReceived: number | null;
  saleDate: string | null;
  isOffline: boolean;
  changeAmount: number;
}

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

export async function executeCreateSale(
  input: CreateSaleActionInput,
  deps: {
    createSaleRpc: (
      payload: Record<string, unknown>,
    ) => Promise<{ data: unknown; error: PostgrestError | null }>;
    autoSubmitFiscal?: (params: {
      storeId: string;
      saleId: string;
      environment: "sandbox" | "production";
    }) => Promise<void>;
    shouldAutoSubmitFiscal?: boolean;
  },
): Promise<{ data: unknown; error: PostgrestError | null; saleId: string | null }> {
  const validationError = validateCreateSaleInput({
    storeId: input.storeId,
    environment: input.environment,
    employeeId: input.employeeId,
    items: input.items,
    amount: input.amount,
    moneyReceived: input.moneyReceived,
    changeAmount: input.changeAmount,
    method: input.method,
    invoiceId: input.invoiceId,
  });
  if (validationError) {
    return { data: null, error: validationError, saleId: null };
  }

  try {
    const { data, error } = await deps.createSaleRpc({
      p_store_id: input.storeId,
      p_environment: input.environment,
      p_cash_session_id: input.sessionId,
      p_items: input.items,
      p_method: input.method,
      p_amount: input.amount,
      p_invoice_id: input.invoiceId ?? null,
      p_money_received: input.moneyReceived,
      p_sale_date: input.saleDate,
      p_is_offline: input.isOffline,
      p_change_amount: input.changeAmount,
      p_employee_id: input.employeeId,
      p_customer_id: input.customerId ?? null,
    });

    const saleId = extractSaleId(data);
    if (
      !error &&
      saleId &&
      deps.shouldAutoSubmitFiscal &&
      input.customerId &&
      deps.autoSubmitFiscal
    ) {
      try {
        await deps.autoSubmitFiscal({
          storeId: input.storeId,
          saleId,
          environment: input.environment,
        });
      } catch {
        // Auto-submit failures must not roll back the sale creation result.
      }
    }

    return { data, error, saleId };
  } catch (error: unknown) {
    return {
      data: null,
      saleId: null,
      error: toOperationalPostgrestError(error, {
        code: "CREATE_SALE_FAILED",
        message: "No pudimos registrar la venta. Intenta nuevamente.",
      }),
    };
  }
}

export async function executeCashSessionMutation(
  input: {
    entityId: string;
    amount: number;
    pin: string | null;
    actorEmployeeId: string;
    environment: "sandbox" | "production";
  },
  deps: {
    rpc: (
      payload: Record<string, unknown>,
    ) => Promise<{ error: PostgrestError | null }>;
    errorCode: string;
    errorMessage: string;
    payloadKey: "p_cash_register_id" | "p_session_id";
  },
): Promise<{ error: PostgrestError | null }> {
  const validationError = validateCashSessionInput({
    actorEmployeeId: input.actorEmployeeId,
    environment: input.environment,
    amount: input.amount,
    entityId: input.entityId,
  });
  if (validationError) {
    return { error: validationError };
  }

  try {
    return await deps.rpc({
      [deps.payloadKey]: input.entityId,
      [deps.payloadKey === "p_cash_register_id"
        ? "p_opening_cash"
        : "p_closing_cash"]: input.amount,
      p_pin: input.pin ?? null,
      p_actor_employee_id: input.actorEmployeeId,
      p_environment: input.environment,
    });
  } catch (error: unknown) {
    return {
      error: toOperationalPostgrestError(error, {
        code: deps.errorCode,
        message: deps.errorMessage,
      }),
    };
  }
}

export async function executeUpdateSaleStatus(
  input: {
    storeId: string;
    saleId: string;
    newStatus: "returned" | "canceled";
    cashRegisterId: string;
    pin: number | null;
  },
  deps: {
    rpc: (
      payload: Record<string, unknown>,
    ) => Promise<{ data: unknown; error: PostgrestError | null }>;
  },
): Promise<{ data: unknown; error: string | null }> {
  const validationError = validateUpdateSaleStatusInput(input);
  if (validationError) {
    return { data: [], error: validationError.message };
  }

  try {
    const { data, error } = await deps.rpc({
      p_store_id: input.storeId,
      p_sale_id: input.saleId,
      p_new_status: input.newStatus,
      p_cash_register_id: input.cashRegisterId,
      p_pin: input.pin,
    });

    if (error) {
      return { data: [], error: error.message };
    }

    return { data: data || [], error: null };
  } catch (error: unknown) {
    return {
      data: [],
      error: toOperationalPostgrestError(error, {
        code: "UPDATE_SALE_STATUS_FAILED",
        message: "No pudimos actualizar el estado de la venta.",
      }).message,
    };
  }
}
