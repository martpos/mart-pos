import test from "node:test";
import assert from "node:assert/strict";
import type { CartItem } from "@features/pos";
import { getCartItemPricePrefix } from "./cart-item-display.helpers.ts";

function createCartItem(overrides: Partial<CartItem> = {}): CartItem {
  return {
    id: "item-1",
    product_id: "prod-1",
    sellable_id: "prod-1",
    sellable_type: "product",
    presentation_id: null,
    name: "Producto",
    sku: "",
    price: 1000,
    original_price: 1000,
    cost: null,
    tax: 0,
    barcode: "",
    category: "",
    quantity: 1,
    on_hand: 10,
    product_kind: "unit",
    sale_unit_label: "unit",
    inventory_unit_label: "unit",
    measure_unit_code: "unit",
    unit_factor: 1,
    quantity_step: 1,
    min_quantity: 1,
    variant_attributes: {},
    tracks_inventory: true,
    secondary_price: null,
    tertiary_price: null,
    image_url: null,
    expiration_date: "",
    has_expiration: false,
    ...overrides,
  };
}

test("presentation items show factor prefix before price", () => {
  const item = createCartItem({
    sellable_type: "presentation",
    unit_factor: 20,
  });

  assert.equal(getCartItemPricePrefix(item), "x 20");
});

test("bulk items show unit label before price", () => {
  const item = createCartItem({
    product_kind: "bulk",
    sale_unit_label: "kg",
    inventory_unit_label: "kg",
    measure_unit_code: "kg",
  });

  assert.equal(getCartItemPricePrefix(item), "kg x");
});

test("unit items do not show extra prefix", () => {
  assert.equal(getCartItemPricePrefix(createCartItem()), null);
});
