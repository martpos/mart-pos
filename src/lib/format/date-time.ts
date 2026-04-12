import { POS_COUNTRY_CONFIG } from "@/lib/geo/country-config";

/**
 * Date formatting utilities for Mart POS.
 *
 * GOLDEN RULE
 * ───────────
 * Every date shown to the user MUST go through these functions.
 * Never use `new Date().toLocaleString()`, `toLocaleDateString()`, or
 * `toLocaleTimeString()` directly — they ignore the store's timezone and locale.
 *
 * WHEN TO USE THIS FILE DIRECTLY
 * ────────────────────────────────
 * Only when React hooks are not available:
 *   - Server Actions  ("use server")
 *   - PDF generation  (pdf-lib, even if client-side but outside components)
 *   - Email templates (Resend)
 *   - Pure utility helpers
 *
 * Import the functions and pass locale/timezone explicitly:
 *
 *   import { formatDateTime, formatDateOnly } from "@/lib/format/date-time";
 *
 *   formatDateTime(issuedAt, { locale: "es-CO", timeZone: "America/Bogota" })
 *   formatDateOnly(createdAt, { locale: input.locale, timeZone: input.timeZone })
 *
 * WHEN TO USE THE HOOK INSTEAD
 * ─────────────────────────────
 * In every "use client" component. The hook reads locale and timezone from
 * the active store automatically — no manual wiring needed.
 *
 *   import { useStoreDateFormatter } from "@features/stores";
 *   // see: src/features/stores/hooks/use-store-date-formatter.ts
 *
 *   const { formatDateTime, formatDateOnly, formatTimeOnly } = useStoreDateFormatter();
 *
 * TIMEZONE MODEL
 * ──────────────
 * Different entities require different timezone sources:
 *
 *   Sales / Electronic invoices
 *     → use sale_timezone (stored at the moment the sale was created).
 *       Falls back to store.timezone if null.
 *       Rationale: a sale is a historical fiscal event — its timestamp must
 *       not shift if the store reconfigures its timezone later, and offline
 *       sales may be created on a device with a different timezone.
 *
 *   Cash sessions / Stock movements  (pending DB column)
 *     → ideally store their own timezone snapshot at creation time
 *       (session_timezone, movement_timezone). Until those columns exist,
 *       fall back to store.timezone.
 *
 *   Products / Employees / Other admin records
 *     → use store.timezone. The exact hour of updated_at / created_at is
 *       audit metadata, not a business-critical event, so the store's
 *       current timezone is acceptable.
 *
 * DEFAULT OUTPUT (no extra options)
 * ──────────────────────────────────
 *   formatDateTime  → date + time  "Apr 12, 2026, 2:30 PM"
 *   formatDateOnly  → date only    "Apr 12, 2026"
 *   formatTimeOnly  → time only    "2:30 PM"
 *
 * Output language and format adapt to the resolved locale.
 * Null / undefined / invalid values return "—" by default.
 */

type DateInput = string | number | Date | null | undefined;

type SharedDateFormatOptions = Omit<Intl.DateTimeFormatOptions, "timeZone"> & {
  fallback?: string;
  countryCode?: string | null;
  locale?: string | null;
  timeZone?: string | null;
};

const DEFAULT_LOCALE = "es";
const DEFAULT_TIME_ZONE = "UTC";
const DEFAULT_FALLBACK = "—";

function resolveLocale(locale?: string | null, countryCode?: string | null) {
  const localeCandidate = locale?.trim();
  if (localeCandidate) return localeCandidate;

  const countryLocale =
    POS_COUNTRY_CONFIG[String(countryCode ?? "").toUpperCase()]?.locale;
  if (countryLocale) return countryLocale;

  return DEFAULT_LOCALE;
}

function resolveTimeZone(timeZone?: string | null) {
  const candidate = timeZone?.trim();
  if (!candidate) return DEFAULT_TIME_ZONE;

  try {
    new Intl.DateTimeFormat(DEFAULT_LOCALE, { timeZone: candidate }).format(
      new Date(),
    );
    return candidate;
  } catch {
    return DEFAULT_TIME_ZONE;
  }
}

function normalizeDate(value: DateInput) {
  if (value === null || value === undefined || value === "") return null;

  const parsed = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;

  return parsed;
}

