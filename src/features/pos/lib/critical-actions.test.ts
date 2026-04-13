import test from "node:test";
import assert from "node:assert/strict";
import {
  executeCashSessionMutation,
  executeCreateSale,
  executeUpdateSaleStatus,
} from "./critical-actions.ts";

test("executeCreateSale short-circuits on invalid input", async () => {
  const result = await executeCreateSale(
    {
      storeId: "",
      environment: "production",
      sessionId: null,
      employeeId: "",
      items: [],
      method: "cash",
      amount: 0,
      invoiceId: 0,
      moneyReceived: null,
      saleDate: null,
      isOffline: false,
      changeAmount: 0,
    },
    {
      createSaleRpc: async () => {
        throw new Error("should not be called");
      },
    },
  );

  assert.equal(result.error?.code, "BAD_REQUEST");
});

test("executeCreateSale triggers fiscal auto-submit only when eligible", async () => {
  const calls: string[] = [];
  const result = await executeCreateSale(
    {
      storeId: "store-1",
      environment: "production",
      sessionId: "session-1",
      employeeId: "emp-1",
      customerId: "customer-1",
      items: [
        {
          product_id: "prod-1",
          qty: 1,
          unit_price: 100,
          discount: 0,
          tax: 0,
          name: "Producto",
        },
      ],
      method: "cash",
      amount: 100,
      invoiceId: 1,
      moneyReceived: 100,
      saleDate: null,
      isOffline: false,
      changeAmount: 0,
    },
    {
      shouldAutoSubmitFiscal: true,
      createSaleRpc: async () => ({
        data: { sale_id: "123e4567-e89b-12d3-a456-426614174000" },
        error: null,
      }),
      autoSubmitFiscal: async ({ saleId }) => {
        calls.push(saleId);
      },
    },
  );

  assert.equal(result.error, null);
  assert.deepEqual(calls, ["123e4567-e89b-12d3-a456-426614174000"]);
});

test("executeCashSessionMutation returns operational error on thrown RPC", async () => {
  const result = await executeCashSessionMutation(
    {
      entityId: "cash-1",
      amount: 50,
      pin: "1234",
      actorEmployeeId: "emp-1",
      environment: "production",
    },
    {
      payloadKey: "p_cash_register_id",
      errorCode: "OPEN_CASH_SESSION_FAILED",
      errorMessage: "No pudimos abrir la caja. Intenta de nuevo.",
      rpc: async () => {
        throw new Error("db down");
      },
    },
  );

  assert.equal(result.error?.code, "OPEN_CASH_SESSION_FAILED");
});

test("executeUpdateSaleStatus maps rpc errors to user-facing strings", async () => {
  const result = await executeUpdateSaleStatus(
    {
      storeId: "store-1",
      saleId: "sale-1",
      newStatus: "canceled",
      cashRegisterId: "cash-1",
      pin: null,
    },
    {
      rpc: async () => ({
        data: null,
        error: {
          name: "PostgrestError",
          code: "FAIL",
          message: "denied",
          details: "",
          hint: "",
        },
      }),
    },
  );

  assert.equal(result.error, "denied");
});
