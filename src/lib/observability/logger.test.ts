import test from "node:test";
import assert from "node:assert/strict";
import { redactSensitiveData } from "./logger.ts";

test("redactSensitiveData redacts sensitive keys recursively", () => {
  const redacted = redactSensitiveData({
    pin: "1234",
    nested: {
      accessToken: "secret-token",
      keep: "value",
    },
    list: [{ password: "abc" }],
  });

  assert.deepEqual(redacted, {
    pin: "[REDACTED]",
    nested: {
      accessToken: "[REDACTED]",
      keep: "value",
    },
    list: [{ password: "[REDACTED]" }],
  });
});

test("redactSensitiveData preserves non-sensitive values", () => {
  const redacted = redactSensitiveData({
    employeeId: "emp-123",
    storeId: "store-456",
    amount: 99,
  });

  assert.deepEqual(redacted, {
    employeeId: "emp-123",
    storeId: "store-456",
    amount: 99,
  });
});
