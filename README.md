# Project Atlas

Engineering foundation for Project Atlas, a long-term, production-grade
AI-powered healthcare platform. Product requirements are not yet defined —
this repo currently contains only the engineering scaffold: project
structure, tooling, and conventions that future features will build on.

See [`replit.md`](./replit.md) for the full project overview, stack, and
architecture notes.

## Getting started

```bash
pnpm install
pnpm run typecheck   # typecheck all packages
pnpm run lint        # lint all packages
pnpm run format      # format all files with Prettier
```

Each artifact (app) is run via its own dev command — see `replit.md` →
"Run & Operate" for the exact commands.

## Repository layout

```text
artifacts/            # Deployable applications (each is its own package)
  api-server/          # Express API server
  atlas-next/           # Frontend web application (Next.js) — public site + admin UI
  mockup-sandbox/       # Design/prototyping sandbox (not shipped)
lib/                   # Shared libraries used across artifacts
  api-spec/             # OpenAPI contract (source of truth for API shape)
  api-client-react/     # Generated React Query hooks (from api-spec)
  api-zod/              # Generated Zod validation schemas (from api-spec)
  db/                   # Drizzle ORM schema + DB client
scripts/               # Standalone workspace utility scripts
eslint.config.js       # Workspace-wide ESLint (flat config)
.prettierrc.json        # Workspace-wide Prettier config
.editorconfig           # Editor defaults shared across all IDEs
```

### `artifacts/atlas-next/` structure

The frontend app is a Next.js app organized by responsibility so future
modules have an obvious place to go without refactoring:

```text
app/            # Routing: public site (hospitals, departments, doctors,
                # facilities, guides, medical knowledge, OPD schedules,
                # search) and unauthenticated /admin/* CRUD pages
lib/            # Server-side data-access helpers that call the API server
components/     # Shared, reusable UI components
```

Product requirements, authentication, and business logic beyond what's been
explicitly requested have not been designed yet and should not be assumed or
scaffolded ahead of time.

## Code quality

- **TypeScript** is used throughout, with strict compiler options shared via
  `tsconfig.base.json`.
- **ESLint** (flat config, `eslint.config.js`) and **Prettier**
  (`.prettierrc.json`) run across the whole workspace. Run `pnpm run lint`
  and `pnpm run format` before committing.
- **`.editorconfig`** keeps basic formatting (indentation, line endings)
  consistent across editors regardless of Prettier.

## Environment variables

Each artifact manages its own environment variables, scoped to what it
actually needs:

- `artifacts/atlas-next`, `artifacts/api-server`, and `lib/db` read
  server-side variables directly from `process.env` (e.g. `DATABASE_URL`) —
  see `replit.md`.

Never commit `.env`, `.env.local`, or any file containing real secrets — they
are already covered by `.gitignore`. Use Replit's secret management for real
credentials rather than committing them to `.env` files.
