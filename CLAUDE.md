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

## Translation Workflow Rules

Follow these rules when continuing app translations:

1. Use the correct i18n pattern by component type:

- Server components/pages: `const { t } = await initTranslations(lang, ["namespace"])`
- Client components: `const { t } = useTranslation("namespace")`

2. Load namespaces at route layout level:

- Add needed namespaces in the route `layout.tsx` using `RouteTranslationsProvider`.
- Do not rely on ad-hoc loading inside random children when route-level loading is possible.

3. Namespace convention:

- Create route/domain namespaces (example: `app-store-suppliers`, `app-setup`, `app-employee`).
- Keep keys structured and predictable: `actions.*`, `sections.*`, `toasts.*`, `empty.*`, `list.*`, etc.

4. Locale files required for each new namespace:

- `src/locales/es/<namespace>.json` (reference/base)
- `src/locales/es-CO/<namespace>.json`
- `src/locales/en/<namespace>.json`
- `src/locales/fr/<namespace>.json`
- `src/locales/pt/<namespace>.json`

5. No hardcoded UI strings:

- Replace visible text everywhere: titles, labels, tabs, placeholders, buttons, dialogs, toasts, empty states, loading messages, aria labels.
- Include secondary generated UI text too (for example PDF labels, helper UI text, confirmation copy).

6. Dynamic values and enums:

- Use interpolation for dynamic strings: `t("key", { value })`.
- Map statuses/roles/types through translation keys (example: `status.*`, `roles.*`) instead of inline literals.

7. Safety/quality constraints:

- Do not change business logic unless required to support translation wiring.
- Do not revert unrelated user changes in dirty worktrees.
- Avoid duplicate object keys or mixed old/new string props during refactors.

8. Required validation before closing a translation task:

- Ensure route `layout.tsx` includes all new namespaces.
- Ensure all used keys exist in `es`, `es-CO`, `en`, `fr`, and `pt`.
- Run `pnpm lint` and fix errors introduced by the change.
- Run a targeted `rg` check in touched routes/components to detect remaining hardcoded strings.

## Codex Subagents

- Project-scoped subagents live in `.codex/agents/` and are intended to keep the main agent focused by delegating narrow tasks.
- Prefer `code_mapper` first for unfamiliar areas, `reviewer` for risk review, `translation_auditor` for i18n checks, and `worker` only after the target change is well scoped.
- Keep delegation shallow: gather evidence in subagents, then summarize results back into the main thread instead of copying large file contents.
- Prefer read-only subagents for exploration and review. Use `worker` for implementation only when a code change is clearly justified.
