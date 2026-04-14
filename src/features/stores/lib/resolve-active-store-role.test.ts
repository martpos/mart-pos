import test from "node:test";
import assert from "node:assert/strict";
import { resolveActiveStoreRole } from "./resolve-active-store-role.ts";

test("resolveActiveStoreRole prioritizes the active store role", () => {
  const role = resolveActiveStoreRole("cashier", ["owner"]);

  assert.equal(role, "cashier");
});

test("resolveActiveStoreRole falls back to the only available store role", () => {
  const role = resolveActiveStoreRole(null, ["admin"]);

  assert.equal(role, "admin");
});

test("resolveActiveStoreRole avoids guessing when there are multiple stores", () => {
  const role = resolveActiveStoreRole(null, ["owner", "cashier"]);

  assert.equal(role, null);
});

test("resolveActiveStoreRole rejects invalid roles", () => {
  const role = resolveActiveStoreRole("super-admin", ["owner"]);

  assert.equal(role, "owner");
});
