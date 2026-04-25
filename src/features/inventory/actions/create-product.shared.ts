import type {
  MeasureUnitCode,
  VariantAttributes,
} from "../lib/product-types";

export type CreateProductKind = "simple" | "packaged" | "bulk" | "variant";

export interface CreatePackagedPresentationInput {
  name: string;
  description?: string | null;
  image_url?: string | null;
  sku?: string | null;
  barcode?: string | null;
  price: number;
  secondary_price?: number | null;
  tertiary_price?: number | null;
  unit_factor: number;
  is_sellable?: boolean;
  is_active?: boolean;
}

export interface CreateVariantChildInput {
  name?: string;
  sku?: string | null;
  barcode?: string | null;
  price?: number;
  secondary_price?: number | null;
  tertiary_price?: number | null;
  cost_price?: number | null;
  tax_code?: string | null;
  tax_type?: string | null;
  tax_rate_manual?: number | null;
  has_expiration?: boolean;
  is_visible_public?: boolean;
  description?: string | null;
  image_url?: string | null;
  variant_attributes: VariantAttributes;
}

export interface CreateProductProps {
  kind?: CreateProductKind;
  store_id: string;
  environment?: "sandbox" | "production";
  name: string;
  sku?: string;
  price?: number;
  price2?: number;
  price3?: number;
  cost_price?: number;
  barcode?: string;
  tax_code: string | null;
  tax_type: string | null;
  tax_rate_manual?: number | null;
  has_expiration?: boolean;
  is_visible_public?: boolean;
  category_id?: string | null;
  description?: string | null;
  image_url?: string | null;
  inventory_unit_label?: string | null;
  presentations?: CreatePackagedPresentationInput[];
  measure_unit_code?: MeasureUnitCode | null;
  quantity_step?: number | null;
  min_quantity?: number | null;
  stock_unit_factor?: number | null;
  allows_fraction?: boolean;
  variant_attributes?: VariantAttributes;
  children?: CreateVariantChildInput[];
  employee_id: string;
}

export function toNullableNumber(value: unknown) {
  if (value === "" || value === undefined || value === null) return null;
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : null;
}

export function toRequiredNumber(value: unknown) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : 0;
}

export const defaultCreateProductValues: CreateProductProps = {
  store_id: "",
  environment: "sandbox",
  name: "",
  barcode: undefined,
  cost_price: 0,
  has_expiration: false,
  is_visible_public: true,
  price: 0,
  price2: 0,
  price3: 0,
  sku: undefined,
  tax_code: null,
  tax_type: "vat",
  tax_rate_manual: null,
  employee_id: "",
};
