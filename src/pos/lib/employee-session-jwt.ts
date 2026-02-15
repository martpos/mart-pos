import type { PosEmployeeSessionPayload } from "@/pos/types/employee-session";

const ISSUER = "martpos";
const EXPIRATION_SECONDS = 60 * 60 * 12;

interface JwtClaims extends PosEmployeeSessionPayload {
  iss: string;
  iat: number;
  exp: number;
}

function getClientSecret() {
  return (
    process.env.NEXT_PUBLIC_POS_EMPLOYEE_SESSION_SECRET ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    null
  );
}

function toBase64Url(input: string) {
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });

  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(input: string) {
  const base64 = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);

  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }

  return new TextDecoder().decode(bytes);
}

async function signHmacSHA256(input: string, secret: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );

  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(input),
  );

  const bytes = new Uint8Array(signature);
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });

  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let result = 0;

  for (let i = 0; i < a.length; i += 1) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }

  return result === 0;
}

export async function createEmployeeSessionToken(payload: PosEmployeeSessionPayload) {
  if (typeof window === "undefined") {
    return { token: null, error: "POS_SESSION_CLIENT_ONLY" };
  }

  const secret = getClientSecret();
  if (!secret) {
    return { token: null, error: "POS_SESSION_SECRET_MISSING" };
  }

  const now = Math.floor(Date.now() / 1000);
  const claims: JwtClaims = {
    ...payload,
    iss: ISSUER,
    iat: now,
    exp: now + EXPIRATION_SECONDS,
  };

  const encodedHeader = toBase64Url(
    JSON.stringify({ alg: "HS256", typ: "JWT" }),
  );
  const encodedPayload = toBase64Url(JSON.stringify(claims));
  const dataToSign = `${encodedHeader}.${encodedPayload}`;
  const signature = await signHmacSHA256(dataToSign, secret);

  return {
    token: `${dataToSign}.${signature}`,
    error: null,
  };
}

export async function verifyEmployeeSessionToken(token: string) {
  if (typeof window === "undefined") {
    return { data: null, error: "POS_SESSION_CLIENT_ONLY" };
  }

  const secret = getClientSecret();
  if (!secret) {
    return { data: null, error: "POS_SESSION_SECRET_MISSING" };
  }

  const parts = token.split(".");
  if (parts.length !== 3) {
    return { data: null, error: "POS_SESSION_INVALID" };
  }

  const [encodedHeader, encodedPayload, signature] = parts;

  try {
    const headerRaw = fromBase64Url(encodedHeader);
    const header = JSON.parse(headerRaw) as { alg?: string; typ?: string };

    if (header.alg !== "HS256" || header.typ !== "JWT") {
      return { data: null, error: "POS_SESSION_INVALID" };
    }

    const expectedSignature = await signHmacSHA256(
      `${encodedHeader}.${encodedPayload}`,
      secret,
    );

    if (!safeEqual(expectedSignature, signature)) {
      return { data: null, error: "POS_SESSION_INVALID" };
    }

    const payloadRaw = fromBase64Url(encodedPayload);
    const payload = JSON.parse(payloadRaw) as JwtClaims;

    if (payload.iss !== ISSUER) {
      return { data: null, error: "POS_SESSION_INVALID" };
    }

    const now = Math.floor(Date.now() / 1000);
    if (!payload.exp || now >= payload.exp) {
      return { data: null, error: "POS_SESSION_EXPIRED" };
    }

    const data: PosEmployeeSessionPayload = {
      employee_id: payload.employee_id,
      store_id: payload.store_id,
      role: payload.role,
      full_name: payload.full_name,
      internal_id: payload.internal_id,
      pin_hash: payload.pin_hash,
      requieres_pin_cash_register: !!payload.requieres_pin_cash_register,
    };

    return { data, error: null };
  } catch {
    return { data: null, error: "POS_SESSION_INVALID" };
  }
}
