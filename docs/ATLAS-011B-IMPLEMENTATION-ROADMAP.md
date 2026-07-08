# ATLAS-011B — Editorial Workflow: Implementation Roadmap

**Status:** Implementation planning only. No schema, migration, API endpoint, or frontend
code is included in or implied by this document. This is the pre-implementation architectural
review to be completed before any code is written.

**Reference:** This document is subordinate to the approved design at
`docs/ATLAS-011-EDITORIAL-WORKFLOW-DOMAIN-DESIGN.md`. Where any conflict exists, the design
document wins. This document adds implementation detail, not design decisions.

---

## REVISED SCOPE — Minimum Viable Founder Workflow

_This section supersedes the original Summary at the end of this document. It reflects a
second-pass review with one objective: ship a founder-usable editorial workflow in the
shortest possible implementation path._

### Three milestones move to Later

**1. Source notes (sourceType, sourceNote) — DEFERRED ENTIRELY**

Source notes add accountability and audit trails. They do not answer the question the
founder asks every morning: _"What needs my attention today?"_ Removing source notes from
MVP eliminates schema additions from 9 tables, simplifies the OpenAPI spec, removes the
`sourceType` dropdown from the "Mark Verified" UI, and reduces M1 from 9-table surgery to
a 2-table gap closure.

The founder can verify records with one click. Where they verified the information from
is a later concern. The verification timestamp and boolean are sufficient for daily use.

**2. Hospital Review API (original M7) — ELIMINATED**

The original M7 proposed a new aggregate endpoint
(`GET /editorial/hospitals/:slug`) that returns all editorial data for one hospital in a
single response. Code review shows this is unnecessary: every entity type already has a
by-hospital filter endpoint in the existing codebase:

| Entity                | Existing endpoint                                                 |
| --------------------- | ----------------------------------------------------------------- |
| Departments           | `GET /hospitals/:id/departments`                                  |
| Facilities            | `GET /hospitals/:id/facilities`                                   |
| Doctors               | `GET /hospitals/:id/doctors`                                      |
| OPD Schedules         | `GET /hospitals/:id/opd-schedules`                                |
| Registration Guidance | `GET /registration-guidance/hospital/:hospitalId`                 |
| Guides                | `GET /hospitals/:id/guides/published` ← only gap (published only) |

The only missing endpoint is "all guides for a hospital regardless of status" — one
additional route on the existing hospitals router, not a new editorial API. The Hospital
Review Page makes 6 parallel calls to existing endpoints and applies the Cadence Engine
client-side. No new aggregate API needed.

**3. Inline Edit Panel (original M9) — CONFIRMED DEFERRED**

Already deferred in the first-pass review. Confirmed deferred. Editing links to existing
admin pages with a `?returnTo=` query param for navigation back.

---

### Editorial KPI

**A familiar hospital with no significant changes should be reviewable in under five minutes.**

This is the governing performance constraint for every implementation decision in the
editorial workflow. When two approaches are otherwise equal, the one with fewer clicks,
less navigation, and lower cognitive load is correct. An architectural justification is
required to choose the slower path.

**What this means concretely for each milestone:**

_Today's Work Screen (M6)_
— The screen must load and be scannable within two seconds. The editor must know which
hospital to open first without reading anything. Ordering is strict: never-verified
first, most-overdue first within each group, most-recently-visited last (to avoid
re-opening hospitals that were just reviewed).
— No confirmation dialogs, no tooltips required to understand the page.

_Hospital Review Page (M7)_
— The five-minute clock starts when this page opens. The page must be ready to act on
within three seconds of navigation.
— Overdue and never-verified entities must be **expanded by default**. Current entities
must be **collapsed by default**. The editor should see only what requires attention
without scrolling past current rows to find the overdue ones.
— If a hospital has no overdue entities, the page should make this immediately obvious —
a single "All current" confirmation state, not a list of collapsed rows the editor must
scan to confirm are all green.
— The "Mark Verified" button must be visible on each overdue entity without scrolling
within the entity row. It must not require expanding a submenu or hovering to reveal.

_Mark Verified action_
— Must complete in one click in MVP (no source type dropdown until source notes are
implemented in a later phase).
— The entity row must update to a verified/collapsed state **immediately** after the click
(optimistic UI). The editor must not wait for the server round-trip before moving to the
next entity. If the server returns an error, the row reverts with an inline error message.
— No "Are you sure?" confirmation. Verification is low-stakes and easily corrected by
un-checking `verified` in the admin page if needed.

_Editing (M7, Later)_
— When the editor needs to edit a field, the edit link must be immediately visible on the
entity row — not hidden behind a hover state or a "..." menu.
— In MVP (admin-page editing), the `?returnTo=` param must be present so the editor can
return to the review page in one click after saving. Losing the review context costs
minutes.

**Where to trade off against this KPI:**
The five-minute goal applies to a _familiar_ hospital with _no significant changes_. A
hospital with ten overdue doctors and three corrected OPD schedules may legitimately take
longer. The KPI does not justify skipping verification steps or hiding entities — it
justifies removing unnecessary friction from the verification steps themselves.

---

### Revised milestone sequence

Seven milestones, down from nine. Significantly reduced scope in M1, M3, and M4:

| #   | Milestone                                               | Complexity | Original     | Change                                         |
| --- | ------------------------------------------------------- | ---------- | ------------ | ---------------------------------------------- |
| M1  | Schema gap closure (guides + affiliations only)         | Small      | Small        | Source notes removed                           |
| M2  | Cadence Engine (shared utility)                         | Small      | Small        | Unchanged                                      |
| M3  | OpenAPI spec for `/editorial/queue` only                | Small      | Small–Medium | Scope halved                                   |
| M4  | `lastVerifiedAt` auto-stamp + guides-by-hospital route  | Small      | Small–Medium | Source notes removed; one new tiny route added |
| M5  | Today's Work API                                        | Medium     | Medium       | Unchanged                                      |
| M6  | Today's Work Screen + in-app digest banner              | Medium     | Medium       | Unchanged                                      |
| M7  | Hospital Review Page (parallel existing endpoint calls) | Large      | Large        | Eliminates need for original M7 aggregate API  |
| —   | Source notes                                            | —          | Small–Medium | **LATER**                                      |
| —   | Hospital Review API (aggregate endpoint)                | —          | Medium–Large | **ELIMINATED**                                 |
| —   | Inline Edit Panel                                       | —          | Large        | **LATER**                                      |

### What the founder gets

