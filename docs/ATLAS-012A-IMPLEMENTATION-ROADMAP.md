# ATLAS-012A — Evidence & Source Management: Implementation Roadmap

**Status:** Planning only. No implementation.
**Design reference:** `docs/ATLAS-012-EVIDENCE-SOURCE-MANAGEMENT-DOMAIN-DESIGN.md`
**Predecessor:** ATLAS-011 (Editorial Workflow, `docs/ATLAS-011-EDITORIAL-WORKFLOW-DOMAIN-DESIGN.md`)
**Date:** July 2026

---

## Part 1 — What Was Reviewed

Before producing this roadmap the following were read in full:

- `docs/ATLAS-012-EVIDENCE-SOURCE-MANAGEMENT-DOMAIN-DESIGN.md` — the approved design
- `docs/PROJECT_CONTEXT.md`, `docs/ARCHITECTURE.md`, `docs/ENGINEERING_PRINCIPLES.md`
- `lib/db/src/schema/` — all entity Drizzle schemas
- `lib/api-spec/openapi.yaml` — the editorial section and all entity update/response schemas
- `artifacts/api-server/src/repositories/editorial.repository.ts`
- `artifacts/api-server/src/routes/editorial/index.ts`
- `artifacts/atlas-next/app/admin/editorial/page.tsx` — Today's Work
- `artifacts/atlas-next/app/admin/editorial/hospitals/[slug]/page.tsx` — Hospital Review Page

---

## Part 2 — Current State Summary

### What exists (ATLAS-011)

Every entity table in the system carries two verification fields:

```
verified:        boolean, NOT NULL, default false
lastVerifiedAt:  timestamp with timezone, nullable
```

These fields exist on: `hospitals`, `departments`, `facilities`, `guides`, `doctors`,
`doctor_affiliations`, `opd_schedules`, `registration_guidance`.

The Hospital Review Page calls `PATCH /api/{entity}/{id}` with:
```json
{ "verified": true, "lastVerifiedAt": "<ISO-8601>" }
```

There is no source type, no source reference, and no note field anywhere in the system today.
The question "where was this verified?" has no machine-readable answer.

### What ATLAS-012 adds

1. **A `hospital_sources` table** — one source library per hospital. Rows are named,
   typed pointers (URL, phone, in-person desk) that belong to a specific hospital. Four
   fields per row: display name, type, URL/contact detail, active flag.

2. **Two new nullable columns completing the verification metadata block.** Every entity
   table already carries a two-field group written atomically on each Mark Verified event:
   `verified` (did a human check this?) and `lastVerifiedAt` (when?). ATLAS-012 extends
   this into a four-field group:

   ```
   verified        — boolean:   did a human verify this?
   lastVerifiedAt  — timestamp: when?
   sourceId        — FK:        from which source? (nullable)
   evidenceNote    — text:      what did they observe? (nullable)
   ```

   All four fields travel together in one PATCH body and one UPDATE statement. The two
   new fields are nullable — an entity can be verified without a source citation, and
   existing verifications remain valid. No separate Evidence history table in MVP.