/** Date + time. Example: "Apr 12, 2026, 2:30 PM" */
export function formatDateTime(
  value: DateInput,
  {
    fallback = DEFAULT_FALLBACK,
    countryCode,
    locale,
    timeZone,
    hour12 = true,
    year,
    month,
    day,
    weekday,
    era,
    hour,
    minute,
    second,
    dayPeriod,
    dateStyle,
    timeStyle,
    ...options
  }: SharedDateFormatOptions = {},
) {
  const date = normalizeDate(value);
  if (!date) return fallback;

  return new Intl.DateTimeFormat(resolveLocale(locale, countryCode), {
    hour12,
    year: year ?? (dateStyle ? undefined : "numeric"),
    month: month ?? (dateStyle ? undefined : "short"),
    day: day ?? (dateStyle ? undefined : "numeric"),
    weekday,
    era,
    hour: hour ?? (timeStyle ? undefined : "2-digit"),
    minute: minute ?? (timeStyle ? undefined : "2-digit"),
    second,
    dayPeriod,
    dateStyle,
    timeStyle,
    ...options,
    timeZone: resolveTimeZone(timeZone),
  }).format(date);
}

/** Date only, no time. Example: "Apr 12, 2026" */
export function formatDateOnly(
  value: DateInput,
  {
    fallback = DEFAULT_FALLBACK,
    countryCode,
    locale,
    timeZone,
    dateStyle,
    year,
    month,
    day,
    ...options
  }: SharedDateFormatOptions = {},
) {
  const date = normalizeDate(value);
  if (!date) return fallback;

  return new Intl.DateTimeFormat(resolveLocale(locale, countryCode), {
    year: year ?? (dateStyle ? undefined : "numeric"),
    month: month ?? (dateStyle ? undefined : "short"),
    day: day ?? (dateStyle ? undefined : "numeric"),
    dateStyle,
    ...options,
    timeZone: resolveTimeZone(timeZone),
  }).format(date);
}

/** Time only, no date. Example: "2:30 PM" */
export function formatTimeOnly(
  value: DateInput,
  {
    fallback = DEFAULT_FALLBACK,
    countryCode,
    locale,
    timeZone,
    hour12 = true,
    hour,
    minute,
    second,
    dayPeriod,
    timeStyle,
    ...options
  }: SharedDateFormatOptions = {},
) {
  const date = normalizeDate(value);
  if (!date) return fallback;

  return new Intl.DateTimeFormat(resolveLocale(locale, countryCode), {
    hour12,
    hour: hour ?? (timeStyle ? undefined : "2-digit"),
    minute: minute ?? (timeStyle ? undefined : "2-digit"),
    second,
    dayPeriod,
    ...options,
    timeStyle,
    timeZone: resolveTimeZone(timeZone),
  }).format(date);
}

/**
 * Creates a formatter pre-bound to a fixed context (locale, timezone,
 * countryCode). Used internally by `useStoreDateFormatter` to avoid
 * repeating options on every call.
 *
 * Do not use directly in components — prefer the hook.
 */
export function createDateTimeFormatter(context: {
  fallback?: string;
  countryCode?: string | null;
  locale?: string | null;
  timeZone?: string | null;
}) {
  return {
    formatDateTime: (
      value: DateInput,
      options: Omit<
        SharedDateFormatOptions,
        "locale" | "timeZone" | "fallback"
      > = {},
    ) =>
      formatDateTime(value, {
        ...options,
        countryCode: context.countryCode,
        fallback: context.fallback,
        locale: context.locale,
        timeZone: context.timeZone,
      }),
    formatDateOnly: (
      value: DateInput,
      options: Omit<
        SharedDateFormatOptions,
        "locale" | "timeZone" | "fallback"
      > = {},
    ) =>
      formatDateOnly(value, {
        ...options,
        countryCode: context.countryCode,
        fallback: context.fallback,
        locale: context.locale,
        timeZone: context.timeZone,
      }),
    formatTimeOnly: (
      value: DateInput,
      options: Omit<
        SharedDateFormatOptions,
        "locale" | "timeZone" | "fallback"
      > = {},
    ) =>
      formatTimeOnly(value, {
        ...options,
        countryCode: context.countryCode,
        fallback: context.fallback,
        locale: context.locale,
        timeZone: context.timeZone,
      }),
  };
}
