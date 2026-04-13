const REDACTED = "[REDACTED]";

const SENSITIVE_KEY_PATTERNS = [
  /pin/i,
  /password/i,
  /secret/i,
  /token/i,
  /authorization/i,
  /cookie/i,
  /signature/i,
  /api[-_]?key/i,
  /service[-_]?role/i,
];

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    Object.getPrototypeOf(value) === Object.prototype
  );
}

function shouldRedactKey(key: string) {
  return SENSITIVE_KEY_PATTERNS.some((pattern) => pattern.test(key));
}

export function redactSensitiveData(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => redactSensitiveData(item));
  }

  if (value instanceof Error) {
    return {
      name: value.name,
      message: value.message,
      stack: value.stack,
    };
  }

  if (!isPlainObject(value)) {
    return value;
  }

  return Object.fromEntries(
    Object.entries(value).map(([key, nestedValue]) => [
      key,
      shouldRedactKey(key) ? REDACTED : redactSensitiveData(nestedValue),
    ]),
  );
}

function logWithLevel(
  level: "info" | "warn" | "error",
  scope: string,
  message: string,
  metadata?: Record<string, unknown>,
) {
  const logger = console[level];
  if (!metadata || Object.keys(metadata).length === 0) {
    logger(`[${scope}] ${message}`);
    return;
  }

  logger(`[${scope}] ${message}`, redactSensitiveData(metadata));
}

export const appLogger = {
  info(scope: string, message: string, metadata?: Record<string, unknown>) {
    logWithLevel("info", scope, message, metadata);
  },
  warn(scope: string, message: string, metadata?: Record<string, unknown>) {
    logWithLevel("warn", scope, message, metadata);
  },
  error(scope: string, message: string, metadata?: Record<string, unknown>) {
    logWithLevel("error", scope, message, metadata);
  },
};
