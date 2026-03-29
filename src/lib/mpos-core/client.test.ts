import test from "node:test";
import assert from "node:assert/strict";
import { MposCoreError, createMposCoreClient } from "./client.ts";
import {
  autoPairMposCoreBridge,
  exchangeMposCorePairingCode,
} from "./pairing.ts";
import type { ReceiptDocumentPayload } from "./types.ts";

test("checkBridgeHealth returns bridge payload when available", async () => {
  const calls: Array<{ input: string; init?: RequestInit }> = [];
  const client = createMposCoreClient({
    baseUrl: "http://127.0.0.1:45123",
    token: "dev-token",
    fetchImpl: async (input, init) => {
      calls.push({ input: String(input), init });
      return new Response(JSON.stringify({ ok: true, status: "ok" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    },
  });

  const response = await client.checkBridgeHealth();

  assert.equal(response.ok, true);
  assert.equal(calls[0]?.input, "http://127.0.0.1:45123/api/v1/health");
  assert.equal(
    new Headers(calls[0]?.init?.headers).get("x-mpos-core-token"),
    null,
  );
  assert.equal(
    new Headers(calls[0]?.init?.headers).get("Origin"),
    "http://localhost:3000",
  );
});

test("checkBridgeHealth throws bridge_unavailable when loopback is down", async () => {
  const client = createMposCoreClient({
    fetchImpl: async () => {
      throw new TypeError("fetch failed");
    },
  });

  await assert.rejects(
    () => client.checkBridgeHealth(),
    (error: unknown) => {
      assert.ok(error instanceof MposCoreError);
      assert.equal(error.code, "bridge_unavailable");
      return true;
    },
  );
});

test("getBridgePrinters throws auth_invalid on invalid token", async () => {
  const client = createMposCoreClient({
    token: "invalid-token",
    tokenHeader: "x-mpos-core-token",
    fetchImpl: async () =>
      new Response(JSON.stringify({ message: "invalid token" }), {
        status: 401,
        headers: { "content-type": "application/json" },
      }),
  });

  await assert.rejects(
    () => client.getBridgePrinters(),
    (error: unknown) => {
      assert.ok(error instanceof MposCoreError);
      assert.equal(error.code, "auth_invalid");
      return true;
    },
  );
});

test("getBridgePrinters returns normalized printers list", async () => {
  const client = createMposCoreClient({
    token: "bridge-token",
    tokenHeader: "x-mpos-core-token",
    fetchImpl: async () =>
      new Response(
        JSON.stringify({
          printers: [
            {
              id: "printer-1",
              name: "Epson TM-T20III",
              type: "thermal",
              vendor_id: "0x04b8",
              product_id: "0x0e28",
            },
          ],
        }),
        {
          status: 200,
          headers: { "content-type": "application/json" },
        },
      ),
  });

  const printers = await client.getBridgePrinters();

  assert.equal(printers.length, 1);
  assert.equal(printers[0]?.id, "printer-1");
  assert.equal(printers[0]?.vendorId, "0x04b8");
});

test("autoPairMposCoreBridge exchanges an active pairing session", async () => {
  const calls: string[] = [];
  const credentials = await autoPairMposCoreBridge({
    bridgeUrl: "http://127.0.0.1:45123",
    origin: "http://localhost:3000",
    fetchImpl: async (input, init) => {
      calls.push(String(input));

      if (String(input).endsWith("/api/v1/pairing/status")) {
        return new Response(
          JSON.stringify({
            active: true,
            code: "PAIR-123",
          }),
          {
            status: 200,
            headers: { "content-type": "application/json" },
          },
        );
      }

      if (String(input).endsWith("/api/v1/pairing/exchange")) {
        const body = JSON.parse(String(init?.body));
        assert.equal(body.code, "PAIR-123");
        assert.equal(body.origin, "http://localhost:3000");

        return new Response(
          JSON.stringify({
            token: "bridge-token",
            tokenHeader: "x-mpos-core-token",
            allowedOrigin: "http://localhost:3000",
            originAllowed: true,
          }),
          {
            status: 200,
            headers: { "content-type": "application/json" },
          },
        );
      }

      return new Response(JSON.stringify({ printers: [] }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    },
  });

  assert.deepEqual(calls, [
    "http://127.0.0.1:45123/api/v1/pairing/status",
    "http://127.0.0.1:45123/api/v1/pairing/exchange",
    "http://127.0.0.1:45123/api/v1/printers",
  ]);
  assert.equal(credentials.token, "bridge-token");
  assert.equal(credentials.tokenHeader, "x-mpos-core-token");
});

test("exchangeMposCorePairingCode supports manual pairing and validates credentials", async () => {
  const calls: string[] = [];
  const credentials = await exchangeMposCorePairingCode({
    bridgeUrl: "http://127.0.0.1:45123",
    code: "PAIR-MANUAL",
    origin: "http://localhost:3000",
    fetchImpl: async (input, init) => {
      calls.push(String(input));

      if (String(input).endsWith("/api/v1/pairing/exchange")) {
        const body = JSON.parse(String(init?.body));
        assert.equal(body.code, "PAIR-MANUAL");
        assert.equal(body.origin, "http://localhost:3000");

        return new Response(
          JSON.stringify({
            token: "bridge-token-manual",
            tokenHeader: "x-bridge-session",
            allowedOrigin: "http://localhost:3000",
            originAllowed: true,
          }),
          {
            status: 200,
            headers: { "content-type": "application/json" },
          },
        );
      }

      return new Response(JSON.stringify({ printers: [] }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    },
  });

  assert.deepEqual(calls, [
    "http://127.0.0.1:45123/api/v1/pairing/exchange",
    "http://127.0.0.1:45123/api/v1/printers",
  ]);
  assert.equal(credentials.token, "bridge-token-manual");
  assert.equal(credentials.tokenHeader, "x-bridge-session");
});

test("autoPairMposCoreBridge accepts snake_case pairing payloads", async () => {
  const credentials = await autoPairMposCoreBridge({
    bridgeUrl: "http://127.0.0.1:45123",
    origin: "http://localhost:3000",
    fetchImpl: async (input) => {
      if (String(input).endsWith("/api/v1/pairing/status")) {
        return new Response(
          JSON.stringify({
            active: true,
            code: "PAIR-456",
          }),
          {
            status: 200,
            headers: { "content-type": "application/json" },
          },
        );
      }

      if (String(input).endsWith("/api/v1/pairing/exchange")) {
        return new Response(
          JSON.stringify({
            token: "bridge-token-2",
            token_header: "x-mpos-core-token",
            allowed_origin: "http://localhost:3000",
            origin_allowed: true,
          }),
          {
            status: 200,
            headers: { "content-type": "application/json" },
          },
        );
      }

      return new Response(JSON.stringify({ printers: [] }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    },
  });

  assert.equal(credentials.token, "bridge-token-2");
  assert.equal(credentials.tokenHeader, "x-mpos-core-token");
  assert.equal(credentials.allowedOrigin, "http://localhost:3000");
  assert.equal(credentials.originAllowed, true);
});

test("autoPairMposCoreBridge fails if exchanged credentials cannot access protected routes", async () => {
  await assert.rejects(
    () =>
      autoPairMposCoreBridge({
        bridgeUrl: "http://127.0.0.1:45123",
        origin: "http://localhost:3000",
        fetchImpl: async (input) => {
          if (String(input).endsWith("/api/v1/pairing/status")) {
            return new Response(
              JSON.stringify({ active: true, code: "PAIR-789" }),
              {
                status: 200,
                headers: { "content-type": "application/json" },
              },
            );
          }

          if (String(input).endsWith("/api/v1/pairing/exchange")) {
            return new Response(
              JSON.stringify({
                token: "bad-token",
                tokenHeader: "x-mpos-core-token",
              }),
              {
                status: 200,
                headers: { "content-type": "application/json" },
              },
            );
          }

          return new Response(JSON.stringify({ message: "invalid token" }), {
            status: 401,
            headers: { "content-type": "application/json" },
          });
        },
      }),
    (error: unknown) => {
      assert.ok(error instanceof MposCoreError);
      assert.equal(error.code, "auth_invalid");
      return true;
    },
  );
});

test("autoPairMposCoreBridge throws pairing_expired when no active code exists", async () => {
  await assert.rejects(
    () =>
      autoPairMposCoreBridge({
        bridgeUrl: "http://127.0.0.1:45123",
        fetchImpl: async () =>
          new Response(
            JSON.stringify({
              active: false,
              code: null,
            }),
            {
              status: 200,
              headers: { "content-type": "application/json" },
            },
          ),
      }),
    (error: unknown) => {
      assert.ok(error instanceof MposCoreError);
      assert.equal(error.code, "pairing_expired");
      return true;
    },
  );
});

test("exchangePairingCode surfaces the real bridge message on 400", async () => {
  const client = createMposCoreClient({
    baseUrl: "http://127.0.0.1:45123",
    fetchImpl: async () =>
      new Response(
        JSON.stringify({ message: "Pairing code already consumed" }),
        {
          status: 400,
          headers: { "content-type": "application/json" },
        },
      ),
  });

  await assert.rejects(
    () =>
      client.exchangePairingCode({
        code: "PAIR-EXPIRED",
        origin: "http://localhost:3000",
      }),
    (error: unknown) => {
      assert.ok(error instanceof MposCoreError);
      assert.equal(error.code, "unexpected_response");
      assert.equal(error.message, "Pairing code already consumed");
      return true;
    },
  );
});

test("protected routes are not executed without a valid bridge session", async () => {
  let fetchCalls = 0;
  const client = createMposCoreClient({
    baseUrl: "http://127.0.0.1:45123",
    fetchImpl: async () => {
      fetchCalls += 1;
      return new Response(JSON.stringify({ printers: [] }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    },
  });

  await assert.rejects(
    () => client.getBridgePrinters(),
    (error: unknown) => {
      assert.ok(error instanceof MposCoreError);
      assert.equal(error.code, "auth_invalid");
      return true;
    },
  );

  assert.equal(fetchCalls, 0);
});

test("protected routes send the dynamic token header when a valid bridge session exists", async () => {
  const calls: Array<{ input: string; init?: RequestInit }> = [];
  const client = createMposCoreClient({
    baseUrl: "http://127.0.0.1:45123",
    token: "bridge-token-valid",
    tokenHeader: "x-bridge-session",
    fetchImpl: async (input, init) => {
      calls.push({ input: String(input), init });
      return new Response(JSON.stringify({ printers: [] }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    },
  });

  await client.getBridgePrinters();

  assert.equal(calls[0]?.input, "http://127.0.0.1:45123/api/v1/printers");
  assert.equal(
    new Headers(calls[0]?.init?.headers).get("x-bridge-session"),
    "bridge-token-valid",
  );
});

test("getBridgePrinters invalidates auth state on token rejection", async () => {
  let authInvalidated = false;
  const client = createMposCoreClient({
    token: "expired-token",
    tokenHeader: "x-mpos-core-token",
    onAuthInvalid: () => {
      authInvalidated = true;
    },
    fetchImpl: async () =>
      new Response(JSON.stringify({ message: "invalid token" }), {
        status: 401,
        headers: { "content-type": "application/json" },
      }),
  });

  await assert.rejects(
    () => client.getBridgePrinters(),
    (error: unknown) => {
      assert.ok(error instanceof MposCoreError);
      assert.equal(error.code, "auth_invalid");
      return true;
    },
  );

  assert.equal(authInvalidated, true);
});

test("printBridgeReceipt posts a real receipt document", async () => {
  const calls: Array<{ input: string; init?: RequestInit }> = [];
  const payload: ReceiptDocumentPayload = {
    printerId: "printer-1",
    document: {
      type: "receipt",
      paperWidthMm: 80,
      contentBlocks: [
        {
          type: "text",
          value: "Mart POS",
          align: "center",
          bold: true,
        },
        {
          type: "item",
          name: "Cafe",
          qty: 2,
          unitPrice: "$2,500.00",
          total: "$5,000.00",
        },
        {
          type: "totals",
          subtotal_label: "Subtotal",
          subtotal: "$5,000.00",
          tax_label: "Tax",
          tax: "$950.00",
          grand_total_label: "Total",
          grand_total: "$5,950.00",
        },
        {
          type: "cut",
        },
      ],
    },
  };

  const client = createMposCoreClient({
    token: "bridge-token",
    tokenHeader: "x-mpos-core-token",
    fetchImpl: async (input, init) => {
      calls.push({ input: String(input), init });
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    },
  });

  await client.printBridgeReceipt(payload);

  assert.equal(calls[0]?.input, "http://127.0.0.1:45123/api/v1/print/receipt");
  assert.equal(calls[0]?.init?.method, "POST");

  const body = JSON.parse(String(calls[0]?.init?.body));
  assert.equal(body.printerId, "printer-1");
  assert.equal(body.document.type, "receipt");
  assert.equal(body.document.paperWidthMm, 80);
  assert.equal(body.document.contentBlocks[1].unitPrice, "$2,500.00");
  assert.equal(body.document.contentBlocks[2].subtotal_label, "Subtotal");
  assert.equal(body.document.contentBlocks[2].tax_label, "Tax");
  assert.equal(body.document.contentBlocks[2].grand_total_label, "Total");
  assert.equal(body.document.contentBlocks[2].grand_total, "$5,950.00");
  assert.equal(body.document.contentBlocks[3].type, "cut");
});
