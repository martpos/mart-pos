# What is Mart POS?

A SaaS Point-of-Sale platform built for Latin American businesses. Store owners can manage their inventory, process sales, track employees, and issue compliant electronic invoices (DIAN/Colombia). It also includes a public-facing catalog page customers can browse and use to contact the store via WhatsApp.

Key capabilities:

- **POS terminal** — sales sessions, cart, receipts, cash register reconciliation
- **Inventory** — products, stock movements, public/private visibility
- **Customers** — customer profiles, purchase history
- **Employees** — staff accounts with role-based access
- **Electronic invoicing** — DIAN-compliant fiscal documents via Factus provider
- **Billing** — subscription plans managed through Stripe
- **Public store page** — shareable catalog with QR code and WhatsApp integration
- **Multi-language** — Spanish (default), Colombian Spanish, English, Portuguese, French

## Architecture

**Feature-First / Domain-Driven.** All business logic lives in `src/features/`, organized by domain:

| Feature           | Domain                                                |
| ----------------- | ----------------------------------------------------- |
| `billing/`        | Subscription plans, usage tracking                    |
| `cash-registers/` | Cash register operations, reconciliation              |
| `customers/`      | Customer management, PII masking                      |
| `dashboard/`      | Analytics, metrics                                    |
| `employees/`      | Staff, roles, permissions                             |
| `fiscal/`         | Electronic invoicing (DIAN/Colombia), Factus provider |
| `inventory/`      | Products, stock movements                             |
| `pos/`            | Core POS: sales, sessions, cart, receipts             |
| `stores/`         | Store config, environments, public catalog            |

Each feature exposes its public API through a barrel `index.ts`. **Never import from internal paths of another feature** (e.g., `@features/pos/lib/tax-utils`); always import from the barrel.

### Anatomy of a feature

```
features/[domain]/
├── index.ts          # Barrel export — public API
├── actions/          # Server Actions ("use server" mutations)
├── components/       # Domain-specific React components
├── hooks/
│   ├── use-*-store.ts    # Zustand stores (client state)
│   └── use-*-query.ts    # TanStack Query hooks (server state)
├── lib/              # Pure utilities & helpers
└── types/            # TypeScript types for this domain
```

### State management pattern

```
Zustand (client-only state: cart, filters, UI)
  ↓
TanStack Query (server state: fetching, caching, invalidation)
  ↓
Server Actions (mutations → Supabase)
  ↓
Supabase (PostgreSQL, Auth, Storage, RPC)
```

### Supabase clients

Three distinct clients in `src/lib/supabase/`:

- **client** — Browser (anon key)
- **server** — Server Components / Server Actions (uses cookies)
- **service** — Admin operations (service role key, server-only)

## Key conventions

- **Server Components by default** — only add `"use client"` where interactivity or browser APIs are required.
- **Server Actions** live in `features/[domain]/actions/` and always start with `"use server"`.
- **Forms**: React Hook Form + Zod resolver pattern.
- **Notifications**: Sonner toasts.
- **Icons**: Lucide React and Tabler Icons (both are used — check existing components for which to prefer in context).
- **i18n**: Use `useTranslation()` / `getTranslations()` from i18next. Namespace files are in `src/locales/[lang]/`.
