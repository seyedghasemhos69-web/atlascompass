# Project Atlas

Engineering foundation for a long-term, production-grade AI-powered
healthcare platform. Most product requirements, healthcare workflows, and UI
pages are not yet designed. The first backend capability — Hospital
Management (Capability-001) — has been implemented as the initial database
entity, CRUD API, and admin UI; everything else is still scaffold for future
modules to build on top of. Capability-010 (ATLAS-010, Registration
Guidance Management) added a richer registration-guidance record that
attaches to either a Hospital or a specific OPD Schedule.

## Run & Operate

- `pnpm --filter @workspace/atlas-next run dev` — run the frontend web app (public site + admin UI)
- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm run lint` / `pnpm run lint:fix` — lint the whole workspace
- `pnpm run format` / `pnpm run format:check` — format the whole workspace with Prettier
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string (only once a database is actually provisioned; none exists yet)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: Next.js (`artifacts/atlas-next`) — the only frontend; the earlier
  Vite scaffold (`artifacts/atlas-web`) was removed by the user as an older,
  superseded starting point
- API: Express 5 (`artifacts/api-server`)
- DB: PostgreSQL + Drizzle ORM (entities: hospitals, departments, doctors,
  facilities, guides, medical knowledge, OPD schedules, registration
  guidance — see `lib/db/src/schema/`)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle) for the API server; Next.js build for the frontend
- Code quality: ESLint (flat config) + Prettier + EditorConfig, shared across the whole workspace

## Where things live

- `artifacts/atlas-next/` — Next.js frontend: `app/` holds both the public
  site (hospitals, departments, doctors, facilities, guides, medical
  knowledge, OPD schedules, search) and the unauthenticated `/admin/*` CRUD
  pages for each entity; `lib/` holds server-side data-access helpers that
  call the API server; `components/` holds shared UI.
- `artifacts/api-server/src/` — Express app: `routes/` (thin handlers),
  `repositories/` (pure data access, no business logic),
  `validators/` (stable re-export of the generated `@workspace/api-zod`
  schemas), `lib/` (shared helpers, e.g. slug generation).
- `lib/api-spec/openapi.yaml` — source of truth for all API contracts.
- `lib/db/src/schema/` — Drizzle schema definitions (`hospitals.ts` is the
  first entity; each future entity gets its own file here).
- `artifacts/atlas-next/app/admin/hospitals/` — minimal internal Hospital
  Management admin page (list/create/delete), unauthenticated, no styling
  polish by design.
- `artifacts/atlas-next/app/admin/registration-guidance/` — minimal
  internal Registration Guidance Management admin page, same pattern as
  the other admin pages.
- See the root `README.md` for the full repository layout diagram.

## Architecture decisions

- Folder structure is intentionally over-scaffolded relative to current
  code: `features/`, `services/`, `types/`, `config/` exist as empty/stub
  directories with `README.md`/TODO markers so future feature work has an
  obvious home without needing a restructuring pass.
- No authentication, authorization, or AI/chatbot functionality has been
  implemented yet — these are explicitly deferred until product
  requirements exist. Do not assume or scaffold them ahead of design
  decisions.
- Backend capability pattern (established by Hospital Management,
  Capability-001): entity + drizzle-zod schema in `lib/db/src/schema/`,
  HTTP contract defined in `lib/api-spec/openapi.yaml` (single source of
  truth), generated `@workspace/api-zod` schemas re-exported from a stable
  `validators/` path, a business-logic-free `repositories/` data-access
  layer, and thin route handlers. Follow this same layering for future
  entities (departments, doctors, OPD schedules) rather than inventing a
  new pattern per entity.
- Registration Guidance (Capability-010) attaches to exactly one owner —
  either a Hospital (general/default) or a specific OPD Schedule
  (override) — enforced via a `.refine()` XOR check in
  `artifacts/api-server/src/validators/registration-guidance.ts`, not at
  the DB constraint level. Resolution for an OPD Schedule page is
  whole-row precedence (its own row if present, else its hospital's row),
  never a field-by-field merge — see
  `artifacts/atlas-next/lib/registration-guidance.ts`.
- Code quality tooling (ESLint flat config, Prettier, EditorConfig) is
  configured once at the workspace root and applies to every artifact/lib,
  rather than duplicated per package.

## Product

Mostly not yet defined. Implemented entities so far: Hospital (stable,
relatively-static fields only — see `lib/db/src/schema/hospitals.ts`),
Departments, Doctors, Facilities, Guides, Medical Knowledge, OPD Schedules,
and Registration Guidance (Capability-010, ATLAS-010) — each with CRUD API
endpoints and a minimal unauthenticated `/admin/*` page in `atlas-next`.
Registration Guidance has no standalone public page or homepage
integration by design — it only appears as a section on the Hospital page
and the OPD Schedule page (whichever owns the row), plus a Search result.
It explicitly excludes appointment booking, queue/token numbers, payments,
insurance, and notifications. Auth and AI are explicitly out of scope until
requested — do not scaffold them ahead of design decisions.

## User preferences

- This is a foundation-first phase: only add features, entities, auth,
  AI/chatbot functionality, or business logic when explicitly requested for
  that specific capability — don't get ahead of what's been asked for (e.g.
  building Hospital Management didn't imply building departments/doctors
  too). Leave TODO comments at real architecture decision points instead of
  guessing.

## Gotchas

- The database is provisioned and has a `hospitals` table. Run
  `pnpm --filter @workspace/db run push` after any schema change in
  `lib/db/src/schema/`.
- Cross-artifact calls: the API server is mounted at the top-level `/api`
  path by the shared proxy, independent of each frontend's own base path.
  Browser-side `fetch("/api/...")` calls work as-is from any frontend
  (e.g. `atlas-next`'s admin page) — do not prefix with the frontend's own
  base path.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- See the root `README.md` for the full repository layout and folder-by-folder purpose
