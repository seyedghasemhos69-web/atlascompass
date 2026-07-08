# Capability Template

This document describes the step-by-step pattern used by every backend capability in Atlas. Every capability built so far (Hospital, Guide, Department, Facility, Medical Knowledge, Doctor, OPD Schedule, Registration Guidance — see `docs/PROJECT_CONTEXT.md` → "Capability Status" for the full list) follows this pattern. New capabilities should follow it too rather than inventing a new approach per entity.

---

## Layer Order

```
lib/db schema  →  OpenAPI spec  →  codegen  →  validators  →  repository  →  routes
                                                           ↕
                                              lib/<entity>.ts (atlas-next)
                                                           ↕
                                       public [slug] page  +  admin CRUD page  +  search section
```

---

## Step 1 — Database Schema

File: `lib/db/src/schema/<entity>.ts`

- Define the Drizzle table with `pgTable`.
- Use `drizzle-zod` to derive `insertSchema` and `updateSchema`.
- Register the export in `lib/db/src/schema/index.ts`.
- If the entity has many-to-many relationships, create join table files (e.g. `<entity>-hospitals.ts`).
- Push the schema: `pnpm --filter @workspace/db run push`.

---

## Step 2 — OpenAPI Contract

File: `lib/api-spec/openapi.yaml`

- Add a tag for the entity.
- Define all CRUD paths:
  - `GET /entity` — list all
  - `POST /entity` — create
  - `GET /entity/{id}` — get by ID
  - `GET /entity/published` — list published (if the entity has a status field)
  - `GET /entity/slug/{slug}` — get by slug
  - `PATCH /entity/{id}` — partial update
  - `DELETE /entity/{id}` — delete
- Add join-table paths for each many-to-many relationship:
  - `GET /entity/{id}/related` — list related entities
  - `PUT /entity/{id}/related` — replace related entity set (idempotent)
- Define all schemas: Input, Update, response, and join-table body types.

---

## Step 3 — Codegen

```bash
pnpm --filter @workspace/api-spec run codegen
```

Produces:

- `@workspace/api-zod` — Zod schemas for validation
- `@workspace/api-client-react` — React Query hooks

Verify the exported names match expectations before wiring up the server.

---

## Step 4 — Validators (Stable Re-export)

File: `artifacts/api-server/src/validators/<entity>.ts`

Re-export only the generated Zod schemas needed by the routes. This keeps routes insulated from generated path changes:

```ts
export { EntityInputSchema, EntityUpdateSchema } from "@workspace/api-zod";
```

---

## Step 5 — Repository

File: `artifacts/api-server/src/repositories/<entity>.repository.ts`

- Pure data access — no business logic, no slug generation.
- One function per query: `list`, `findById`, `findBySlug`, `create`, `update`, `delete`, `listPublished`.
- For each many-to-many join: `list<Related>For<Entity>`, `set<Related>For<Entity>`.
- Never throws custom errors — let DB errors propagate to the route handler.

---

## Step 6 — Routes

File: `artifacts/api-server/src/routes/<entity>/index.ts`

- Register in `artifacts/api-server/src/routes/index.ts`.
- Thin handlers: validate request with Zod schema from validators/, call repository, return JSON.
- Slug generation (if applicable) happens here via `lib/slug.ts`, not in the repository.
- Return 404 for missing entities, 204 for successful deletes.

---

## Step 7 — Server-side Fetch Wrapper (atlas-next)

File: `artifacts/atlas-next/lib/<entity>.ts`

- Server-side only — never imported by Client Components or browser code.
- Calls the API server via `serverEnv.INTERNAL_API_BASE_URL` (not `/api/...` which is browser-relative).
- `list*` functions: never throw, return `[]` on any failure.
- `get*BySlug` function: returns `null` for 404/unpublished, throws a typed `<Entity>LookupError` for other failures.
- Caches are disabled (`cache: "no-store"`) until a caching strategy is designed.

---

## Step 8 — Public Page

Files:

- `artifacts/atlas-next/app/<entity>/[slug]/page.tsx` — Server Component
- `artifacts/atlas-next/app/<entity>/[slug]/error.tsx` — error boundary (Client Component)
- `artifacts/atlas-next/app/<entity>/[slug]/not-found.tsx` — 404 state

Pattern:

- `generateMetadata` uses `buildEntityMetadata` / `notFoundMetadata` / `errorFallbackMetadata` from `lib/seo.ts`.
- Page calls `get*BySlug`, calls `notFound()` on null result.
- Header uses `<EntityHeader>` with optional `badge` prop.
- Content sections use `<EntitySection>`.
- Related entities use `<SearchResultSection>` + `<SearchResultCard>`.
- Ends with a "Back to Home" link.

---

## Step 9 — Admin CRUD Page

File: `artifacts/atlas-next/app/admin/<entity>/page.tsx`

- `"use client"` — all state managed with React hooks.
- Intentionally minimal: no styling polish, no auth, no pagination.
- Form uses `<AdminStatusSelect>` and `<AdminSeoFields>` for shared fields.
- Inline `toPayload()` converts empty-string SEO fields to `null` before sending.
- Uses `window.confirm` / `window.alert` for destructive confirmations.

---

## Step 10 — Search Integration

File: `artifacts/atlas-next/app/search/page.tsx`

- Import `listPublished<Entity>` from `lib/<entity>.ts`.
- Filter with case-insensitive substring matching on name/summary/category (or equivalent fields).
- Add a `<SearchResultSection>` block with `<SearchResultCard>` items.
- Only add Homepage or Hospital-profile integration if explicitly in scope for the capability — do not assume it.

---

## Fields Present on Most Entities

| Field            | Type                         | Notes                                             |
| ---------------- | ---------------------------- | ------------------------------------------------- |
| `slug`           | `text, unique`               | Auto-generated from name at create time           |
| `status`         | `text` (`draft`/`published`) | Controls public visibility                        |
| `seoTitle`       | `text, nullable`             | Overrides page title; falls back to name          |
| `seoDescription` | `text, nullable`             | Overrides meta description; falls back to summary |
| `verified`       | `boolean`                    | Content review flag                               |
| `lastVerifiedAt` | `timestamp, nullable`        | Last editorial review date                        |

Hospital is the exception — it predates the status/seoTitle/seoDescription pattern and does not carry those fields.
