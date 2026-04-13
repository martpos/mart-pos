import test from "node:test";
import assert from "node:assert/strict";
import {
  createStoredEmployeeSessionReference,
  parseStoredEmployeeSessionReference,
  serializeStoredEmployeeSessionReference,
} from "./employee-session.ts";

test("createStoredEmployeeSessionReference creates an expiring minimal session reference", () => {
  const now = new Date("2026-04-12T10:00:00.000Z");

  const session = createStoredEmployeeSessionReference(
    {
      employee_id: "emp-123",
      store_id: "store-456",
    },
    now,
  );

  assert.deepEqual(session, {
    version: 1,
    employee_id: "emp-123",
    store_id: "store-456",
    issued_at: "2026-04-12T10:00:00.000Z",
    expires_at: "2026-04-12T22:00:00.000Z",
  });
});

test("parseStoredEmployeeSessionReference rejects expired sessions", () => {
  const raw = JSON.stringify({
    version: 1,
    employee_id: "emp-123",
    store_id: "store-456",
    issued_at: "2026-04-12T10:00:00.000Z",
    expires_at: "2026-04-12T22:00:00.000Z",
  });

  const result = parseStoredEmployeeSessionReference(
    raw,
    new Date("2026-04-12T22:00:00.000Z"),
  );

  assert.equal(result.data, null);
  assert.equal(result.error, "POS_SESSION_EXPIRED");
});

test("parseStoredEmployeeSessionReference round-trips a valid session", () => {
  const raw = serializeStoredEmployeeSessionReference(
    createStoredEmployeeSessionReference(
      {
        employee_id: "emp-123",
        store_id: "store-456",
      },
      new Date("2026-04-12T10:00:00.000Z"),
    ),
  );

  const result = parseStoredEmployeeSessionReference(
    raw,
    new Date("2026-04-12T15:00:00.000Z"),
  );

  assert.equal(result.error, null);
  assert.deepEqual(result.data, {
    version: 1,
    employee_id: "emp-123",
    store_id: "store-456",
    issued_at: "2026-04-12T10:00:00.000Z",
    expires_at: "2026-04-12T22:00:00.000Z",
  });
});

test("parseStoredEmployeeSessionReference rejects malformed payloads", () => {
  const result = parseStoredEmployeeSessionReference("{\"version\":1}");

  assert.equal(result.data, null);
  assert.equal(result.error, "POS_SESSION_INVALID");
});
