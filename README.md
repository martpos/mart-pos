# Mart POS

Private SaaS point-of-sale platform built with Next.js App Router.

## Private Repository Notice

This repository is proprietary and confidential property of Mart POS.
Unauthorized use, distribution, or disclosure is prohibited.

## Tech Stack

- Next.js 16 (App Router)
- React 19
- TypeScript (strict mode)
- Tailwind CSS 4
- Supabase (auth, database, RPC)
- Stripe (billing/payments)
- TanStack Query
- pnpm

## Main Capabilities

- Store and employee management
- POS sessions and cash register operations
- Product/catalog management with stock movements
- Role-based operational actions via Supabase RPC
- Localized UI/content (`en`, `es`, `es-CO`)
- Billing flows and legal content pages

## Project Structure

```text
src/app/                     # App Router routes and layouts
src/app/[lang]/              # Localized routes
src/components/              # Shared UI/components
src/pos/                     # POS domain modules (actions, hooks, lib, types)
src/lib/                     # Shared utilities
src/hooks/                   # Generic app hooks
src/providers/               # App providers
src/locales/                 # i18n resources
blog/                        # MDX blog content
legal/                       # Legal MDX content
public/                      # Static assets
```

## Requirements

- Node.js `20` (see `.nvmrc`)
- pnpm `9+`

## Local Setup

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

App runs at `http://localhost:3000`.

## Environment Variables

Define these in `.env.local` (or Vercel project envs):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL`
- `STRIPE_SECRET_KEY`
- `STRIPE_SECRET_TEST_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `STRIPE_PRICE_TRIAL_PLAN`
- `FACTUS_CLIENT_ID`
- `FACTUS_CLIENT_SECRET`
- `FACTUS_USERNAME`
- `FACTUS_PASSWORD`
- `FACTUS_TIMEOUT_MS`
- `FACTUS_DEFAULT_ENV`
- `NEXT_PUBLIC_FACTUS_DEFAULT_ENV`
- `FACTUS_AUTO_SUBMIT_ON_SALE`
- `CRON_SECRET`
- `POS_ACTIVE_STORE_SECRET`
- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_MPOS_CORE_BASE_URL`
- `NEXT_PUBLIC_MPOS_CORE_TIMEOUT_MS`
- `SUPABASE_TEST_MODE`
- `MARTPOS_LOG_LEVEL`

Never commit real secrets.

## Scripts

- `pnpm dev` - Start local development server
- `pnpm lint` - Run ESLint
- `pnpm typecheck` - Run TypeScript checks (`tsc --noEmit`)
- `pnpm build` - Build for production
- `pnpm start` - Run production build locally

## CI

GitHub Actions workflow: [ci.yml](.github/workflows/ci.yml)

Runs on `master`, `main`, and `develop` (push and PR):

1. Install (`pnpm install --frozen-lockfile`)
2. Lint
3. Typecheck
4. Test
5. Build

Concurrency is enabled to cancel stale runs.

## Deployment

Deployment is handled by Vercel via Git integration.

- Push/merge to the production branch (`master` today, or `main` if renamed) triggers production deployment
- Pull requests trigger preview deployments (if configured in Vercel)

No separate deploy workflow is required in GitHub Actions.

## Contribution Workflow (Internal)

1. Create a branch from `develop` or `main` (team convention).
2. Implement changes.
3. Run:

```bash
pnpm lint
pnpm typecheck
pnpm build
```

4. Open PR with summary and relevant screenshots for UI changes.

## Operations

- [Database operations runbook](docs/operations/database.md)
- [Incident response playbook](docs/operations/incidents.md)
- [Observability and logging notes](docs/operations/observability.md)

See also:

- [CONTRIBUTING.md](CONTRIBUTING.md)
- [SECURITY.md](SECURITY.md)
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)
- [LICENSE](LICENSE)
