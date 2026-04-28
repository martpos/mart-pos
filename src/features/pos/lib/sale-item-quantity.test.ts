import test from "node:test";
import assert from "node:assert/strict";
import {
  countSaleItemsQuantity,
  formatSaleItemQuantity,
  getSaleItemQuantityTooltip,
  isBulkSaleItem,
} from "./sale-item-quantity.ts";

test("bulk sale items show quantity with measure unit code", () => {
  assert.equal(
    formatSaleItemQuantity({ quantity: 7, product_kind: "bulk", measure_unit_code: "kg" }),
    "7 kg",
  );
});

test("non-unit measure codes are treated as bulk-style quantities", () => {
  assert.equal(
    formatSaleItemQuantity({ quantity: 500, measure_unit_code: "ml" }),
    "500 ml",
  );
  assert.equal(isBulkSaleItem({ quantity: 500, measure_unit_code: "ml" }), true);
});

test("unit items keep the old quantity display", () => {
  assert.equal(
    formatSaleItemQuantity({ quantity: 3, product_kind: "unit", measure_unit_code: "unit" }),
    "3",
  );
});

test("countSaleItemsQuantity counts bulk lines as one", () => {
  const total = countSaleItemsQuantity([
    { quantity: 7, product_kind: "bulk", measure_unit_code: "kg" },
    { quantity: 3, product_kind: "unit", measure_unit_code: "unit" },
    { quantity: 1, product_kind: "presentation", measure_unit_code: "unit" },
  ]);

  assert.equal(total, 5);
});

test("tooltip uses sale_unit_label only when it adds extra info", () => {
  assert.equal(
    getSaleItemQuantityTooltip({
      quantity: 1.5,
      product_kind: "bulk",
      measure_unit_code: "m",
      sale_unit_label: "metro lineal",
    }),
    "metro lineal",
  );
  assert.equal(
    getSaleItemQuantityTooltip({
      quantity: 7,
      product_kind: "bulk",
      measure_unit_code: "kg",
      sale_unit_label: "kg",
    }),
    undefined,
  );
});
