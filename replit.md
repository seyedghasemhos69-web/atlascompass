# Project Atlas

AI-powered healthcare navigation platform — helps patients find hospitals, understand departments, locate doctors, and navigate OPD schedules and registration requirements.

## Run & Operate

- `pnpm --filter @workspace/atlas-next run dev` — run the Next.js frontend (port 3000, served at `/atlas-next/`)
- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, served at `/api`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run lint` — lint all packages
- `pnpm run format` — format all files with Prettier
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: Next.js 15 (Turbopack, Server Components)
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec → `lib/api-zod`, `lib/api-client-react`)
- Build: esbuild (CJS bundle for api-server)

## Where things live

```
artifacts/
  atlas-next/      # Next.js 15 frontend — public site + /admin/* CRUD (served at /atlas-next/)
  api-server/      # Express 5 API server (served at /api)
  mockup-sandbox/  # Design/prototyping sandbox — not shipped
lib/
  api-spec/        # OpenAPI 3.1 contract — single source of truth
  api-zod/         # Generated Zod schemas (do not hand-edit)
  api-client-react/ # Generated React Query hooks (do not hand-edit)
  db/              # Drizzle ORM schema + Postgres client
docs/              # Architecture, capability design docs (PROJECT_CONTEXT.md, ARCHITECTURE.md, etc.)
scripts/           # Workspace utility scripts
```

Source of truth files:

- DB schema: `lib/db/src/schema/`
- API contract: `lib/api-spec/openapi.yaml`
- Theme/styles: `artifacts/atlas-next/app/globals.css`

## Architecture decisions

- **Next.js is the only frontend.** An earlier Vite scaffold (`atlas-web`) was intentionally deleted. Do not recreate it.
- **API server is the only DB connection.** No frontend imports `@workspace/db` directly.
- **Contract-first.** OpenAPI spec is written before routes; codegen produces all Zod + React Query types.
- **Server Components by default.** Public pages fetch data server-side for SEO; client interactivity only in admin forms.
- **`INTERNAL_API_BASE_URL`** (default `http://localhost:80/api`) is used for server-side Next.js fetches. Browser code uses `/api` via the shared proxy.

## Product

10 capabilities complete (ATLAS-001 through ATLAS-010):

| Capability | Entity                | Public URL                                 |
| ---------- | --------------------- | ------------------------------------------ |
| ATLAS-001  | Hospitals             | `/atlas-next/hospitals/[slug]`             |
| ATLAS-003  | Guides                | `/atlas-next/guides/[slug]`                |
| ATLAS-004  | Departments           | `/atlas-next/departments/[slug]`           |
| ATLAS-005  | Facilities            | `/atlas-next/facilities/[slug]`            |
| ATLAS-006  | Medical Knowledge     | `/atlas-next/medical-knowledge/[slug]`     |
| ATLAS-008  | Doctors               | `/atlas-next/doctors/[slug]`               |
| ATLAS-009  | OPD Schedules         | `/atlas-next/opd-schedules/[slug]`         |
| ATLAS-010  | Registration Guidance | (no standalone page — deep-links to owner) |

Admin CRUD for all entities at `/atlas-next/admin/<entity>`.

## User preferences

- Do NOT convert Next.js to Vite. The repository is standardized on Next.js.
- Do NOT recreate the old `atlas-web` Vite artifact.
- Do NOT add features unless explicitly requested — follow capability-by-capability phasing.
- Do NOT add mock or placeholder data to the real data layer.
- Always run `pnpm --filter @workspace/api-spec run codegen` after changing `openapi.yaml`.
- Always run `pnpm --filter @workspace/db run push` after changing DB schema.
- New capabilities follow the exact pattern in `docs/CAPABILITY_TEMPLATE.md`.

## Gotchas

- `pnpm run typecheck` is the canonical check — trust it over LSP/editor state.
- `zod` must be in `api-server`'s direct dependencies (not just transitive) for `zod/v4` subpath imports to typecheck.
- The API server requires `PORT` env var — the workflow sets it automatically; do not hardcode.
- `scripts/` may gain a nested `scripts/scripts/` when copying from backup (pnpm workspace symlink artifact) — safe to delete.

## Pointers

- See `docs/PROJECT_CONTEXT.md` for the full vision, philosophy, capability status, and entity relationship table.
- See `docs/ARCHITECTURE.md` for the concrete repository structure.
- See `docs/DEVELOPER_GUIDE.md` for coding standards, naming conventions, and how to implement new capabilities.
- See `docs/CAPABILITY_TEMPLATE.md` for the step-by-step template for adding a new entity.
- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