**After M6 (Today's Work Screen):**
The founder opens Atlas. A prioritized list of hospitals that need attention is waiting.
Overdue and never-verified hospitals surface first. One click per hospital navigates to the
Hospital Review Page. This is the complete "what do I do today?" problem solved.

**After M7 (Hospital Review Page):**
The founder lands on a hospital. Every entity for that hospital is visible — departments,
doctors, OPD schedules, registration guidance, facilities, guides — with urgency labels.
Overdue entities are expanded; current entities are collapsed. One click per entity marks
it verified. Editing opens the existing admin page and returns via browser back-navigation.
The editorial workflow is complete and usable for daily maintenance.

**Later — source notes:**
The founder can begin recording where they verified each piece of information. Adds
accountability and audit history. Does not change daily workflow; adds one step to the
verification action.

**Later — inline edit panel:**
Editing opens in context without navigating away. Completes the Zero Navigation Principle.
The workflow was already usable; this makes it faster.

---

---

## 1. Capability Integration Analysis

Every existing Atlas capability is evaluated below: whether it needs **modification**,
**integration only**, or is **untouched**.

---

### ATLAS-001 — Hospital Management ● Modification Required

**Why modification:** Hospital is the organizing unit of the entire editorial workflow.
The Hospital Review Page centers on hospital slug; Today's Work groups rows by hospital.
Beyond integration, two schema gaps require modification:

1. **Hospital has no `status` field.** Every other entity has `draft`/`published` status;
   Hospital predates this pattern. This gap does not block the review workflow (hospitals
   are always visible to the public), but it means hospitals cannot be filtered by status in
   the editorial queue. The roadmap notes this as a pre-existing debt item, not a new
   requirement.

2. **Hospital has no `sourceType`/`sourceNote` fields.** The source tracking feature
   requires these fields on every entity that carries `verified`/`lastVerifiedAt`. Hospital
   needs them added.

**Existing `PATCH /hospitals/:id`** will be extended to accept `verified`, `lastVerifiedAt`,
`sourceType`, and `sourceNote` as optional update fields. The Mark Verified action on the
Hospital Review Page calls this endpoint.

---

### ATLAS-003 — Guide Management ● Modification Required

**Critical gap discovered in code review:** The `guides` table has `lastVerifiedAt` and
`status` but **no `verified` boolean field**. This is the only entity in the system with
`lastVerifiedAt` but without `verified`. Guides cannot participate in the verification
workflow without this field being added.

**Also required:** `sourceType` and `sourceNote` fields for source tracking.

**Existing `PATCH /guides/:id`** will be extended with the same verified/source fields
once the schema gap is closed.

Beyond the schema fix, guides appear in the Hospital Review Page as a collapsible section
(collapsed when current, expanded when any are overdue). The editor reviews guides in
hospital context, not as standalone entities. No new public page changes required.

---

### ATLAS-004 — Department Management ● Modification Required (schema only)

`departments` has all three core fields (`status`, `verified`, `lastVerifiedAt`) correctly.
**Requires:** `sourceType` and `sourceNote` fields added to the schema.

The existing `PATCH /departments/:id` endpoint extended with verified/source fields.
Departments appear in the Hospital Review Page as a collapsible section, collapsed when
all-current, expanded when any are overdue. No public page changes.

---

### ATLAS-005 — Facility Management ● Modification Required (schema only)

Same pattern as ATLAS-004. `facilities` has correct core fields.
**Requires:** `sourceType` and `sourceNote` fields.

Same Hospital Review Page integration pattern as departments.

---

### ATLAS-006 — Medical Knowledge ● Integration Only

Medical Knowledge is hospital-independent (no hospital FK). It does not appear in the
Hospital Review Page. Instead, it has its own lightweight section in Today's Work — a
separate queue of Medical Knowledge entries past their 365-day cadence.

**Schema:** `medical_knowledge` already has `status`, `verified`, `lastVerifiedAt`.
**Requires:** `sourceType` and `sourceNote` fields (same as all entities above).

The existing `PATCH /medical-knowledge/:id` extended with verified/source fields.
No Hospital Review Page integration. No public page changes.

---

### ATLAS-008 — Doctor Management ● Modification Required

Two sub-entities, two different situations:

**Doctor base record** (`doctors` table): has `status`, `verified`, `lastVerifiedAt`.
Requires `sourceType`/`sourceNote`. Existing `PATCH /doctors/:id` extended.

**Doctor Affiliations** (`doctor_affiliations` table): **Critical gap.** The design assigns
a 90-day cadence to affiliations, but code review shows `doctor_affiliations` has **no
`verified`, `lastVerifiedAt`, or source fields**. Affiliations cannot participate in the
cadence system without these schema additions.

This is the most significant schema gap in the existing codebase. Affiliations are managed
via `PUT /doctors/:id/affiliations` (a bulk replace, not a per-affiliation PATCH). The
Mark Verified action for affiliations will require either:
a. A new `PATCH /doctor-affiliations/:id` endpoint, or
b. Extending the existing `PUT /doctors/:id/affiliations` to accept per-affiliation
verification fields.

Option (a) is cleaner and consistent with the Atlas pattern of one-resource-one-route.

In the Hospital Review Page, doctors appear with their affiliation details inline, and each
affiliation row has its own "Mark Verified" button.

---

### ATLAS-009 — OPD Schedule Management ● Modification Required (schema only)

`opd_schedules` already has `status`, `verified`, `lastVerifiedAt`. Correct.
**Requires:** `sourceType` and `sourceNote` fields.

OPD Schedules appear in the Hospital Review Page nested under the relevant doctor
affiliation, with all `opd_schedule_slots` shown inline (day-of-week, time window).
The editor confirms timings without navigating anywhere. No public page changes.

Existing `PATCH /opd-schedules/:id` extended with verified/source fields.

---

### ATLAS-010 — Registration Guidance Management ● Modification Required (schema only)

`registration_guidance` already has `status`, `verified`, `lastVerifiedAt`. Correct.
**Requires:** `sourceType` and `sourceNote` fields.

Registration Guidance appears in the Hospital Review Page immediately after the hospital
base record (highest patient-friction information). OPD-Schedule-level overrides appear
nested under their owning schedule entry. No public page changes.

Existing `PATCH /registration-guidance/:id` extended with verified/source fields.

---

### Summary table

| Capability | Status       | What changes                                                             |
| ---------- | ------------ | ------------------------------------------------------------------------ |
| ATLAS-001  | Modification | Add `sourceType`/`sourceNote`; extend PATCH; central role in Review Page |
| ATLAS-003  | Modification | Add `verified` (missing), `sourceType`/`sourceNote`; extend PATCH        |
| ATLAS-004  | Modification | Add `sourceType`/`sourceNote`; extend PATCH                              |
| ATLAS-005  | Modification | Add `sourceType`/`sourceNote`; extend PATCH                              |
| ATLAS-006  | Modification | Add `sourceType`/`sourceNote`; extend PATCH; separate MK queue           |
| ATLAS-008  | Modification | Add `verified`/`lastVerifiedAt`/source to affiliations; new PATCH route  |
| ATLAS-009  | Modification | Add `sourceType`/`sourceNote`; extend PATCH                              |
| ATLAS-010  | Modification | Add `sourceType`/`sourceNote`; extend PATCH                              |

No existing capability is fully untouched. Every entity with a `verified`/`lastVerifiedAt`
field receives source note fields. Two entities have structural gaps requiring new fields
beyond source notes: guides (`verified` missing) and doctor affiliations (all three fields
missing).

---

## 2. New Concepts Requiring Implementation

These are concepts that do not exist in any form today and must be built from scratch:

---

**Cadence Engine**
A pure utility (no database, no HTTP) that accepts an entity type and `lastVerifiedAt`
timestamp and returns an urgency level: `overdue`, `due-soon`, `current`, or
`never-verified`. Contains the cadence constants table from the design. Used by the
Today's Work API and the Hospital Review API. Lives in a shared utility location, not
inside any specific route or repository.

---

**Today's Work API**
A new API endpoint (or family of endpoints) under a new `/api/editorial/` path prefix.
Returns a hospital-grouped, urgency-sorted representation of what the editor needs to
review. This is a new aggregate query — not served by any existing endpoint — that joins
hospitals with all their affiliated entities, runs cadence computation, and groups by urgency.
Requires a new `editorial.repository.ts`.

---

**Today's Work Screen**
A new admin frontend page at `/admin/editorial` (or `/admin/`). The opening screen. Shows
the hospital-grouped work list from the Today's Work API. Three sections: overdue, due this
week, never-verified. Each hospital row has a "Review →" link to the Hospital Review Page.
This is a new page with no existing equivalent.

---

**Hospital Review API**
A new endpoint `GET /api/editorial/hospitals/:slug` that returns all editorial data for one
hospital in a single response: the hospital base record plus every affiliated entity (doctors
with affiliations, OPD schedules with slots, registration guidance, departments, facilities,
guides) along with their cadence-computed urgency. This is the most complex query in the
system. It powers the Hospital Review Page.

---

**Hospital Review Page**
A new admin frontend page at `/admin/editorial/hospitals/[slug]`. The central experience.
Shows every entity for one hospital grouped by urgency. "Mark Verified" buttons on each
overdue entity. Edit controls for each entity. In the initial milestone, edit controls link
to the existing admin CRUD pages with a "← Back to review" link. Inline editing is a
subsequent milestone.

---

**Mark Verified Action**
A backend and frontend pair. Backend: extensions to existing PATCH endpoints accepting
`verified: true`, `lastVerifiedAt`, `sourceType`, and `sourceNote`. Frontend: the "Mark
Verified" button and source note capture UI on the Hospital Review Page that call the
appropriate PATCH endpoint and update the UI without a full page reload.

---

**Source Note UI**
The `sourceType` dropdown and `sourceNote` text field that appear alongside each "Mark
Verified" button on the Hospital Review Page. The `sourceType` selector is required before
"Mark Verified" activates (one click, not a text entry). The `sourceNote` text is optional.
After clicking "Mark Verified," the entity row collapses to a verified state inline.

---

**Inline Edit Panel** _(Later milestone)_
A slide-over or inline form that opens within the Hospital Review Page when the editor
clicks an edit control, allowing field edits without navigating away. The most complex UI
component in the editorial workflow. Deferred from the initial Hospital Review Page
milestone to a subsequent one.

---

**Daily Digest**
A mechanism that surfaces overdue summary to the editor. In MVP: an in-app persistent
banner on the Today's Work screen showing the overdue count, which is visible every time
the screen is opened. No email infrastructure required in MVP. Email delivery is a later
addition when notification infrastructure exists.

---

## 3. Milestone Breakdown

Nine milestones, each independently verifiable, each building on the previous:

```
M1 → Schema Completion & Gaps
M2 → Cadence Engine
M3 → OpenAPI Spec: Editorial Endpoints
M4 → Mark Verified: PATCH Extensions (API)
M5 → Today's Work API
M6 → Today's Work Screen (frontend)
M7 → Hospital Review API
M8 → Hospital Review Page (with admin-link editing)
M9 → Inline Edit Panel (Zero Navigation completion)
```

The Daily Digest (in-app banner) is part of M6, not a separate milestone — the banner is
a computed value on the Today's Work screen, not a new system.

---

## 4. Per-Milestone Detail

---

### M1 — Schema Completion and Gap Closure

**Why it exists:**
Two entity types have schema gaps that block the editorial workflow: `guides` is missing
`verified`, and `doctor_affiliations` is missing `verified`, `lastVerifiedAt`, and source
fields entirely. Additionally, every entity with `verified`/`lastVerifiedAt` is missing
`sourceType` and `sourceNote`. All schema work must be done before any API or frontend
work can begin, because all downstream work depends on these fields existing.

**What it delivers:**

- `verified` boolean added to `guides` table
- `verified`, `lastVerifiedAt` added to `doctor_affiliations` table
- `sourceType` (enum: official-website | official-notice | phone-verification | in-person |
  govt-portal | email-confirmation) and `sourceNote` (text, nullable) added to: `hospitals`,
  `departments`, `facilities`, `guides`, `medical_knowledge`, `doctors`,
  `doctor_affiliations`, `opd_schedules`, `registration_guidance`
- All Drizzle schema files updated
- `pnpm --filter @workspace/db run push` applied
- Drizzle-zod derived schemas automatically updated (no manual changes needed)

**Dependencies:** None. This is the foundation of everything else.

**How it will be verified:**

- `pnpm run typecheck` passes across all packages
- `pnpm run lint` passes
- `pnpm --filter @workspace/db run push` succeeds without error
- A manual `SELECT column_name FROM information_schema.columns WHERE table_name = 'guides'`
  confirms `verified` exists; same check for `doctor_affiliations` confirming all new fields

**Complexity: Small**
Mechanical schema additions. The only judgment call is the `sourceType` enum value list —
fixed in the design document. No business logic, no API work, no UI.

---

### M2 — Cadence Engine

**Why it exists:**
The "Needs Review" computed state requires a consistent definition of urgency that is used
in at least two places: the Today's Work API and the Hospital Review API. A shared utility
prevents the cadence constants and urgency logic from being duplicated and diverging.

**What it delivers:**
A pure TypeScript utility module (no database, no HTTP) with:

- A cadence constants object mapping entity types to their review periods in days
- A `computeUrgency(entityType, lastVerifiedAt)` function returning:
  `'never-verified' | 'overdue' | 'due-soon' | 'current'`
- `'never-verified'` when `lastVerifiedAt` is null or `verified` is false
- `'overdue'` when `now() - lastVerifiedAt > cadence days`
- `'due-soon'` when `now() - lastVerifiedAt > cadence - 14 days`
- `'current'` otherwise

**Dependencies:** M1 (schema must exist, though the cadence engine itself doesn't query the DB)

**How it will be verified:**

- The function is a pure utility — testable with inline `console.assert` or a simple test
  runner: feed known timestamps and assert the correct urgency is returned for each entity type
- No database or API running required

**Complexity: Small**
Pure TypeScript, no infrastructure. The cadence constants are defined in the design document.

---

### M3 — OpenAPI Spec: Editorial Endpoints

**Why it exists:**
Atlas is contract-first. No API endpoint is implemented without a corresponding OpenAPI
spec entry. The editorial workflow introduces new endpoints (Today's Work, Hospital Review)
and new optional fields on existing PATCH endpoints. The spec must be written and codegen
run before any route implementation begins.

**What it delivers:**
Updates and additions to `lib/api-spec/openapi.yaml`:

- Extended request schemas for existing PATCH endpoints:
  `hospitals/:id`, `departments/:id`, `facilities/:id`, `guides/:id`,
  `medical-knowledge/:id`, `doctors/:id`, `opd-schedules/:id`,
  `registration-guidance/:id` — each gains optional `verified`, `lastVerifiedAt`,
  `sourceType`, `sourceNote` fields in their update body schema
- New schema for `doctor-affiliations/:id` PATCH (new endpoint, new schema)
- New path: `GET /editorial/queue` — Today's Work response shape (hospital-grouped urgency data)
- New path: `GET /editorial/hospitals/:slug` — Hospital Review response shape (all editorial
  data for one hospital)

After spec changes: `pnpm --filter @workspace/api-spec run codegen` regenerates
`@workspace/api-zod` and `@workspace/api-client-react`.

**Dependencies:** M1 (schema must be finalized so field names are exact)

**How it will be verified:**

- `pnpm --filter @workspace/api-spec run codegen` completes without error
- `pnpm run typecheck` passes — generated Zod schemas compile cleanly
- Review the generated output in `lib/api-zod` and `lib/api-client-react` to confirm the
  new fields and endpoints appear as expected

**Complexity: Small–Medium**
The OpenAPI spec changes are numerous (touching all existing PATCH schemas) but individually
simple: adding optional fields to existing schemas. The new response shapes for
`/editorial/queue` and `/editorial/hospitals/:slug` are the only structurally new schemas
and require careful design to represent the grouped, urgency-annotated data correctly.

---

### M4 — Mark Verified: PATCH Extensions (API)

**Why it exists:**
The Hospital Review Page's "Mark Verified" button needs an API to call. This milestone
implements the backend of the Mark Verified action by extending the existing PATCH routes
and adding the new affiliation PATCH route.

**What it delivers:**

- All existing PATCH handlers updated to accept and persist `verified`, `lastVerifiedAt`,
  `sourceType`, `sourceNote` in their update body — routing these through the existing
  repository `update()` functions (which accept a partial field map)
- New `PATCH /doctor-affiliations/:id` route for per-affiliation verification
- New entry in `artifacts/api-server/src/validators/doctor-affiliations.ts` re-exporting
  the generated schema
- The logic for `lastVerifiedAt`: if the PATCH body contains `verified: true` and no
  explicit `lastVerifiedAt`, the route handler sets `lastVerifiedAt: new Date()` — the
  client never sends a raw timestamp; it sends `verified: true` and the server timestamps it

**Dependencies:** M1 (schema fields must exist), M3 (OpenAPI spec and Zod schemas must
be generated)

**How it will be verified:**

- `curl -X PATCH /api/doctors/1 -d '{"verified": true, "sourceType": "official-website",
"sourceNote": "confirmed from Apollo Chennai site"}'` → 200 with updated fields
- Follow-up `GET /api/doctors/1` shows `verified: true`, `lastVerifiedAt` is a recent
  timestamp, `sourceType` and `sourceNote` are stored
- Same test for each entity type: hospitals, departments, facilities, guides,
  medical-knowledge, doctor-affiliations, opd-schedules, registration-guidance
- `pnpm run typecheck` passes

**Complexity: Small–Medium**
The pattern is identical for each entity type — extend the update body schema, pass fields
through to the repository. The only non-mechanical part is the `lastVerifiedAt` auto-stamp
logic (set at route layer, not repository layer, consistent with how slugs are generated).
Nine repetitions of the same simple pattern.

---

### M5 — Today's Work API

**Why it exists:**
The Today's Work screen needs a single endpoint that returns a prioritized, hospital-grouped
summary of what needs review. This cannot be assembled from existing list endpoints without
either N+1 queries or complex client-side aggregation. A dedicated editorial repository
handles this as a single, efficient query.

**What it delivers:**

- New `artifacts/api-server/src/repositories/editorial.repository.ts`
  — one function: `getEditorialQueue()` returning hospitals grouped with their urgency data
  — joins hospitals with all affiliated entities, applies Cadence Engine urgency computation,
  sorts: never-verified → overdue → due-soon, omits all-current hospitals from the active
  queue (returns them in a separate `allCurrentCount` summary field)
- New `artifacts/api-server/src/routes/editorial/index.ts`
  — `GET /editorial/queue` calling the repository function
- New validator re-export in `artifacts/api-server/src/validators/editorial.ts`
- Route registered in `artifacts/api-server/src/routes/index.ts`

**Response shape (conceptual — exact shape defined in OpenAPI spec from M3):**

```
{
  neverVerified: [{ hospitalSlug, hospitalName, city, itemCount }],
  overdue:       [{ hospitalSlug, hospitalName, city, itemCount, mostOverdueEntityType, daysOverdue }],
  dueSoon:       [{ hospitalSlug, hospitalName, city, itemCount, dueDateNearest }],
  allCurrentCount: number,
  lastReviewedHospitalSlug: string | null
}
```

**Dependencies:** M2 (Cadence Engine), M3 (OpenAPI spec), M4 (PATCH extensions don't affect
this endpoint but M3 spec codegen must be clean)

**How it will be verified:**

- `curl /api/editorial/queue` with seeded data returns JSON with hospitals correctly
  classified by urgency
- Verify Apollo Hospitals (seeded OPD schedules from Jan 2025) appears in `overdue` with
  correct entity count
- Verify a freshly-verified hospital appears in `allCurrentCount`, not in any active section
- `pnpm run typecheck` passes

**Complexity: Medium**
The repository function is the most complex query in the system so far — it joins across 8+
tables, aggregates by hospital, and applies urgency computation. The complexity is in the
query design: one carefully written SQL join with the Cadence Engine applied in-process,
rather than trying to compute urgency in SQL. This is manageable but requires thought about
performance at scale (see Risk section).

---

### M6 — Today's Work Screen

**Why it exists:**
The editorial workflow needs an entry point the editor actually opens. This milestone
delivers the opening screen — hospital-grouped, urgency-sorted, with one action per row.
It also includes the in-app daily digest banner (the overdue count at the top), which
requires no new infrastructure beyond reading the queue data already fetched for the screen.

**What it delivers:**

- New Next.js Server Component at `artifacts/atlas-next/app/admin/editorial/page.tsx`
- Fetches from `GET /api/editorial/queue` via a new `artifacts/atlas-next/lib/editorial.ts`
  server-side wrapper (follows existing `lib/<entity>.ts` pattern — degrades to empty state
  on failure)
- Three sections rendered: START HERE (overdue + never-verified) / COMING UP THIS WEEK /
  collapsed current count
- Each hospital row shows name, city, item count, urgency indicator, and a "Review →" link
  to `/admin/editorial/hospitals/[slug]`
- In-app banner: "X hospitals need attention" at the top of the page when overdue count > 0
- "Picked up where you left off" line: the last hospital review visited, stored in
  `localStorage` (not a server-side concept — client-side state only)

**Dependencies:** M5 (Today's Work API)

**How it will be verified:**

- Screenshot of `/admin/editorial` shows overdue hospitals in the START HERE section
  (seeded data from ATLAS-011A provides test cases)
- Refreshing the page after marking one hospital verified (via curl or direct admin edit)
  causes that hospital's row to disappear from the overdue section on next load
- Page degrades gracefully: if the editorial queue API is down, the screen shows an empty
  state with a message, not a crashed page
- "Review →" links are present on each hospital row

**Complexity: Medium**
A new Server Component following existing patterns. The data-fetch wrapper follows the
established `lib/<entity>.ts` shape. The visual design is a list — no complex component
architecture. The "picked up where you left off" state in `localStorage` is the only
client-side piece.

---

### M7 — Hospital Review API

**Why it exists:**
The Hospital Review Page needs all editorial data for one hospital in one HTTP request.
Fetching it through multiple calls to existing list endpoints would create N+1 requests and
force the page to assemble urgency data client-side. A dedicated endpoint returns everything
needed for one review session in one roundtrip.

**What it delivers:**

- New function in `editorial.repository.ts`: `getHospitalEditorialReview(slug)` — queries
  all entities for one hospital with full field values and urgency annotation
- New route `GET /editorial/hospitals/:slug` added to `artifacts/api-server/src/routes/editorial/index.ts`
- Response includes:
  — Hospital base record with urgency
  — Registration Guidance (hospital-level, if any) with urgency
  — All OPD schedules with their slots and urgency, nested under doctor affiliation
  — All doctor affiliations with their base doctor record and urgency (two urgency values:
  affiliation urgency and base doctor urgency may differ)
  — All departments associated with this hospital + urgency
  — All facilities associated with this hospital + urgency
  — All guides associated with this hospital + urgency
- 404 if hospital slug not found

**Dependencies:** M2 (Cadence Engine), M3 (OpenAPI spec)

**How it will be verified:**

- `curl /api/editorial/hospitals/apollo-hospitals-chennai` returns complete response with
  all affiliated entities and urgency annotations
- Entities are ordered correctly: never-verified and overdue before current within each
  section
- Doctor affiliations include nested OPD schedule and slot data
- Registration Guidance appears with correct urgency
- 404 returned for unknown slug
- `pnpm run typecheck` passes

**Complexity: Medium–Large**
The query is complex — it must assemble data from 8+ tables for one hospital, including the
ternary affiliation relationship (doctor × hospital × optional department) established in
ATLAS-008. The key challenge is the OPD schedule slots being nested under affiliations under
doctors. The response shape must be carefully designed in the OpenAPI spec (M3) before this
query is written.

---

### M8 — Hospital Review Page (admin-link editing)

**Why it exists:**
The Hospital Review Page is the central editorial experience. This milestone delivers a
working, complete review page where the editor can:

- See all entities for one hospital, grouped by urgency
- Mark any entity verified with a source note
- Edit any entity (via link to the existing admin page, with a "← Back to review" link on
  return)

Inline editing (the full Zero Navigation Principle) is deferred to M9. This milestone
delivers a complete, useful review experience first, with the best-possible editing UX in
a subsequent milestone.

**What it delivers:**

- New Next.js Client Component at
  `artifacts/atlas-next/app/admin/editorial/hospitals/[slug]/page.tsx`
  — Client Component because "Mark Verified" actions require interactive mutation without
  full page reload
- Fetches from `GET /api/editorial/hospitals/:slug` via `editorial.ts` wrapper
- Renders all entity sections: Hospital base / Registration Guidance / OPD Schedules (with
  slots inline) / Doctors & Affiliations / Departments / Facilities / Guides
- Overdue entities expanded by default; current entities collapsed
- "Mark Verified" button on each overdue/never-verified entity:
  — Shows `sourceType` dropdown (required) and `sourceNote` text field (optional)
  — On submit: calls `PATCH /api/<entity>/<id>` with `{ verified: true, sourceType, sourceNote }`
  — On success: entity row updates to verified state inline, without full reload
  — On failure: explicit error message, entity row stays in overdue state
- Edit links on each entity: `[Edit ↗]` navigating to the existing admin page for that
  entity. The admin pages already exist; no changes to them are needed here.
- A `?returnTo=/admin/editorial/hospitals/[slug]` query param added to each edit link
  so the admin page's Save button (future work) can redirect back. Note: existing admin pages
  do not currently have "save and return" behavior — this will produce a "← Back" browser
  navigation pattern for now, which is acceptable.

**Dependencies:** M4 (Mark Verified PATCH endpoints), M7 (Hospital Review API)

**How it will be verified:**

- Screenshot of `/admin/editorial/hospitals/apollo-hospitals-chennai` shows all seeded entities
  grouped by urgency
- Clicking "Mark Verified" on an overdue OPD Schedule → source type dropdown appears →
  selecting "official-website" and clicking confirm → entity row changes to verified state
  inline → the queue count on the screen decrements
- Full page reload after verification confirms the entity is no longer in the overdue section
- Edit link for a doctor navigates to `/admin/doctors/[id]`
- Page degrades gracefully if the hospital review API returns an error

**Complexity: Large**
The most complex frontend milestone. The Hospital Review Page is a multi-entity, interactive
page with optimistic UI updates (the row should update immediately, not after a round-trip
wait). The data model is hierarchically nested (doctors → affiliations → OPD schedules →
slots). The page must handle 8 entity type sections with consistent urgency-first ordering.
This is the largest single implementation unit in the roadmap.

---

### M9 — Inline Edit Panel (Zero Navigation completion)

**Why it exists:**
M8 delivers a working review page that links out to existing admin pages for editing. This
is acceptable but breaks the Zero Navigation Principle when the editor needs to correct a
field. M9 completes the principle by making edits open in context — a slide-over panel or
inline-expandable form within the Hospital Review Page — so the editor never loses their
scroll position or review context.

**What it delivers:**

- A reusable slide-over panel component (`EditPanel`) that accepts an entity type and ID,
  renders the relevant edit form inside the panel, and closes on save
- Entity-specific form content within the panel: each entity type's editable fields rendered
  as a compact form (reusing form logic from admin pages where possible)
- On save: the panel closes, the entity row on the Hospital Review Page updates with new
  field values (re-fetched or updated optimistically)
- The existing `[Edit ↗]` links replaced by `[Edit]` controls that open the panel instead
  of navigating away

**Dependencies:** M8 (the Hospital Review Page must exist before the inline panel can be
built into it)

**How it will be verified:**

- Clicking `[Edit]` on an OPD Schedule opens a panel showing the schedule's fields
- Editing a timing and saving closes the panel; the updated timing is visible on the
  review page without a full reload
- The editor's scroll position on the review page is preserved after saving
- Closing the panel without saving leaves the entity unchanged

**Complexity: Large**
The slide-over panel is a new UI pattern not yet present in the Atlas codebase. Each entity
type needs its own form content. The panel must handle the full edit lifecycle (loading
state, validation, error display, success state) for 8 entity types without navigating away.
This is significant UI work but has no database or API dependencies beyond what M4 already
delivers — the PATCH endpoints already accept field updates.

---

## 5. Architectural Risks

---

### Risk 1: Cadence computation in two layers ← HIGH priority to resolve

**Problem:** The Cadence Engine (M2) is a shared utility. However, there is a temptation
to re-implement cadence logic directly in SQL (`CASE WHEN now() - last_verified_at > 60
THEN 'overdue' ...`) inside the repository queries to avoid post-query processing. If this
happens, the cadence constants will exist in two places (the utility and the SQL), and any
change to a cadence period must be made in both. This is a classic source of drift.

**Recommendation:** The Cadence Engine must be the single location for cadence constants
and urgency computation. Repository functions return raw `lastVerifiedAt` and `verified`
values; urgency is computed in-process after the query returns. No urgency logic inside SQL.

---

### Risk 2: The Hospital Review API response shape may be over-designed ← MEDIUM

**Problem:** The `GET /editorial/hospitals/:slug` endpoint needs to return a hierarchical
response — hospitals → affiliations → OPD schedules → slots — that doesn't match any
existing Atlas response shape. If this shape is too deeply nested in the OpenAPI spec, it
becomes hard to maintain and to type correctly. If it's too flat, the frontend must
reassemble the hierarchy.

**Recommendation:** Design the response as nested objects (affiliation contains its OPD
schedules; OPD schedule contains its slots), but limit nesting to three levels maximum.
Registration Guidance appears as a top-level sibling alongside the hospital base record,
not nested under a hospital object within the hospital object. Define the shape carefully
in the OpenAPI spec (M3) before writing any queries.

---

### Risk 3: Doctor Affiliations PATCH is a new route pattern ← MEDIUM

**Problem:** Doctor Affiliations are currently managed via `PUT /doctors/:id/affiliations`,
which does a bulk replace of all affiliations for a doctor. There is no `PATCH` endpoint
for a single affiliation by ID. Adding one introduces a new route pattern that doesn't
match the existing affiliation management flow. If the bulk `PUT` and the new `PATCH` are
used in different contexts, they can produce conflicting states (e.g. a `PUT` that replaces
all affiliations can overwrite a `sourceNote` that was set by the editorial PATCH).

**Recommendation:** The new `PATCH /doctor-affiliations/:id` must be isolated from the
bulk `PUT` — the `PUT` must preserve `sourceType`, `sourceNote`, `verified`, and
`lastVerifiedAt` from any existing rows when performing a bulk replace, rather than
resetting them. This needs explicit handling in the `PUT` route: merge-update rather than
delete-and-recreate.

---

### Risk 4: Today's Work query performance at scale ← MEDIUM (future)

**Problem:** The `getEditorialQueue()` repository function joins across 8+ tables for every
hospital in the database. At small scale (hundreds of hospitals) this is fast. At the
platform's target scale (tens of thousands of hospitals), this query will be slow without
an index strategy and possibly a materialized intermediate table.

**Recommendation:** For MVP (< 1,000 hospitals), no optimization is needed. Add a note to
`docs/ROADMAP.md` that the editorial queue endpoint will need a database index review and
possibly a pre-computed summary table when the platform exceeds 5,000 hospitals. The
Cadence Engine being in-process (not in SQL) makes adding a caching layer straightforward:
cache the raw query results and apply cadence computation fresh on each request.

---

### Risk 5: Guides `verified` field gap — existing published records ← LOW but immediate

**Problem:** When `verified` is added to `guides` in M1, all existing guide rows will have
`verified: null` or `false` (depending on the default chosen). Any guides that were
previously treated as "verified" (editorially, even if the field didn't exist) will now
appear in the "never-verified" queue, potentially creating a large backlog on first launch.

**Recommendation:** In M1, add `verified` to `guides` with a default of `false`. Accept
that previously-created guides will appear as never-verified — this is accurate; they were
never formally verified against the new system. The editor will work through them. Do not
set `verified: true` retroactively on existing records without checking the real-world
source; that would defeat the purpose of the field.

---

### Risk 6: Inline editing replicates admin form logic ← MEDIUM (M9 only)

**Problem:** The Inline Edit Panel (M9) needs form fields for each entity type. The
existing admin pages already have those form fields. If the panel duplicates this logic,
maintaining both the admin form and the panel form doubles the maintenance burden when a
new field is added to any entity.

**Recommendation:** Extract the form fields for each entity type into a shared component
that can be rendered both in the existing admin page and in the slide-over panel. The admin
page becomes a wrapper around the shared form component. This is additional M9 scope but
prevents permanent duplication. If extraction is too costly, accept the duplication in M9
with a clear note in `docs/ROADMAP.md` that admin forms and review panel forms are
intentionally duplicated and must be kept in sync.

---

## 6. What Should NOT Be Built in MVP

The following items from the approved design are explicitly deferred from the MVP
implementation:

**Per-hospital cadence overrides**
Default cadences are system-wide. No individual override mechanism. The system starts with
consistent cadences; edge cases are handled by the editor using judgment, not configuration.

**Previous verification snapshot / version history**
No history tables, no snapshots of previous field values. The existing `lastVerifiedAt`,
`verified`, and `status` fields are sufficient for MVP. Full history is a Later milestone.
See Part 9 of the design document.

**AI change detection, document summarization, consistency flagging, staleness prediction**
All four AI features are explicitly deferred. The editorial workflow is entirely human-driven
in MVP.

**Email/push notification delivery**
The in-app daily digest banner (on the Today's Work screen) is sufficient. No email
infrastructure, no push notification system, no external notification service.

**Medical Knowledge in the Hospital Review Page**
Medical Knowledge is hospital-independent. It appears in its own lightweight section in
Today's Work (a separate queue), not in the Hospital Review Page. The Hospital Review Page
only shows hospital-affiliated entities.

**"Picked up where you left off" server persistence**
This is `localStorage` only. No server-side last-review tracking. This is intentionally
kept simple; if the browser is cleared, the state resets. That is acceptable for MVP.

**Weekly digest option**
One daily in-app banner. No configurable frequency.

**Broken source link detection**
No background link monitoring. If a source URL is dead, the editor discovers it when they
next try to re-verify using that source. No automated detection in MVP.

**Admin authentication**
Admin pages remain unauthenticated per the existing `docs/ROADMAP.md` note. The editorial
workflow is built without assuming auth exists. This will be addressed when authentication
is introduced as a separate capability.

---

## 7. Philosophy Compliance Review

---

### Contract First ✓ — Solid, but one risk

Every new API endpoint is in M3 (OpenAPI spec) before any route is written (M4, M5, M7).
The PATCH extensions to existing endpoints are spec-first via the same M3 milestone.

**Risk to watch:** M3 covers two response shapes (Today's Work and Hospital Review) that
are more complex than any existing Atlas response. There will be a temptation to write the
query first and derive the spec from the output. This must be resisted. The spec shapes
should be drafted from the design document's wireframes, reviewed for completeness, and
only then implemented in the repositories.

---

### Foundation First ✓ — Well structured

The milestone sequence correctly builds from schema → utility → spec → API → frontend.
No milestone reaches into a later layer before the foundation is in place.

**One exception to flag:** M9 (Inline Edit Panel) revisits M8 (Hospital Review Page) to
replace external links with inline forms. This is additive, not a rewrite — M8 is already
functional when M9 starts. This is acceptable phasing, not a foundation violation.

---

### Graceful Degradation ✓ — Must be explicit in implementation

The Today's Work screen (M6) and Hospital Review Page (M8) both fetch from new editorial
API endpoints. Both must follow the established pattern:

- If `GET /api/editorial/queue` fails → Today's Work screen renders an empty state with
  a clear message, not a crashed page or a spinner that never resolves
- If `GET /api/editorial/hospitals/:slug` fails → Hospital Review Page renders a
  `<Entity>LookupError`-style error page, not blank

The `editorial.ts` server-side wrapper in atlas-next must follow the same degradation
contract as all other `lib/<entity>.ts` files: list functions return `[]` on failure, detail
functions throw a typed lookup error for non-404 failures.

**Risk:** Because the editorial endpoints return complex nested data (not simple flat
entities), the "degrade to empty" contract must cover partial failures — e.g. if OPD
schedule data loads but doctor data fails. Recommendation: treat the Hospital Review API
as an all-or-nothing response. If the endpoint fails, show an error. Do not attempt to
render a partial hospital review from incomplete data.

---

### Founder-first Workflow ✓ — The milestones support this but M8 is where it matters

Every milestone is evaluated against one test: does this make the editor's daily work
easier than the day before? The milestone sequence supports this:

- After M6: the editor has Today's Work — they no longer need to manually scan all admin
  pages to find what needs attention
- After M8: they can act on what Today's Work surfaces without navigating across multiple
  admin pages

The risk is M8 complexity. A Hospital Review Page that is slow to load, hard to scan, or
produces errors on partial data will make the editor's work harder, not easier. Performance
and error handling in M8 are not optional.

---

### Zero Navigation Principle ✓ — Partially satisfied in MVP, fully satisfied in M9

M8 satisfies Zero Navigation for the Mark Verified action: the editor can verify every
entity for a hospital without navigating away. It does not satisfy Zero Navigation for
editing: the editor must navigate to an existing admin page to change a field.

This is explicitly acknowledged and accepted as the M8 state. M9 completes the principle.

**Implementation must not silently regress the principle.** If an edit link in M8 opens
a new tab (target="\_blank"), the context loss is softer but the principle is still violated
for the return journey. Edit links should navigate in the same tab, with the admin page
preserving a return URL in the query string for the editor to navigate back.

---

### Every Feature Must Reduce Editor Workload ✓ — With one caveat

The one feature that could increase workload if implemented carelessly: the `sourceType`
required dropdown before "Mark Verified." One click saves future re-verification time,
but if the dropdown is slow to appear, has too many options, or requires the editor to
scroll through choices, it becomes friction on every verification action.

**Implementation note:** The `sourceType` dropdown must appear instantly (no async load),
have at most 6 options (fixed enum), and default to the most recently used type for that
entity if one exists. This is a UX detail but a real workload concern at scale.

---

## 8. Implementation Complexity

| Milestone | Complexity   | Reason                                                                                                     |
| --------- | ------------ | ---------------------------------------------------------------------------------------------------------- |
| M1        | Small        | Mechanical schema additions across multiple files; no logic, no API, no UI                                 |
| M2        | Small        | Pure TypeScript utility function; pure function with no infrastructure dependencies                        |
| M3        | Small–Medium | Numerous spec changes but individually simple; two complex new response shapes require careful design      |
| M4        | Small–Medium | Same PATCH extension pattern repeated 9 times; new affiliation PATCH route is the only non-mechanical part |
| M5        | Medium       | Complex multi-table aggregation query; new concept in the codebase (cross-entity editorial view)           |
| M6        | Medium       | New Server Component page following established patterns; digest banner is a derived value, not new infra  |
| M7        | Medium–Large | Hierarchically nested response across 8+ tables; most complex repository query in the codebase             |
| M8        | Large        | Most complex frontend page in the codebase; multi-entity interactive page with optimistic UI updates       |
| M9        | Large        | New UI pattern (slide-over panel); must work for 8 entity types; risk of form logic duplication            |

Total: two Small, two Small–Medium, two Medium, one Medium–Large, two Large milestones.

---

## 9. Recommended Implementation Order

The milestone sequence in Part 3 is the recommended order. No reordering is needed.

```
M1 → M2 → M3 → M4 → M5 → M6 → M7 → M8 → M9
```

**Rationale for this sequence:**

- M1 before everything: schema gaps block all downstream work
- M2 before M3: the Cadence Engine shapes the response structure defined in the spec
- M3 before M4/M5/M7: contract-first requires the spec before any implementation
- M4 before M8: the Hospital Review Page's "Mark Verified" buttons need the PATCH endpoints
- M5 before M6: the screen needs the API
- M7 before M8: the Hospital Review Page needs the Hospital Review API
- M9 after M8: inline editing improves an already-functional review page

**Possible parallel work after M3:**
M4 (PATCH extensions) and M5 (Today's Work API) have no dependency on each other after M3
is complete. They can proceed in parallel if two implementation sessions are available.

**Recommended split for M8:**
M8 is the largest milestone and could be split:

- M8a: Hospital Review Page renders all entities (read-only, no "Mark Verified" yet) — verifiable by screenshot
- M8b: "Mark Verified" buttons and source note capture added to the working page

This split makes M8 verifiable at two points rather than one large delivery that must work
end-to-end before it can be tested at all.

**M9 is the natural stopping point for MVP.**
If implementation runs long, M9 (Inline Edit Panel) is the cleanest deferral. M8 (with
admin-page editing via links) is a fully functional review workflow. M9 is an enhancement
to the editing UX, not a prerequisite for the editorial workflow to work.

---

## 10. Self-Critique

---

### Is M7 (Hospital Review API) over-engineered?

Possibly. The justification is a single-roundtrip endpoint rather than N+1 calls from
the frontend. However, the frontend could make parallel API calls to existing list endpoints
(filtered by hospital) and assemble the review data client-side. This avoids building a new
complex repository function and a new response schema.

**The honest tradeoff:** Parallel client-side calls against existing endpoints would work
at small scale and require no new server-side complexity. The Hospital Review API is a real
optimization but not a correctness requirement. If M7 is the bottleneck, consider an
alternative M7: the Hospital Review Page makes 6–8 parallel fetch calls (hospitals by slug,
departments by hospital, OPD schedules by hospital, etc.) in a single Server Component
with Promise.all, applies cadence computation client-side, and renders the result. This
uses zero new API surface. The tradeoff is higher latency on slow connections (6–8 network
hops vs. 1), which may be acceptable given that the editor is using an internal admin page,
not a patient-facing public page.

**Recommendation:** Attempt the Hospital Review API (M7) as designed. If the query proves
too complex to get right, fall back to the parallel-call approach. The editorial admin page
has more tolerance for latency than public pages.

---

### Is M9 (Inline Edit Panel) scope creep?

Yes, for MVP. The approved design's own self-critique acknowledges that inline editing is
the hardest requirement and proposes a fallback: "navigate to existing admin pages with a
← Back to review link." This is exactly what M8 implements. M9 is genuine editorial UX
improvement but not required for the workflow to function.

**Simplification:** Treat M9 as a future milestone, not an MVP milestone. Remove it from
the numbered MVP sequence. Add it to `docs/ROADMAP.md` as a named future improvement to
the editorial workflow. The editorial workflow is complete and usable without it.

---

### Are the source note fields necessary in M1?

They are additive and non-breaking — adding nullable columns to existing tables has zero
effect on existing data or API behavior. But they increase M1's surface area across 9
tables. If M1 feels large, source note fields could be deferred to M4 (added at the same
time as the PATCH extensions that use them, so they appear and are immediately usable).
The Cadence Engine (M2) and Today's Work API (M5) don't need source fields at all.

**Simplification:** Move `sourceType` and `sourceNote` additions from M1 to M4. M1 then
only closes the structural gaps (`verified` in guides, all three fields in doctor
affiliations). M4 adds source fields at the same time as extending the PATCH endpoints to
accept them. This keeps M1 tight.

---

### Is the editorial route prefix (`/api/editorial/`) the right choice?

It is clean and intuitive but breaks the existing pattern where every route prefix matches
an entity name (`/api/hospitals`, `/api/doctors`). The editorial endpoints are aggregate
views, not entity CRUD. Using a prefix that distinguishes them from entity routes is
correct. The risk is that future editorial endpoints accumulate under `/api/editorial/`
in ways that are hard to predict or manage. Given that only two editorial endpoints are
planned (queue and hospital review), this is not a practical concern for MVP.

---

### Simplest version that still works

If forced to cut to the absolute minimum:

1. M1 (gap closure only — `verified` in guides, verification fields in affiliations)
2. M2 (Cadence Engine)
3. M3 (spec — Today's Work API only, defer Hospital Review API spec)
4. M5 (Today's Work API)
5. M6 (Today's Work Screen)

At this point, the editor has the prioritized queue with "Review →" links. The links go to
the existing admin pages. Mark Verified is done through the existing admin PATCH UI. Source
notes are not captured yet. This is a smaller, coherent, immediately useful workflow — and
it can be shipped before Hospital Review Page and inline editing without any loose ends.

The Hospital Review Page (M7, M8) is the second tranche, with inline editing (M9) as a
third tranche if warranted.

This tranche thinking — queue first, review page second, inline editing third — is more
honest about the implementation size than presenting all nine milestones as a single MVP.

---

## Summary: Milestone Reference

_The revised scope below supersedes the original tranche breakdown. See the
**REVISED SCOPE** section at the top of this document for full reasoning._

### MVP — Ship these seven milestones in order

| #   | Milestone                                                                                               | Complexity | Depends on |
| --- | ------------------------------------------------------------------------------------------------------- | ---------- | ---------- |
| M1  | Schema gap closure (`verified` in guides; all 3 fields in doctor_affiliations)                          | Small      | —          |
| M2  | Cadence Engine (shared pure-TypeScript utility)                                                         | Small      | M1         |
| M3  | OpenAPI spec for `/editorial/queue` only                                                                | Small      | M2         |
| M4  | `lastVerifiedAt` auto-stamp on all existing PATCH handlers + `GET /hospitals/:id/guides` (all statuses) | Small      | M1, M3     |
| M5  | Today's Work API (`GET /editorial/queue`)                                                               | Medium     | M2, M3     |
| M6  | Today's Work Screen + in-app digest banner                                                              | Medium     | M5         |
| M7  | Hospital Review Page (parallel calls to existing endpoints; client-side Cadence Engine)                 | Large      | M4, M6     |

### Later — not required for daily editorial use

| Item                                      | Why deferred                                                                                                                                                                         |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Source notes (`sourceType`, `sourceNote`) | Accountability feature, not a workflow prerequisite. Adds 9 table alterations and a required dropdown to every verification action. Sufficient to record verified + timestamp first. |
| Hospital Review API (aggregate endpoint)  | Unnecessary — existing by-hospital filter endpoints cover all entity types. Eliminated, not deferred.                                                                                |
| Inline Edit Panel                         | Completes Zero Navigation Principle. M7 is fully usable without it; editing links to existing admin pages.                                                                           |
| OpenAPI spec PATCH extensions             | Only needed when source notes are implemented. No new PATCH fields ship in MVP.                                                                                                      |

### Tranche split

```
Tranche A — Queue (M1 → M2 → M3 → M5 → M6)
  The founder opens Atlas and immediately sees what needs attention.
  "Review →" links go to existing admin pages.
  Mark Verified happens through existing admin PATCH UI.
  This alone reduces daily editorial work from manual scanning to one screen.

Tranche B — Review Page (M4 → M7)
  The founder reviews and verifies an entire hospital without leaving the page.
  Every entity type visible, urgency-sorted, with one-click Mark Verified.
  Editing links to existing admin pages with browser back-navigation.

Later — Source notes, Inline editing
  Added when the workflow is established and accountability/speed become the concern.
```
