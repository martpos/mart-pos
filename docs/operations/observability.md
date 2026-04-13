# Observability and Monitoring

## Current baseline

- Use structured application logs via `src/lib/observability/logger.ts`.
- Sensitive values such as PINs, tokens, secrets, passwords, cookies, and API keys are redacted before logging.
- Prefer logging:
  - business scope (`SALES_HISTORY`, `CASH_SESSION`, etc.)
  - stable identifiers (`storeId`, `saleId`, `employeeId`)
  - environment (`sandbox` / `production`)
  - whether a secret was provided, never the secret itself

## Recommended production setup

1. Connect Vercel logs to a log sink (Datadog, Axiom, Logtail, etc.).
2. Create alerts for:
   - repeated `OPEN_CASH_SESSION_FAILED`
   - repeated fiscal retry failures
   - Stripe webhook failures
   - cron failures on `/api/cron/fiscal-retry`
3. Track release markers for every deployment.
4. Add uptime checks for:
   - marketing site
   - authenticated app
   - `/api/cron/fiscal-retry` authorization path
   - Supabase availability
5. Add error-rate dashboards segmented by:
   - store
   - environment
   - fiscal provider
   - billing provider

## Logging rules

- Never log raw PINs.
- Never log JWTs, API keys, webhook signatures, cookies, or service role secrets.
- Log operational failures once at the action boundary, not in every nested helper.
- Prefer explicit error codes over only free-form text.
