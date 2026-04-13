import test from "node:test";
import assert from "node:assert/strict";
import {
  validateCashSessionInput,
  validateCreateSaleInput,
  validateUpdateSaleStatusInput,
} from "./action-guards.ts";

test("validateCreateSaleInput rejects empty item lists", () => {
  const error = validateCreateSaleInput({
    storeId: "store-1",
    environment: "production",
    employeeId: "emp-1",
    items: [],
    amount: 100,
    moneyReceived: 100,
    changeAmount: 0,
    method: "cash",
    invoiceId: 1,
  });

  assert.equal(error?.code, "BAD_REQUEST");
});

test("validateCreateSaleInput accepts a valid sale payload", () => {
  const error = validateCreateSaleInput({
    storeId: "store-1",
    environment: "production",
    employeeId: "emp-1",
    items: [
      {
        product_id: "prod-1",
        qty: 1,
        unit_price: 100,
        discount: 0,
        tax: 19,
        name: "Producto",
      },
    ],
    amount: 119,
    moneyReceived: 200,
    changeAmount: 81,
    method: "cash",
    invoiceId: 1,
  });

  assert.equal(error, null);
});

test("validateCashSessionInput rejects missing actor employee", () => {
  const error = validateCashSessionInput({
    actorEmployeeId: "",
    environment: "production",
    amount: 50,
    entityId: "cash-1",
  });

  assert.equal(error?.code, "BAD_REQUEST");
});

test("validateUpdateSaleStatusInput rejects invalid payloads", () => {
  const error = validateUpdateSaleStatusInput({
    storeId: "",
    saleId: "",
    cashRegisterId: "",
    newStatus: "canceled",
  });

  assert.equal(error?.code, "BAD_REQUEST");
});
