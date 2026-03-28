# Contributing

This is a private Mart POS repository.

Only authorized collaborators should contribute.

## Requirements

- Node.js 20+
- pnpm

## Local Setup

```bash
pnpm install
pnpm dev
```

## Quality Checks Before PR

```bash
pnpm lint
pnpm build
```

## Commit Style

Use short imperative messages, for example:

- `fix: validate cash session totals`
- `feat: add pending invitation delete action`

## Pull Requests

- Provide a clear summary and affected areas.
- Attach screenshots/videos for UI changes.
- Link the related task/issue.
- Ensure CI passes (`lint` + `build`).
