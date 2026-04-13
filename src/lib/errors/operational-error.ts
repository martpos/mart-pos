import type { PostgrestError } from "@supabase/supabase-js";

export function createOperationalPostgrestError(
  code: string,
  message: string,
  options?: {
    details?: string;
    hint?: string;
  },
): PostgrestError {
  return {
    name: "PostgrestError",
    code,
    message,
    details: options?.details ?? "",
    hint: options?.hint ?? "",
  };
}

export function toOperationalPostgrestError(
  error: unknown,
  fallback: {
    code: string;
    message: string;
    details?: string;
    hint?: string;
  },
): PostgrestError {
  if (
    error &&
    typeof error === "object" &&
    "code" in error &&
    "message" in error &&
    typeof (error as { code?: unknown }).code === "string" &&
    typeof (error as { message?: unknown }).message === "string"
  ) {
    return {
      name:
        typeof (error as { name?: unknown }).name === "string"
          ? ((error as { name?: string }).name ?? "PostgrestError")
          : "PostgrestError",
      code: (error as PostgrestError).code,
      message: (error as PostgrestError).message,
      details:
        typeof (error as { details?: unknown }).details === "string"
          ? ((error as { details?: string }).details ?? "")
          : "",
      hint:
        typeof (error as { hint?: unknown }).hint === "string"
          ? ((error as { hint?: string }).hint ?? "")
          : "",
    };
  }

  return createOperationalPostgrestError(fallback.code, fallback.message, {
    details: fallback.details,
    hint: fallback.hint,
  });
}
