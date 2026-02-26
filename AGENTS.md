# Repository Guidelines

## Project Structure & Module Organization
This repository is a Next.js App Router project.
- `src/app/`: routes, layouts, metadata, and server/client page entry points (including localized routes under `src/app/[lang]`).
- `src/components/`: shared UI and feature components (`ui`, `sections`, `billing`, guards).
- `src/pos/`: POS domain modules (`actions`, `hooks`, `components`, `lib`, `types`).
- `src/lib/`, `src/hooks/`, `src/providers/`: cross-cutting utilities, app hooks, and context providers.
- `src/locales/`, `blog/`, `legal/`: i18n resources and MDX content.
- `public/`: static assets and images.

## Build, Test, and Development Commands
Use `pnpm` for all workflows:
- `pnpm dev`: run local dev server with Turbopack.
- `pnpm build`: create production build (matches CI build check).
- `pnpm start`: serve the production build locally.
- `pnpm lint`: run ESLint across the repo.

CI (`.github/workflows/ci.yml`) runs `pnpm install --frozen-lockfile`, then `pnpm lint` and `pnpm build` on pushes/PRs to `main` and `develop`.

## Coding Style & Naming Conventions
- Language: TypeScript (`strict: true`) with React 19 + Next.js 16.
- Indentation: 2 spaces; prefer semicolons and double quotes to match existing files.
- Components/files: kebab-case filenames (for example `pos-header.tsx`), PascalCase exports, and `use-*` naming for hooks.
- Imports: prefer path aliases like `@/*` and `@pos/components/*` from `tsconfig.json`.
- Linting: ESLint via `eslint.config.mjs`; run `pnpm lint` before commit.

## Testing Guidelines
There is currently no dedicated unit/integration test runner configured (no `test` script yet). Treat lint + production build as the required quality gate:
1. `pnpm lint`
2. `pnpm build`

When adding tests, colocate as `*.test.ts(x)` or `*.spec.ts(x)` near the feature and add the command to `package.json`.

## Commit & Pull Request Guidelines
Recent history uses short, imperative commits (often brief Spanish/English messages like `fix`, `mejora ui`). Keep that concise style, but make messages more descriptive, e.g. `fix: validate cash session totals`.

For PRs:
- Include a clear summary and affected areas.
- Link related issue/task IDs.
- Attach screenshots/videos for UI changes.
- Ensure CI passes (`lint` + `build`) before requesting review.

## Security & Configuration Tips
- Never commit secrets; keep credentials in `.env.local`.
- Update `.env.example` when adding required variables.
- Validate external integrations (Supabase/Stripe) in both localized and POS flows before merge.
