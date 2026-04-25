import { createOperationalPostgrestError } from "../../../lib/errors/operational-error.ts";
import type { PostgrestError } from "@supabase/supabase-js";
import type { CreateSaleItem } from "../actions/create-sale-pos";

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

export function validateCashSessionInput(input: {
  actorEmployeeId: string;
  environment: "sandbox" | "production";
  amount: number;
  entityId: string;
}): PostgrestError | null {
  if (!isNonEmptyString(input.entityId)) {
    return createOperationalPostgrestError(
      "BAD_REQUEST",
      "Falta el identificador de caja o sesión.",
    );
  }

  if (!isNonEmptyString(input.actorEmployeeId)) {
    return createOperationalPostgrestError(
      "BAD_REQUEST",
      "Falta el empleado responsable de la operación.",
    );
  }

  if (input.environment !== "sandbox" && input.environment !== "production") {
    return createOperationalPostgrestError(
      "BAD_REQUEST",
      "El entorno de la operación no es válido.",
    );
  }

  if (!isFiniteNumber(input.amount) || input.amount < 0) {
    return createOperationalPostgrestError(
      "BAD_REQUEST",
      "El monto de caja debe ser un número válido mayor o igual a cero.",
    );
  }

  return null;
}

export function validateCreateSaleInput(input: {
  storeId: string;
  environment: "sandbox" | "production";
  employeeId: string;
  items: CreateSaleItem[];
  amount: number;
  moneyReceived: number | null;
  changeAmount: number;
  method: "cash" | "card" | "mixed";
  invoiceId: number | null;
}): PostgrestError | null {
  if (!isNonEmptyString(input.storeId)) {
    return createOperationalPostgrestError(
      "BAD_REQUEST",
      "Falta la tienda para registrar la venta.",
    );
  }

  if (!isNonEmptyString(input.employeeId)) {
    return createOperationalPostgrestError(
      "BAD_REQUEST",
      "Falta el empleado que realiza la venta.",
    );
  }

  if (input.environment !== "sandbox" && input.environment !== "production") {
    return createOperationalPostgrestError(
      "BAD_REQUEST",
      "El entorno de la venta no es válido.",
    );
  }

  if (
    input.invoiceId !== null &&
    (!Number.isInteger(input.invoiceId) || input.invoiceId <= 0)
  ) {
    return createOperationalPostgrestError(
      "BAD_REQUEST",
      "El consecutivo de factura debe ser un entero válido.",
    );
  }

  if (!Array.isArray(input.items) || input.items.length === 0) {
    return createOperationalPostgrestError(
      "BAD_REQUEST",
      "La venta debe incluir al menos un producto.",
    );
  }

  if (!isFiniteNumber(input.amount) || input.amount < 0) {
    return createOperationalPostgrestError(
      "BAD_REQUEST",
      "El total de la venta debe ser un número válido.",
    );
  }

  if (!isFiniteNumber(input.changeAmount) || input.changeAmount < 0) {
    return createOperationalPostgrestError(
      "BAD_REQUEST",
      "El cambio de la venta debe ser un número válido.",
    );
  }

  if (
    input.method === "cash" &&
    input.moneyReceived !== null &&
    (!isFiniteNumber(input.moneyReceived) || input.moneyReceived < 0)
  ) {
    return createOperationalPostgrestError(
      "BAD_REQUEST",
      "El efectivo recibido debe ser un número válido.",
    );
  }

  for (const item of input.items) {
    if (
      !isNonEmptyString(item.product_id) ||
      !isNonEmptyString(item.name) ||
      !isFiniteNumber(item.qty) ||
      item.qty <= 0 ||
      !isFiniteNumber(item.unit_price) ||
      item.unit_price < 0 ||
      !isFiniteNumber(item.discount) ||
      item.discount < 0 ||
      !isFiniteNumber(item.tax) ||
      item.tax < 0
    ) {
      return createOperationalPostgrestError(
        "BAD_REQUEST",
        "Uno o más productos de la venta tienen datos inválidos.",
      );
    }
  }

  return null;
}

export function validateUpdateSaleStatusInput(input: {
  storeId: string;
  saleId: string;
  cashRegisterId: string;
  newStatus: "returned" | "canceled";
}): PostgrestError | null {
  if (!isNonEmptyString(input.storeId)) {
    return createOperationalPostgrestError(
      "BAD_REQUEST",
      "Falta la tienda de la venta.",
    );
  }

  if (!isNonEmptyString(input.saleId)) {
    return createOperationalPostgrestError(
      "BAD_REQUEST",
      "Falta la venta a actualizar.",
    );
  }

  if (!isNonEmptyString(input.cashRegisterId)) {
    return createOperationalPostgrestError(
      "BAD_REQUEST",
      "Falta la caja asociada a la operación.",
    );
  }

  if (input.newStatus !== "returned" && input.newStatus !== "canceled") {
    return createOperationalPostgrestError(
      "BAD_REQUEST",
      "El nuevo estado de la venta no es válido.",
    );
  }

  return null;
}
