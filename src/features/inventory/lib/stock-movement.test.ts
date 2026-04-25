import test from "node:test";
import assert from "node:assert/strict";

import {
  formatStockQuantityInput,
  parseStockQuantityInput,
} from "./stock-movement.ts";

test("parseStockQuantityInput treats unit inputs as whole numbers only", () => {
  assert.equal(
    parseStockQuantityInput("9,000", {
      measureUnitCode: "unit",
      quantityStep: 1,
      decimalSeparator: ",",
      thousandSeparator: ".",
      explicitDecimal: true,
    }),
    9000,
  );

  assert.equal(
    parseStockQuantityInput("9.000", {
      measureUnitCode: "unit",
      quantityStep: 1,
      decimalSeparator: ".",
      thousandSeparator: ",",
      explicitDecimal: true,
    }),
    9000,
  );
});

test("formatStockQuantityInput normalizes unit inputs as grouped integers", () => {
  assert.equal(
    formatStockQuantityInput("9,000", {
      measureUnitCode: "unit",
      decimalSeparator: ",",
      thousandSeparator: ".",
      explicitDecimal: true,
    }),
    "9.000",
  );

  assert.equal(
    formatStockQuantityInput("9.000", {
      measureUnitCode: "unit",
      decimalSeparator: ".",
      thousandSeparator: ",",
      explicitDecimal: true,
    }),
    "9,000",
  );
});
