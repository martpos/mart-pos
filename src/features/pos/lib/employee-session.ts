export interface StoredEmployeeSessionReference {
  version: 1;
  employee_id: string;
  store_id: string;
  issued_at: string;
  expires_at: string;
}

const EMPLOYEE_SESSION_TTL_MS = 12 * 60 * 60 * 1000;

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function createStoredEmployeeSessionReference(
  input: Pick<StoredEmployeeSessionReference, "employee_id" | "store_id">,
  now = new Date(),
): StoredEmployeeSessionReference {
  const issuedAt = now.toISOString();
  const expiresAt = new Date(now.getTime() + EMPLOYEE_SESSION_TTL_MS).toISOString();

  return {
    version: 1,
    employee_id: input.employee_id,
    store_id: input.store_id,
    issued_at: issuedAt,
    expires_at: expiresAt,
  };
}

export function serializeStoredEmployeeSessionReference(
  input: StoredEmployeeSessionReference,
) {
  return JSON.stringify(input);
}

export function parseStoredEmployeeSessionReference(
  raw: string,
  now = new Date(),
): { data: StoredEmployeeSessionReference | null; error: string | null } {
  try {
    const parsed = JSON.parse(raw) as Partial<StoredEmployeeSessionReference>;

    if (parsed.version !== 1) {
      return { data: null, error: "POS_SESSION_INVALID" };
    }

    if (
      !isNonEmptyString(parsed.employee_id) ||
      !isNonEmptyString(parsed.store_id) ||
      !isNonEmptyString(parsed.issued_at) ||
      !isNonEmptyString(parsed.expires_at)
    ) {
      return { data: null, error: "POS_SESSION_INVALID" };
    }

    const issuedAt = new Date(parsed.issued_at);
    const expiresAt = new Date(parsed.expires_at);

    if (
      Number.isNaN(issuedAt.getTime()) ||
      Number.isNaN(expiresAt.getTime()) ||
      issuedAt.getTime() >= expiresAt.getTime()
    ) {
      return { data: null, error: "POS_SESSION_INVALID" };
    }

    if (now.getTime() >= expiresAt.getTime()) {
      return { data: null, error: "POS_SESSION_EXPIRED" };
    }

    return {
      data: {
        version: 1,
        employee_id: parsed.employee_id,
        store_id: parsed.store_id,
        issued_at: issuedAt.toISOString(),
        expires_at: expiresAt.toISOString(),
      },
      error: null,
    };
  } catch {
    return { data: null, error: "POS_SESSION_INVALID" };
  }
}
