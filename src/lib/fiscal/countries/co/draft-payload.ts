import type {
  FiscalCreditNotePayload,
  FiscalEnvironment,
  FiscalInvoicePayload,
} from "@/lib/fiscal/types";

type FiscalDraftItem =
  | FiscalInvoicePayload["items"][number]
  | FiscalCreditNotePayload["items"][number];

export function getNestedRecord(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }
  return value as Record<string, unknown>;
}

export function getSnapshotFiscalValue(
  snapshot: Record<string, unknown>,
  key: string,
): unknown {
  if (snapshot[key] !== undefined && snapshot[key] !== null) {
    return snapshot[key];
  }

  const countryFiscalData = getNestedRecord(snapshot.country_fiscal_data);
  return countryFiscalData[key];
}

function toGrossPrice(price: number, taxRate: number) {
  if (!Number.isFinite(price) || price <= 0) return 1;
  if (!Number.isFinite(taxRate) || taxRate <= 0) return price;
  const gross = price * (1 + taxRate / 100);
  return Number(gross.toFixed(2));
}

export async function buildFiscalDraftItems(
  itemsData: any[],
  customerTributeId: number,
  environment: FiscalEnvironment,
  resolveItemTributeId: (
    item: any,
    customerTributeId: number,
    environment: FiscalEnvironment,
  ) => Promise<number>,
) {
  return Promise.all(
    itemsData.map(async (item: any) => {
      const rawPrice = Number(item.price ?? 0);
      const taxRate = Number(item.tax_rate ?? 0);
      const normalizedPrice = Math.max(1, toGrossPrice(rawPrice, taxRate));

      return {
        code_reference: String(item.barcode ?? item.code_reference ?? "ITEM"),
        name: String(item.description ?? "Item"),
        quantity: Number(item.quantity ?? 1),
        discount_rate: Number(item.discount_rate ?? 0),
        price: normalizedPrice,
        tax_rate: String(item.tax_rate ?? "0"),
        measure_unit_code:
          item.measure_unit_code !== null && item.measure_unit_code !== undefined
            ? String(item.measure_unit_code)
            : null,
        unit_measure_id: Number(item.unit_measure_id ?? 70),
        standard_code_id: Number(item.standard_code_id ?? 1),
        is_excluded: item.is_excluded || taxRate <= 0 ? 1 : 0,
        tribute_id: await resolveItemTributeId(
          item,
          customerTributeId,
          environment,
        ),
        withholding_taxes: Array.isArray(item.withholding_taxes)
          ? item.withholding_taxes
          : [],
      } satisfies FiscalDraftItem;
    }),
  );
}
