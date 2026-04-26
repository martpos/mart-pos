import test from "node:test";
import assert from "node:assert/strict";
import type { SellableProduct } from "@features/inventory";
import {
  getProductCardDisplayName,
  getProductCardMetaLabel,
  getProductCardSubtitle,
  getSellableBaseName,
  getSellableCartName,
} from "./product-card-search.helpers.ts";

function createProduct(
  overrides: Partial<SellableProduct> = {},
): SellableProduct {
  return {
    id: "prod-1",
    store_id: "store-1",
    environment: "production",
    name: "Producto base",
    sku: null,
    barcode: null,
    image_url: "",
    price: 1000,
    secondary_price: null,
    tertiary_price: null,
    cost_price: null,
    tax: 0,
    tax_code: null,
    tax_type: null,
    tax_rate: 0,
    status: "active",
    category_id: null,
    category_name: null,
    on_hand: 10,
    has_expiration: false,
    is_deleted: false,
    is_visible_public: true,
    product_kind: "unit",
    parent_product_id: null,
    parent_product_name: null,
    variant_attributes: {},
    is_sellable: true,
    tracks_inventory: true,
    inventory_unit_label: "unit",
    presentations: [],
    bulk_config: null,
    variant_count: 0,
    variant_children: [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    total_count: 1,
    sellable_id: "prod-1",
    sellable_type: "product",
    presentation_id: null,
    sale_unit_label: "unit",
    unit_factor: 1,
    sellable_key: "product:prod-1",
    ...overrides,
  };
}

test("presentation cards show presentation name with quantity and parent name below", () => {
  const product = createProduct({
    sellable_type: "presentation",
    presentation_id: "pres-1",
    unit_factor: 20,
    presentations: [
      {
        id: "pres-1",
        name: "Paquete",
        price: 1000,
        unit_factor: 20,
      },
    ],
  });

  assert.equal(getProductCardDisplayName(product), "Paquete x 20");
  assert.equal(getSellableBaseName(product), "Paquete");
  assert.equal(getSellableCartName(product), "Producto base (Paquete)");
  assert.equal(getProductCardSubtitle(product), "Producto base");
  assert.equal(getProductCardMetaLabel(product, "Sin código"), "");
});

test("unit products prioritize barcode, then sku, then fallback", () => {
  const withBarcode = createProduct({ barcode: "7701234567890", sku: "SKU-1" });
  const withSku = createProduct({ sku: "SKU-2" });
  const withoutCodes = createProduct();

  assert.equal(getProductCardMetaLabel(withBarcode, "Sin código"), "7701234567890");
  assert.equal(getProductCardMetaLabel(withSku, "Sin código"), "SKU-2");
  assert.equal(getProductCardMetaLabel(withoutCodes, "Sin código"), "Sin código");
});

test("bulk products keep their unit label as metadata", () => {
  const product = createProduct({
    product_kind: "bulk",
    sale_unit_label: "kg",
  });

  assert.equal(getProductCardMetaLabel(product, "Sin código"), "kg");
});
