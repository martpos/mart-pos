"use client";

/**
 * Hook for formatting dates in client components using the active store's
 * locale and timezone.
 *
 * WHEN TO USE THIS HOOK
 * ──────────────────────
 * In any "use client" React component that needs to display dates to the user.
 * This is the standard way to format dates throughout the app.
 *
 *   const { formatDateTime, formatDateOnly, formatTimeOnly } = useStoreDateFormatter();
 *
 *   formatDateTime(item.created_at)   // "Apr 12, 2026, 2:30 PM"
 *   formatDateOnly(item.sale_date)    // "Apr 12, 2026"
 *   formatTimeOnly(item.opened_at)    // "2:30 PM"
 *
 * The hook resolves automatically:
 *   - locale    → from the [lang] URL segment
 *   - timezone  → from activeStore.timezone (Zustand)
 *   - country   → from activeStore.country (locale fallback)
 *
 * WHEN NOT TO USE THIS HOOK
 * ──────────────────────────
 * Outside React components (Server Actions, PDF generation, email templates).
 * In those cases import the functions directly and pass locale/timezone manually:
 *
 *   import { formatDateTime } from "@/lib/format/date-time";
 *
 * TIMEZONE SOURCE PER ENTITY
 * ───────────────────────────
 * The hook always uses the store's timezone. For entities that carry their
 * own timezone (e.g. sales with sale_timezone), override it at the call site:
 *
 *   // Wrong — ignores the sale's own timezone
 *   formatDateTime(sale.sale_date)
 *
 *   // Correct — uses formatDateTime directly with the sale's timezone
 *   import { formatDateTime } from "@/lib/format/date-time";
 *   formatDateTime(sale.sale_date, { locale: lang, timeZone: sale.sale_timezone ?? store.timezone })
 *
 * See src/lib/format/date-time.ts for the full timezone model and documentation.
 */

import { createDateTimeFormatter } from "@/lib/format/date-time";
import { useParams } from "next/navigation";
import { useMemo } from "react";
import { useStore } from "./use-stores";

function getRouteLang(
  lang: string | string[] | undefined,
): string | undefined {
  return Array.isArray(lang) ? lang[0] : lang;
}

export function useStoreDateFormatter() {
  const { activeStore } = useStore();
  const params = useParams<{ lang?: string | string[] }>();
  const routeLang = getRouteLang(params?.lang);
  const locale = routeLang ?? "es";
  const countryCode = activeStore?.country ?? null;
  const timeZone = activeStore?.timezone ?? "UTC";

  return useMemo(
    () =>
      createDateTimeFormatter({
        countryCode,
        locale,
        timeZone,
      }),
    [countryCode, locale, timeZone],
  );
}
