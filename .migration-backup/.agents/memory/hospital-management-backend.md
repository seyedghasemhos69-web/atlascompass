---
name: Hospital Management backend foundation
description: Where the Hospital entity, CRUD API, and admin UI live, and how cross-artifact API calls are wired for atlas-next.
---

The first backend capability (Hospital entity + CRUD) established the
pattern for future entities in this repo:

- Drizzle table + drizzle-zod schemas live in `lib/db/src/schema/<entity>.ts`,
  re-exported from `lib/db/src/schema/index.ts`.
- OpenAPI spec (`lib/api-spec/openapi.yaml`) is the single source of truth
  for the HTTP contract; the generated `@workspace/api-zod` schemas
  (imported into `artifacts/api-server/src/validators/<entity>.ts` as a
  stable re-export) are the actual request validators used by routes — no
  separate hand-written Zod layer duplicating the contract.
- Repository (`artifacts/api-server/src/repositories/`) is pure data access
  (no business logic). Business logic like slug generation lives in small
  route-adjacent helpers (`src/lib/`), not the repository.

**Why:** keeps one source of truth for the wire contract while still giving
the repo a clean, reusable "validators" import path, and keeps repositories
testable/swappable without dragging in slugging/business rules.

**Cross-artifact API calls from Next.js admin pages:** the API server is
mounted at the top-level `/api` path by the shared proxy, independent of
each frontend's own `BASE_PATH`/`basePath` prefix. From browser-side client
components in `atlas-next` (or any frontend), call `fetch("/api/...")`
directly — do not prefix with the frontend's own base path. This only works
from the browser (which goes through the shared proxy); SSR/server-side
fetches inside Next.js would need the internal proxy origin instead.

**Why:** `/api` and `/atlas-next/` are sibling top-level prefixes routed by
the same proxy, not nested — the frontend's base path has no bearing on
how it reaches sibling artifacts.

**Testing/curl gotcha:** `atlas-web` is mounted at `/` and `atlas-next` at
`/atlas-next/` (path-based routing, most-specific-first). A bare
`curl localhost:80/<route>` silently hits `atlas-web`'s catch-all instead of
`atlas-next` and returns its `index.html` — always test atlas-next routes as
`localhost:80/atlas-next/<route>`.

**Established as a repeatable template:** Departments, then Facilities,
both followed this exact layering (schema → OpenAPI → generated
validators → repository → routes → `lib/<entity>.ts` server-side fetch
wrapper → public `[slug]` page + error/not-found → admin CRUD page →
homepage "Popular X" section → hospital-profile section with
placeholder-fallback → search-page section). When adding a new
reusable-entity capability (e.g. a future Procedure/Service entity), copy
this template file-for-file rather than re-deriving the shape — the only
per-entity differences are field names and which fields participate in
search matching.

**Template also scales to zero-hospital-relation entities with multiple
join tables:** Medical Knowledge (Capability-006) has no Hospital
relationship at all — only two separate many-to-many joins (Departments and
Guides) — and is intentionally NOT integrated into the Homepage or
Hospital-profile pages (Search-only integration, by explicit product
scope). The repository simply repeats the
`set<Join>For<Entity>`/`list<Join>For<Entity>` pair once per join table;
nothing else about the template changes. Don't assume every entity needs a
Hospital link or every capability needs homepage/hospital-page
integration — check the spec's integration scope before wiring those in.

**Template also scales to standalone entities connected via a reusable join
with its own attributes:** Doctor Management (Capability-008) made Doctor a
standalone entity (no owning parent), connected to Hospital/Department via a
`DoctorAffiliation` join that itself carries attributes (designation at that
hospital, isPrimary) rather than being a plain many-to-many pivot. Pattern
used: a `set<Join>For<Entity>`/`list<Join>For<Entity>` pair like the
Medical-Knowledge case, PLUS enriched "reverse" list endpoints
(`/hospitals/{id}/doctors`, `/departments/{id}/doctors`) that return the
entity fields flattened together with that specific affiliation's fields
(designation, isPrimary, other-side name/slug) in one response shape — so
page components never need a second round-trip or client-side join. The
admin UI for this shape needs a repeatable row editor (hospital + optional
department + designation + isPrimary per row) instead of a simple checkbox
list, since each affiliation carries more than an on/off relationship.
