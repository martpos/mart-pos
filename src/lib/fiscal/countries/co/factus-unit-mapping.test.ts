import test from "node:test";
import assert from "node:assert/strict";

import {
  getFactusUnitMapping,
  normalizeFactusItemUnits,
  normalizeFactusPayloadUnits,
} from "./factus-unit-mapping.ts";

test("maps grams to kilograms and adjusts quantity and price", () => {
  const normalized = normalizeFactusItemUnits({
    quantity: 500,
    price: 12,
    measure_unit_code: "g" as const,
  });

  assert.equal(normalized.quantity, 0.5);
  assert.equal(normalized.price, 12000);
  assert.equal(normalized.unit_measure_code, "KGM");
});

test("maps milliliters to liters and rounds to Factus precision", () => {
  const normalized = normalizeFactusItemUnits({
    quantity: 375,
    price: 1.3333,
    measure_unit_code: "ml" as const,
  });

  assert.equal(normalized.quantity, 0.38);
  assert.equal(normalized.price, 1333.3);
  assert.equal(normalized.unit_measure_code, "LTR");
});

test("keeps direct Factus-compatible units unchanged except for unit_measure_code", () => {
  const normalized = normalizeFactusItemUnits({
    quantity: 2,
    price: 4500,
    measure_unit_code: "kg" as const,
  });

  assert.equal(normalized.quantity, 2);
  assert.equal(normalized.price, 4500);
  assert.equal(normalized.unit_measure_code, "KGM");
});

test("returns null mapping for unsupported or empty measure units", () => {
  assert.equal(getFactusUnitMapping(undefined), null);
  assert.equal(getFactusUnitMapping(null), null);
  assert.equal(getFactusUnitMapping("box"), null);
});

test("normalizes all payload items that include Mart POS measure units", () => {
  const payload = normalizeFactusPayloadUnits({
    items: [
      { quantity: 250, price: 9, measure_unit_code: "g" as const },
      { quantity: 1, price: 5000, measure_unit_code: "unit" as const },
      { quantity: 2, price: 1000 },
    ],
  });

  assert.deepEqual(payload.items, [
    {
      quantity: 0.25,
      price: 9000,
      measure_unit_code: "g",
      unit_measure_code: "KGM",
      unit_measure_id: 414,
    },
    {
      quantity: 1,
      price: 5000,
      measure_unit_code: "unit",
      unit_measure_code: "94",
      unit_measure_id: 70,
    },
    {
      quantity: 2,
      price: 1000,
    },
  ]);
});
