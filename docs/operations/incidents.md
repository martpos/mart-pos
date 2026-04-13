# Incident Response Playbook

## Severity levels

- **SEV-1**: sales blocked, cash sessions blocked, widespread login outage, fiscal issuance fully blocked
- **SEV-2**: degraded operations, partial billing/fiscal failures, a major feature unavailable for some stores
- **SEV-3**: non-critical defect with workaround

## First 15 minutes

1. Confirm scope:
   - one store or many
   - sandbox or production
   - POS only or full platform
2. Freeze risky deploys until triage is complete.
3. Capture:
   - exact timestamp
   - affected store IDs
   - affected employee IDs
   - screenshots / logs / webhook IDs / request IDs
4. Check:
   - Vercel deploy status
   - Supabase status
   - Stripe webhook health
   - fiscal cron health

## Common incident paths

### POS sales blocked

- Verify active store session and employee state
- Verify cash session state
- Check RPC failures in server logs
- If the issue is release-related, rollback to the last healthy deployment

### Fiscal issuance blocked

- Check `/api/cron/fiscal-retry`
- Check Factus credentials/environment
- Check pending invoices and retry queue
- Communicate fallback manual process to affected stores if required

### Billing / subscriptions broken

- Check Stripe webhook delivery
- Check `customer.subscription.*` and `invoice.*` events
- Confirm `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and environment mode

## Communication template

- **Status**: investigating / identified / mitigated / resolved
- **Impact**: what users cannot do
- **Scope**: how many stores/users are affected
- **Next update**: exact timestamp

## After resolution

1. Document root cause.
2. Document user impact window.
3. Record rollback/fix actions taken.
4. Add a regression test or alert if possible.
