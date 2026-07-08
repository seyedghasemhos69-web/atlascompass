# Architecture

This document describes the current architecture of the Atlas platform as of ATLAS-010. It reflects the code that exists, not future plans.

---

## Repository Layout

```
artifacts-monorepo/
├── artifacts/
│   ├── api-server/          # Express 5 API server (port 5000, served at /api)
│   ├── atlas-next/          # Next.js 15 frontend — public site + /admin/* (served at /atlas-next)
│   └── mockup-sandbox/      # Component preview server (canvas / design exploration)
├── lib/
│   ├── api-spec/            # OpenAPI 3.1 spec — single source of truth for all API contracts
│   ├── api-client-react/    # Generated React Query hooks (from Orval)
│   ├── api-zod/             # Generated Zod schemas (from Orval)
│   └── db/                  # Drizzle ORM schema + drizzle-zod helpers
├── scripts/                 # Workspace utility scripts
├── docs/                    # Architecture documentation (this directory)
└── pnpm-workspace.yaml      # Workspace config, dependency catalog, version pins
```

`atlas-next` is the only frontend. An earlier React + Vite scaffold
(`atlas-web`) was removed by the user as an older, superseded starting
point — it no longer exists in the repository.

## Service Routing

A global reverse proxy routes traffic by path. Services declare their paths in `.replit-artifact/artifact.toml`.

| Path prefix   | Service                |
| ------------- | ---------------------- |
| `/api`        | `artifacts/api-server` |
| `/atlas-next` | `artifacts/atlas-next` |

Routes are matched most-specific-first. A service receives its full path unchanged (no path stripping). Browser-side `fetch("/api/...")` works from any frontend without any proxy config.

Server-side Next.js fetches use `INTERNAL_API_BASE_URL` (set by the workflow) to reach the API server inside the container, since they bypass the shared proxy.

---

## Data Layer

**Schema** lives in `lib/db/src/schema/`. Each entity has its own file (e.g. `hospitals.ts`, `departments.ts`). Tables use `drizzle-zod` to derive insert/select/update Zod schemas directly from the Drizzle table definitions.

**Migrations** are applied with `pnpm --filter @workspace/db run push` (dev only; push-based schema sync, not migration files).

**Query execution** only happens in the API server's `repositories/` layer. No frontend has a direct database connection.

---

## API Contract

**OpenAPI spec** (`lib/api-spec/openapi.yaml`) is the single source of truth for all HTTP contracts. No endpoint is created without a corresponding OpenAPI definition.

**Codegen** (`pnpm --filter @workspace/api-spec run codegen`) produces:

- `@workspace/api-zod` — Zod schemas for request/response validation
- `@workspace/api-client-react` — React Query hooks for frontend data fetching

The API server imports generated Zod schemas via a stable re-export path in `artifacts/api-server/src/validators/<entity>.ts` — this re-export insulates routes from generated path changes.

---

## Backend Structure (`artifacts/api-server`)

```
src/
├── routes/           # Thin HTTP handlers — validate input, call repository, return response
│   └── <entity>/     # One directory per entity (e.g. hospitals/, departments/)
├── repositories/     # Pure data access — database queries, no business logic
│   └── <entity>.repository.ts
├── validators/       # Stable re-exports of generated @workspace/api-zod schemas
│   └── <entity>.ts
└── lib/              # Shared helpers (slug generation, etc.)
```

Slug generation happens at create time in the route handler via `lib/slug.ts`. Repositories never generate slugs.

---

## Frontend Structure (`artifacts/atlas-next`)

```
app/
├── <entity>/[slug]/  # Public entity detail pages (Server Components)
│   ├── page.tsx
│   ├── error.tsx     # Error boundary for data-fetch failures
│   └── not-found.tsx # Rendered when notFound() is called
├── admin/<entity>/   # Internal CRUD admin pages (Client Components, no auth)
└── search/           # Universal search page (Server Component)

components/           # Shared UI components
├── admin/            # Admin-only shared components (AdminSeoFields, AdminStatusSelect)
├── entity-header.tsx # Standard entity page header (name, summary, verified date)
├── entity-section.tsx# Standard labelled section block (section + h2 + children)
├── search-result-section.tsx
├── search-result-card.tsx
└── ...

lib/                  # Server-side data access wrappers (never imported by browser code)
├── <entity>.ts       # Per-entity fetch wrappers (listPublished*, getPublished*BySlug)
├── format-date.ts    # Shared date formatter for lastVerifiedAt fields
└── seo.ts            # Shared metadata builder for entity pages
```

**Server-side lib files** (`lib/<entity>.ts`) wrap the API server over HTTP. They never connect to the database directly. They follow a consistent contract:

- List functions never throw — degrade to `[]` on failure.
- Single-item lookup functions return `null` for 404/unpublished, throw a typed `<Entity>LookupError` for any other failure.

---

## Current Entities

| Entity                | Capability | Has public page                   | Search integration        | Hospital relation                                                   | Notes                                                |
| --------------------- | ---------- | --------------------------------- | ------------------------- | ------------------------------------------------------------------- | ---------------------------------------------------- |
| Hospital              | ATLAS-001  | Yes (`/hospitals/[slug]`)         | Yes                       | —                                                                   | Base entity; predates `status`/SEO fields            |
| Guide                 | ATLAS-003  | Yes (`/guides/[slug]`)            | Yes                       | Many-to-many                                                        |                                                      |
| Department            | ATLAS-004  | Yes (`/departments/[slug]`)       | Yes                       | Many-to-many                                                        |                                                      |
| Facility              | ATLAS-005  | Yes (`/facilities/[slug]`)        | Yes                       | Many-to-many                                                        |                                                      |
| Medical Knowledge     | ATLAS-006  | Yes (`/medical-knowledge/[slug]`) | Yes                       | None                                                                | Many-to-many to Dept + Guide                         |
| Doctor                | ATLAS-008  | Yes (`/doctors/[slug]`)           | Yes                       | Via `doctor_affiliations` (doctor × hospital × optional department) |                                                      |
| OPD Schedule          | ATLAS-009  | Yes (`/opd-schedules/[slug]`)     | Yes                       | Via Doctor Affiliation                                              | Has child `opd_schedule_slots` table                 |
| Registration Guidance | ATLAS-010  | No standalone page (by design)    | Yes (deep-links to owner) | Owned by Hospital **or** OPD Schedule (XOR)                         | See `.agents/memory/registration-guidance-domain.md` |

See `docs/PROJECT_CONTEXT.md` → "Capability Status" for what each
capability introduced, and → "Entity Relationships" for the full
ownership/cardinality table.

---

## What Does Not Exist Yet

Authentication, authorization, AI/chatbot, appointment booking,
queue/token numbers, payments, insurance, notifications, a canonical
Procedure/Service entity, and any real-time or user-specific data are
explicitly out of scope until a capability request introduces them. See
`docs/PROJECT_CONTEXT.md` → "Things Intentionally Not Built" for the full,
current list.
