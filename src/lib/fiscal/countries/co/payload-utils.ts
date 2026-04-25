import { getFactusUnitMeasureId, normalizeFactusItemUnits } from "@/lib/fiscal/countries/co/factus-unit-mapping";
import type {
  FiscalCreditNotePayload,
  FiscalInvoicePayload,
} from "@/lib/fiscal/types";
import type { CreateSaleItem } from "@/features/pos/actions/create-sale-pos";

function resolveFactusUnitMeasureId(
  input: { measureUnitCode?: unknown },
): number {
  return getFactusUnitMeasureId(String(input.measureUnitCode ?? "").trim() || null);
}

export function normalizeFactusV1PayloadItem(
  item: FiscalInvoicePayload["items"][number] | FiscalCreditNotePayload["items"][number],
): FiscalInvoicePayload["items"][number] {
  const normalized = normalizeFactusItemUnits(item);
  const unitMeasureId =
    normalized.unit_measure_id ??
    resolveFactusUnitMeasureId({ measureUnitCode: item.measure_unit_code });

  return {
    ...normalized,
    unit_measure_id: unitMeasureId,
    measure_unit_code: undefined,
    unit_measure_code: undefined,
  } as FiscalInvoicePayload["items"][number];
}

export function normalizeFactusV1InvoicePayload(
  payload: FiscalInvoicePayload,
): FiscalInvoicePayload {
  return {
    ...payload,
    items: payload.items.map(normalizeFactusV1PayloadItem),
  };
}

export function normalizeFactusV1CreditNotePayload(
  payload: FiscalCreditNotePayload,
): FiscalCreditNotePayload {
  return {
    ...payload,
    items: payload.items.map(normalizeFactusV1PayloadItem),
  };
}

export function enrichFiscalPayloadWithMartSaleItems(
  payload: FiscalInvoicePayload,
  saleItemsOverride?: CreateSaleItem[] | null,
): FiscalInvoicePayload {
  if (!Array.isArray(saleItemsOverride) || saleItemsOverride.length === 0) {
    return payload;
  }

  const normalizedSaleItems = saleItemsOverride.map((item) => ({
    productId: String(item.product_id ?? "").trim().toUpperCase(),
    name: String(item.name ?? "").trim().toUpperCase(),
    quantity: Number(item.qty ?? 0),
    measureUnitCode: item.measure_unit_code ?? null,
    unitMeasureId:
      Number.isFinite(Number(item.unit_measure_id ?? 0)) &&
      Number(item.unit_measure_id ?? 0) > 0
        ? Number(item.unit_measure_id ?? 0)
        : null,
  }));

  return {
    ...payload,
    items: payload.items.map((item, index) => {
      const byCode = normalizedSaleItems.find(
        (candidate) =>
          candidate.productId &&
          candidate.productId ===
            String(item.code_reference ?? "").trim().toUpperCase(),
      );
      const byName = normalizedSaleItems.find(
        (candidate) =>
          candidate.name &&
          candidate.name === String(item.name ?? "").trim().toUpperCase(),
      );
      const byIndex = normalizedSaleItems[index];
      const sameQuantityByIndex =
        byIndex &&
        Number.isFinite(byIndex.quantity) &&
        Math.abs(byIndex.quantity - Number(item.quantity ?? 0)) < 0.000001;

      const matched = byCode ?? byName ?? (sameQuantityByIndex ? byIndex : null);

      if (!matched?.measureUnitCode) {
        return item;
      }

      return {
        ...item,
        measure_unit_code: matched.measureUnitCode,
        unit_measure_id: matched.unitMeasureId ?? item.unit_measure_id,
      };
    }),
  };
}