3. **Source selector in Mark Verified** — the Hospital Review Page shows a source
   dropdown (pre-populated from the entity's current `source_id`) alongside the note field.
   Source selection is optional and never blocking.

4. **Sources panel on the Hospital Review Page** — a collapsed section at the bottom of the
   page where the editor manages the hospital's source library without leaving the review
   workflow. Never urgency-driven; never visible in Today's Work.

5. **One-line citation display per entity** — below each entity's last-verified date, the
   current source name + note is shown as a read-only line. This is the re-discovery anchor
   for the next review cycle.

---

## Part 3 — Every Place That Must Change

### 3.1 Database Schema

**New file: `lib/db/src/schema/hospital-sources.ts`**

A new Drizzle table: `hospital_sources`. Fields:

| Column          | Type                       | Constraint                   |
|-----------------|----------------------------|------------------------------|
| `id`            | serial PK                  |                              |
| `hospital_id`   | integer FK → hospitals.id  | NOT NULL, ON DELETE CASCADE  |
| `display_name`  | text                       | NOT NULL                     |
| `type`          | text                       | NOT NULL                     |
| `url_or_contact`| text                       | nullable                     |
| `active`        | boolean                    | NOT NULL, default true       |
| `created_at`    | timestamp with timezone    | NOT NULL, defaultNow()       |
| `updated_at`    | timestamp with timezone    | NOT NULL, defaultNow(), $onUpdate |

Source `type` is constrained to five values: `official-website`, `official-document`,
`phone-verification`, `in-person`, `govt-portal`. Enforced in the API layer (Zod), not
a Postgres CHECK constraint — consistent with how status and other enum-like fields are
handled in this codebase.

Export from `lib/db/src/schema/index.ts`.

**Modified: 8 entity schema files** — add two nullable columns to each:

| Schema file                        | Columns added                                    |
|------------------------------------|--------------------------------------------------|
| `hospitals.ts`                     | `source_id` FK → hospital_sources.id (nullable, **ON DELETE RESTRICT**), `evidence_note` text nullable |
| `departments.ts`                   | same                                             |
| `facilities.ts`                    | same                                             |
| `guides.ts`                        | same                                             |
| `doctors.ts`                       | same                                             |
| `doctor-affiliations.ts`           | same                                             |
| `opd-schedules.ts`                 | same                                             |
| `registration-guidance.ts`         | same                                             |

All new columns are **nullable with no default** — existing rows silently have null
source citations, which is the correct starting state.

Not modified:
- `opd_schedule_slots.ts` — child records; not independently verified
- `medical_knowledge.ts` — intentionally excluded from the editorial queue in ATLAS-011;
  no evidence fields in scope for ATLAS-012
- All join tables (`hospital_departments`, `hospital_facilities`, etc.) — verification lives
  on the entity rows, not the join rows, consistent with ATLAS-011

**The shared-entity citation note.** Departments, Facilities, Guides, and Doctors are
shared entities (one row per canonical entity, associated with multiple hospitals via join
tables). Adding `source_id` to these tables means the source citation is **entity-level,
not hospital-context-level**: if AIIMS Delhi and Apollo Mumbai both share a "Cardiology"
department row, the most recent verifier's source wins. This is consistent with how
`verified`/`lastVerifiedAt` already work on these tables in ATLAS-011 — the same editor
sees the same behavior. It is the correct pattern for MVP. A hospital-context-level source
citation (source on the join row, not the entity row) would require a schema redesign of
all shared-entity join tables and is out of scope.

### 3.2 OpenAPI Specification (`lib/api-spec/openapi.yaml`)

**New schemas to add:**

```
HospitalSource          — response shape
CreateHospitalSourceRequest — request body for POST
UpdateHospitalSourceRequest — request body for PATCH
```

**New paths to add:**

| Method  | Path                               | Summary                                    |
|---------|------------------------------------|--------------------------------------------|
| GET     | `/hospitals/{id}/sources`          | List sources for a hospital                |
| POST    | `/hospitals/{id}/sources`          | Create a source for a hospital             |
| GET     | `/hospital-sources/{id}`           | Get a single source                        |
| PATCH   | `/hospital-sources/{id}`           | Update a source (name, type, URL, active)  |

No DELETE path. Sources are deactivated (`active: false`), never hard-deleted. The `ON DELETE
RESTRICT` FK on entity tables enforces this at the database level: an attempt to delete a
source that any entity cites will produce an error rather than silently nulling citations.
In practice deletion will not happen from the UI — RESTRICT is a safety net, not an
operational constraint.

**Modified schemas (8 entities × 2 schemas = 16 schema changes):**

For each entity (`Hospital`, `Department`, `Facility`, `Guide`, `Doctor`,
`DoctorAffiliation`, `OpdSchedule`, `RegistrationGuidance`):

- **Update schema** — add optional `sourceId: integer | null` and
  `evidenceNote: string | null` fields
- **Response schema** — add `sourceId: integer | null`, `evidenceNote: string | null`,
  and `sourceName: string | null` (the resolved display name, joined at query time)

`sourceName` is a read-only, computed field returned by GET endpoints. It is not in the
update schema (it cannot be set directly — setting `sourceId` is how the name is changed).

**Codegen must be re-run after every OpenAPI change** (`pnpm --filter @workspace/api-spec run codegen`) to regenerate `@workspace/api-zod` and `@workspace/api-client-react`.

### 3.3 API Server — New Sources Repository and Routes

**New file: `artifacts/api-server/src/repositories/hospital-sources.repository.ts`**

Pure data access only (consistent with the Repository = Pure Data Access principle).
Functions:

- `listByHospitalId(hospitalId)` — returns all sources for a hospital, active first
- `getById(id)` — returns one source or null
- `create(hospitalId, data)` — inserts a new source row
- `update(id, data)` — partial update (name, type, urlOrContact, active)

No `delete` function. Sources are retired by setting `active: false`, not removed from the
database. The design doc never proposes deletion; the active flag is the full lifecycle
model for MVP.

**New file: `artifacts/api-server/src/validators/hospital-sources.ts`**

Re-exports generated Zod schemas for CreateHospitalSourceRequest and
UpdateHospitalSourceRequest from `@workspace/api-zod`, following the stable re-export
pattern established for all other entities.

**New routes in `artifacts/api-server/src/routes/hospitals/index.ts`** (or a new
`hospital-sources/` sub-directory if the hospitals route file grows unwieldy):

- `GET /hospitals/:id/sources` → `HospitalSourcesRepository.listByHospitalId`
- `POST /hospitals/:id/sources` → validate body, insert, return new source
- `GET /hospital-sources/:id` → `HospitalSourcesRepository.getById`
- `PATCH /hospital-sources/:id` → validate body, update, return updated source

Register the new router in `artifacts/api-server/src/routes/index.ts`.

### 3.4 API Server — Extend Existing Entity Routes and Repositories

**8 repositories modified:**

`hospital.repository.ts`, `department.repository.ts`, `facility.repository.ts`,
`guide.repository.ts`, `doctor.repository.ts`, `editorial.repository.ts` (for doctor
affiliations), `opd-schedule.repository.ts`, `registration-guidance.repository.ts`

**`editorial.repository.ts` is NOT affected by Milestone B.** The editorial queue
computation only needs `verified` and `lastVerifiedAt` to determine urgency — it has no
use for `sourceId` or `evidenceNote`. The repository's `EntityItem` type and all eight
parallel queries remain untouched.

For each of the 8 entity repositories that back the Hospital Review Page:
1. **Update queries** — accept optional `sourceId` and `evidenceNote` in the update
   function; write all four verification fields together (`verified`, `lastVerifiedAt`,
   `sourceId`, `evidenceNote`) in a single UPDATE statement
2. **Read queries** — add a `LEFT JOIN hospital_sources ON <entity>.source_id = hospital_sources.id`
   to all select queries that back the Hospital Review Page; return `sourceId`,
   `evidenceNote`, and `sourceName` (from `hospital_sources.display_name`)

The join is always a LEFT JOIN because `source_id` is nullable — entities without a source
citation still return, with null source fields.

**Important: the LEFT JOIN pattern for shared entities.** For departments, facilities,
guides, and doctors, the `hospital_sources.hospital_id` is not relevant to the join
condition — the FK is `<entity>.source_id = hospital_sources.id`, which is sufficient.
The hospital_id on the source record was used to create it; it is not needed for the join.

**8 route handlers modified** (thin — they just pass the new optional fields through
from the validated request body to the repository call):

`PATCH /hospitals/:id`, `PATCH /departments/:id`, `PATCH /facilities/:id`,
`PATCH /guides/:id`, `PATCH /doctors/:id`, `PATCH /doctor-affiliations/:id`,
`PATCH /opd-schedules/:id`, `PATCH /registration-guidance/:id`

No business logic is added to route handlers. All field passing is thin.

### 3.5 Hospital Review Page (`artifacts/atlas-next/app/admin/editorial/hospitals/[slug]/page.tsx`)

This is the most significant frontend change. The file is already large (~700 lines);
these additions will approach 1,000 lines. Recommend extracting sub-components into
separate files within `artifacts/atlas-next/app/admin/editorial/hospitals/` before
starting this work:

```
app/admin/editorial/hospitals/
├── page.tsx         — page entry, state management, data loading
├── sources-panel.tsx — Sources management panel (collapsed by default)
└── mark-verified.tsx — enhanced Mark Verified control with source selector
```

This extraction is not required for the feature to work but will prevent the page file
from becoming unmaintainable. It should happen as part of, not before, the ATLAS-012 work
(Foundation First — do not refactor without a concrete reason).

**Changes to entity type definitions in the page:**

Each entity type (`Hospital`, `Department`, `Facility`, `Guide`, `OpdSchedule`,
`RegGuidance`, `Doctor`) gains three optional fields:

```typescript
sourceId?: number | null;
evidenceNote?: string | null;
sourceName?: string | null;
```

**New fetch: hospital sources list**

On page load, alongside the existing 6 parallel fetches, add:
```
fetch(`/api/hospitals/${hosp.id}/sources`)
```

This gives the sources list to the Sources panel and the Source selector in Mark Verified.

**`patchVerified()` → `patchVerifiedWithSource()`**

The existing `patchVerified(path)` function sends `{ verified, lastVerifiedAt }`. It is
extended (not replaced) to optionally include `sourceId` and `evidenceNote`:

```typescript
async function patchVerifiedWithSource(
  path: string,
  source?: { sourceId: number | null; evidenceNote: string | null }
): Promise<void>
```

When `source` is undefined (no source selected), behavior is identical to today — no
regression. When provided, `sourceId` and `evidenceNote` are added to the request body.

**Citation display in `EntityRow`**

One new read-only line below each entity's last-verified date:

```
Last source: AIIMS Delhi Official Website · "Timings confirmed, no changes."
```

Shown only when `sourceName` is non-null. Hidden (no empty placeholder) when null.
The `EntityRow` component receives `sourceName` and `evidenceNote` as optional props.

**New `SourcesPanel` component (collapsed by default)**

Rendered at the bottom of the Hospital Review Page, after the last Section. Never
auto-expanded. Never shows an urgency indicator.

Expanded state shows:
- List of hospital sources (name, type, URL/contact, active badge)
- "Add source" inline form: display name, type selector, URL/contact field
- Per-row: "Edit" (inline field edit) and "Mark inactive" / "Restore" toggle

When the hospital has no sources at all (first review for a new hospital), a one-line
prompt in the collapsed Sources panel header: "No sources recorded — add one to track
where you verified from."

**Source selector in enhanced Mark Verified control**

When `urgency !== "current"`, the Mark Verified button area is extended:

1. Source dropdown — pre-populated with the entity's current `sourceId`. Options are the
   hospital's active sources. A "+ Add source" item at the bottom of the list triggers the
   inline add form in the Sources panel (or a compact inline form directly in the control).
2. Note field — single-line free text, optional.
3. Mark Verified button.

Source selection is never required. The editor can click Mark Verified with no source
selected and it works exactly as today.

### 3.6 Today's Work Page

**No changes required.** Today's Work shows hospitals grouped by urgency. Source
management never contributes to urgency. The `EditorialRepository.getQueue()` function does
not need to be touched.

### 3.7 Admin Entity Pages (`/admin/hospitals`, `/admin/departments`, etc.)

**No changes required.** Source citation is a feature of the review workflow only. The
individual admin CRUD pages do not expose `sourceId` or `evidenceNote` — editors manage
source citations through the Hospital Review Page. This is consistent with the design
doc's "editor never manages sources through a separate admin page" principle.

---

## Part 4 — Milestones

### Milestone A: `hospital_sources` — Schema, API, Codegen

**Status: ✅ COMPLETE — July 2026**

**What shipped:**

- `lib/db/src/schema/hospital-sources.ts` — new Drizzle table definition
- Export added to `lib/db/src/schema/index.ts`
- `lib/api-spec/openapi.yaml` — `HospitalSourceType`, `HospitalSource`, `HospitalSourceInput`,
  `HospitalSourceUpdate` schemas + 4 paths (no DELETE — deactivation only)
- Codegen run → Zod schemas + React Query hooks for Sources
- `hospital_sources` table applied to DB via direct DDL (drizzle-kit push requires TTY;
  pre-existing divergence on `medical_knowledge_departments` unique constraint blocked
  interactive push — table was applied with raw SQL instead)
- `artifacts/api-server/src/repositories/hospital-sources.repository.ts`
- `artifacts/api-server/src/validators/hospital-sources.ts`
- `artifacts/api-server/src/routes/hospital-sources/index.ts` — all 4 routes
- Routes registered in `artifacts/api-server/src/routes/index.ts`
- Typecheck (libs + api-server + atlas-next): ✅ clean
- Lint: ✅ clean

**Verified:**

- `GET /api/hospitals/1/sources` → `[]` for hospital with no sources
- `POST /api/hospitals/1/sources` `{ displayName, type, urlOrContact }` → created, full shape returned
- `GET /api/hospital-sources/1` → source returned
- `PATCH /api/hospital-sources/1` `{ active: false }` → deactivated, `updatedAt` bumped
- `GET /api/hospitals/99999/sources` → 404
- `GET /api/hospital-sources/99999` → 404
- `POST` with invalid type → 400 with `invalid_enum_value` error

**Why first:** The `hospital_sources` table must exist before any entity table can FK into
it. Everything else depends on this foundation.

**Milestone A dependencies:** None. Purely additive.

---

### Milestone B: Evidence Fields — Schema Extension and PATCH/GET Updates

**What ships:**

- Two nullable columns (`source_id`, `evidence_note`) added to all 8 entity schema files
- `lib/api-spec/openapi.yaml` — all 8 entity update schemas + response schemas updated to
  include `sourceId`, `evidenceNote`, `sourceName`
- Codegen run → updated Zod schemas for all entities
- `pnpm --filter @workspace/db run push` — schema applied (8 nullable columns per table;
  safe ALTER TABLE ADD COLUMN for all)
- All 8 entity repositories updated: update functions accept optional source fields; read
  queries LEFT JOIN `hospital_sources` and return `sourceId`, `evidenceNote`, `sourceName`
- All 8 entity PATCH route handlers updated to pass through optional source fields
- Typecheck passes

**What can be tested:**

- `PATCH /api/hospitals/{id}` with `{ verified: true, lastVerifiedAt: "...", sourceId: 1, evidenceNote: "Confirmed from website" }` → persisted
- `GET /api/hospitals/{id}` → response includes `sourceId: 1`, `evidenceNote: "..."`, `sourceName: "AIIMS Official Website"`
- `PATCH /api/departments/{id}` with `sourceId: null` → clears citation
- Existing `PATCH` calls with only `{ verified, lastVerifiedAt }` continue to work
  unchanged (source fields are optional)

**Why second:** Columns must exist (Milestone A) before any code can reference the FK.
All 8 repository/route changes are low-risk thin pass-throughs.

**Milestone B dependencies:** Milestone A (FK requires table to exist).

---

### Milestone C: Hospital Review Page — Source Management Surface

**What ships:**

- `Hospital`, `Department`, `Facility`, `Guide`, `OpdSchedule`, `RegGuidance`, `Doctor`
  type definitions in the Hospital Review Page extended with `sourceId?`, `evidenceNote?`,
  `sourceName?`
- `EntityRow` component extended with optional `sourceName` + `evidenceNote` props; renders
  one citation line when non-null
- `sources-panel.tsx` sub-component at the bottom of the Hospital Review Page, collapsed
  by default
- Sources list loaded at page mount: `GET /api/hospitals/{id}/sources` (7th parallel fetch
  alongside the existing 6)
- Panel actions: add source (inline form), update source name/type/URL, toggle active flag
- "No sources recorded" nudge when `sources.length === 0`
- No changes to Today's Work, no changes to admin pages
- Typecheck passes

**What can be tested:**

- For an entity with a source citation (seeded via API `curl`): citation line appears
  below the verified date
- For an entity without a citation: no empty placeholder rendered
- Sources panel is collapsed by default; expanding it shows the source list
- Creating a new source from the panel → appears in list; source dropdown in later Mark
  Verified (Milestone D) will pre-populate from it
- Marking a source inactive → `active: false`, shown with inactive badge
- Panel header shows "No sources recorded" prompt for a hospital with no sources
- Marking verified (existing behavior): still works exactly as before
- Today's Work page unaffected

**Why third:** Requires Milestone B (API returns `sourceName` in GET responses) and
Milestone A (Sources CRUD API for the panel actions). These are the first editor-visible
changes. Shipped together because citation display without source management leaves the
editor unable to create sources from the UI — the only way to populate citations would be
`curl`. The combined milestone is the first coherent, self-contained editorial state.

**Milestone C dependencies:** Milestones A and B.

---

### Milestone D: Hospital Review Page — Source Selector in Mark Verified

**What ships:**

- `patchVerified()` extended to accept optional `sourceId`/`evidenceNote`
- Source dropdown added to the Mark Verified control for non-current entities
- Pre-populated from the entity's current `sourceId` (from loaded entity data)
- Optional note field alongside the dropdown
- "+ Add source" shortcut in the dropdown opens the Sources panel
- "No sources yet" nudge in the Mark Verified control when hospital has no sources
- Typecheck passes

**What can be tested:**

- Mark Verified with a pre-selected source → entity citation updated, source line shows
  new source name immediately (optimistic update)
- Mark Verified with no source selected → entity verified, no source citation written
  (existing behavior preserved)
- Mark Verified fails → reverts (existing revert logic continues to work)
- Pre-population: re-opening Mark Verified for an entity shows its last used source
- Entities with `urgency === "current"` show no dropdown (same as today — "✓ Verified")

**Why last:** This is the highest-complexity frontend change. It requires the Sources panel
(Milestone C) to already be present — the source list loaded on page mount is shared state
used by both the panel and the selector. Requires Milestone B (API must accept and persist
`sourceId`/`evidenceNote`). Shipping it last means the full editorial loop is testable as
the final deliverable.

**Milestone D dependencies:** Milestones B and C (and transitively A).

---

## Part 5 — Recommended Build Sequence

```
Milestone A  →  Milestone B  →  Milestone C             →  Milestone D
(Sources       (Evidence         (Citation display +         (Mark Verified
 CRUD API)      fields on         Sources panel on            with source)
                entities)         Review Page)
```

### Why this order is safest

**A before B:** Postgres FKs require the referenced table to exist before the referencing
column can be created. `hospital_sources` must be pushed before the `source_id` columns.

**B before C:** The Hospital Review Page fetches entities from the API. Until the API
returns `sourceName`, there is nothing to display.

**C merges what were previously milestones C and D:** Citation display (read-only) and
the Sources panel are shipped together because one without the other is not a useful
editorial state. Citation display alone leaves the editor seeing citations they cannot
populate from the UI (they'd need `curl`). The Sources panel alone would show a management
surface with no corresponding citation display. Together they form the first coherent
editor-visible state: "see what was used, manage what you use."

**C before D:** The Source selector in Mark Verified needs the loaded sources list, which
the Sources panel (now part of C) adds to the page state. The editor should also be able
to see and create sources (C) before being asked to select one during Mark Verified (D).

**Each milestone is independently deployable.** Milestones A and B are API-only with no
visible UI change. Milestone C is the first editor-visible state — fully backward-
compatible (citation display is additive; panel is collapsed by default; existing Mark
Verified continues to work unchanged). Milestone D completes the loop.

---

## Part 6 — Risks

### Schema Risks

**Risk: ALTER TABLE ADD COLUMN on a large table.**
All 8 entity tables receive 2 new nullable columns. In PostgreSQL, `ALTER TABLE ADD COLUMN`
for a nullable column without a default is instantaneous — it does not rewrite the table.
No lock duration risk for the dataset sizes Atlas operates at today or in the foreseeable
future (hand-curated editorial data, not telemetry).
**Severity: Low.**

**Risk: FK from entity tables to `hospital_sources`.**
The FK is `ON DELETE RESTRICT`. Sources are never deleted — they are deactivated via
`active: false`. The RESTRICT constraint is a database-level safety net ensuring that if a
deletion were ever attempted (e.g. via a direct SQL query), it would produce an error
rather than silently nulling citations on N entities. There is no deletion UI; the risk of
accidental citation loss via the application is zero.
**Severity: Low.**

**Risk: Shared entities (departments, facilities, guides, doctors).**
As described in Part 3.1: source citations on shared entities are entity-level, not
hospital-context-level. In practice, a canonical Cardiology department row used by two
hospitals will have one source citation — whichever hospital's editor verified it last.
For MVP with a small number of hospitals, this is acceptable. As the hospital count grows,
this could become a visible inconsistency (editor at Hospital A sees "source: Hospital B's
website" on their Cardiology record). This is not a new problem introduced by ATLAS-012 —
it is the same "shared entity, entity-level verification" behavior ATLAS-011 already ships.
**Severity: Low for MVP. Known limitation, documented.**

### Migration Risks

**Risk: `db push` in production.**
Atlas uses Drizzle push (no migration files). Push-based schema sync applies changes
directly from the current schema state. All ATLAS-012 changes are additive: new table,
nullable columns. No column renames, no drops, no defaults changing. This is the safest
possible class of schema change for push-based sync.
**Severity: Low.**

**Risk: drizzle-zod schema regeneration.**
After adding the new columns, `createInsertSchema` and `createUpdateSchema` will
automatically pick up `sourceId` and `evidenceNote` as optional fields. No manual
drizzle-zod configuration changes should be needed. However, the omit lists in each
entity's schema file (which omit `id`, `createdAt`, `updatedAt`) do **not** omit
`sourceId` or `evidenceNote` — they should be settable through the update schema. Verify
that no entity schema file needs `sourceId`/`evidenceNote` added to its omit list after
generation.
**Severity: Low. Verify during Milestone B.**

### UI Risks

**Risk: Hospital Review Page file size.**
The page is already ~700 lines. After Milestone D it could reach 1,100–1,200 lines.
Mitigation: extract `sources-panel.tsx` and `mark-verified.tsx` as sibling files (as
described in Part 3.5). This keeps each file focused and testable.
**Severity: Low with mitigation.**

**Risk: Source selector adds visual complexity to Mark Verified.**
The design doc acknowledges this: "Source selection adds a step that will sometimes feel
unnecessary." The mitigation built into the design is pre-population (same source
one-click accept) and optional (never blocking). In practice the risk is low: a familiar
hospital with established sources requires zero extra interaction on the common path.
**Severity: Low.**

**Risk: Optimistic update with source citation.**
Today's `patchVerified()` does an optimistic update of `verified`/`lastVerifiedAt` then
reverts on error. The extended `patchVerifiedWithSource()` must also optimistically update
`sourceId`/`sourceName`/`evidenceNote` on the entity row, and revert all four fields on
error. The revert logic must capture the original source citation (not just original
`verified`/`lastVerifiedAt`) before the optimistic update.
**Severity: Low. A known extension of existing patterns; requires care in implementation.**

### Editorial Workflow Risks

**Risk: Editors skip source selection entirely.**
This is intentional, not a risk — source selection is optional. The system is explicitly
designed so that an entity can be marked verified without a source. Editors who skip source
selection consistently are not breaking anything; they just don't get the re-discovery
benefit. The nudge ("No sources recorded for this hospital") is the only prompt. No gate,
no warning beyond the first nudge.
**Severity: None (by design).**

**Risk: Source data drifts (URLs change, phone numbers change).**
This is a real operational risk. A source with an outdated URL is not worse than having
no source at all — the editor ignores it. But the design's mitigation (active flag: mark
old source inactive, create new one) requires the editor to maintain it. For MVP with one
or a few editors, this is manageable. The risk grows with scale.
**Severity: Low for MVP.**

### Future AI Integration Risks

**Risk: Source URLs are only in `url_or_contact` (free text).**
For future AI change detection, the ideal input is a structured, validated URL. The current
design stores a free-text field that might contain a URL, a phone number, a physical desk
description, or nothing. For `official-website` and `govt-portal` type sources, the value
should always be a URL — but this is not enforced at the DB or API layer (only loosely at
the UI level). Mitigation: for Milestone A, add a note in `hospital-sources.repository.ts`
(a comment, not a constraint) that `url_or_contact` for website-type sources is expected
to be a valid URL, and that a future AI capability will rely on this. When AI integration
begins, a stricter validation pass on `official-website`/`govt-portal` type sources can
be added via a targeted migration.
**Severity: Low. Known limitation; documented for future.**

**Risk: No Evidence history means no training data for AI.**
The MVP Evidence storage (overwrite on entity row) produces no historical record. Future
AI reliability inference requires 12+ months of history (design doc Part 10, Later
section). The Evidence history table is explicitly deferred. There is no "we need to build
it now" risk — the design is correct. The risk is that if the history table is deferred
indefinitely, the AI features that depend on it are also blocked indefinitely.
**Severity: Low for ATLAS-012. A scoping reminder for the future roadmap.**

---

## Part 7 — Self-Critique

### Is the milestone breakdown too granular?

Milestones A and B could be merged: create the `hospital_sources` table and add the
evidence columns to entities in one combined schema push, with one combined OpenAPI update
and one codegen run. The risk of merging is wider blast radius if codegen breaks or if the
push encounters an unexpected issue. Keeping them separate means each schema push is
smaller and easier to diagnose if something goes wrong. The cost is one extra codegen run.
**Verdict: keep A and B separate.**

### Are all 8 entity PATCH routes really needed in Milestone B?

Yes, but the scope should be clarified: not all 8 PATCH routes are equally used by the
Hospital Review Page. The editorial workflow currently verifies: hospitals, departments,
facilities, guides, opd_schedules, registration_guidance, doctors, and doctor_affiliations.
All 8 are in scope. However, if implementing all 8 in parallel creates too large a diff,
the safest sub-ordering within Milestone B is: start with `hospitals` (simplest, tested
first), then the 5 shared-entity tables, then `doctor_affiliations` (most critical per
ATLAS-011's cadence note).

### Is `sourceName` in the GET response the right approach?

The alternative is: load sources separately (one extra fetch on the review page), look up
names in the frontend by `sourceId`. This avoids changing 8 GET responses but requires
an extra round-trip and frontend join logic.

The chosen approach (LEFT JOIN in the query, `sourceName` in the response) is consistent
with how Atlas handles denormalization elsewhere (e.g. doctor affiliation queries join
doctor names). It keeps the frontend code simple and avoids a cascading N+1 pattern.
**Verdict: JOIN in the query. Consistent with existing patterns.**

### Should the Sources panel be a separate route?

The design doc is explicit: Zero Navigation. The Sources panel lives on the Hospital
Review Page, collapsed by default. Creating a separate `/admin/editorial/hospitals/{slug}/sources`
route would require the editor to navigate away from the review flow to manage sources —
exactly what the design prohibits.
**Verdict: no separate route.**

### Is there a simpler way to handle the `source_id` FK on shared entities?

An alternative: put `source_id` and `evidence_note` on the join tables
(`hospital_departments`, `hospital_facilities`, `hospital_guides`) instead of the entity
tables. This would give per-hospital source citations for shared entities — the "right"
answer conceptually.

Why this is not recommended: it would require every join-table query that reads verification
context to also join the source. The join tables are currently very thin (just IDs + the
entity's own `verified`/`lastVerifiedAt` pulled in via the entity join). More
importantly, it would diverge from ATLAS-011's existing "verification lives on the entity
row" pattern, creating an inconsistency in the data model that would need to be explained
and maintained. The Foundation First principle says: only change the foundation when
explicitly requested, not to anticipate future needs.
**Verdict: source citation on entity rows, consistent with ATLAS-011.**

### The risk table said "8 repositories modified." Is there a way to reduce this?

Not meaningfully. Each entity has its own repository with its own query structure. The
update path (accept optional `sourceId`/`evidenceNote`) and the read path (LEFT JOIN
hospital_sources) are genuinely per-entity. A shared helper (e.g.
`buildSourceJoin(table)`) could reduce duplication in the JOIN clause construction, but
this is a code-quality improvement, not a risk reduction. The simplest implementation adds
the same 4-line JOIN to 8 queries. **Verdict: accept the repetition; extract only if
Drizzle's query builder makes a shared helper natural.**

---

## Part 8 — Milestone Summary

| Milestone | Scope                                          | Layer(s)               | Risk   | Blocked by |
|-----------|------------------------------------------------|------------------------|--------|------------|
| A         | hospital_sources table + CRUD API (no DELETE)  | Schema, OpenAPI, API   | Low    | —          |
| B         | Evidence fields on 8 entity tables             | Schema, OpenAPI, API   | Low    | A          |
| C         | Citation display + Sources panel on Review Page| Frontend               | Low    | A, B       |
| D         | Source selector in Mark Verified               | Frontend               | Low    | B, C       |

Milestones A and B are API-only with no editor-visible change. Milestone C is the first
editor-visible state: citations on entity rows and source management from within the
review page. Milestone D closes the full ATLAS-012 MVP loop.

---

## Appendix: Layer Checklist

For each entity type that receives evidence fields, verify the following before Milestone B
is considered complete:

| Entity                | Schema | OpenAPI | Codegen | Repository (update) | Repository (read join) | Route handler |
|-----------------------|--------|---------|---------|----------------------|------------------------|---------------|
| Hospital              | ☐      | ☐       | ☐       | ☐                   | ☐                      | ☐             |
| Department            | ☐      | ☐       | ☐       | ☐                   | ☐                      | ☐             |
| Facility              | ☐      | ☐       | ☐       | ☐                   | ☐                      | ☐             |
| Guide                 | ☐      | ☐       | ☐       | ☐                   | ☐                      | ☐             |
| Doctor                | ☐      | ☐       | ☐       | ☐                   | ☐                      | ☐             |
| Doctor Affiliation    | ☐      | ☐       | ☐       | ☐                   | ☐                      | ☐             |
| OPD Schedule          | ☐      | ☐       | ☐       | ☐                   | ☐                      | ☐             |
| Registration Guidance | ☐      | ☐       | ☐       | ☐                   | ☐                      | ☐             |
