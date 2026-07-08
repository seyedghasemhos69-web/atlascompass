# ATLAS-010 — Registration & Patient Journey Domain Design Review

**Status:** Design only. No schema, migration, API, or code changes are included in or implied
by this document. This is a decision record to be reviewed before any implementation
capability (ATLAS-011+) begins. It builds directly on the approved OPD Schedule model in
`docs/ATLAS-009-OPD-SCHEDULE-DOMAIN-DESIGN.md` and the Doctor Affiliation model in
`docs/ATLAS-008-DOCTOR-DOMAIN-DESIGN.md`.

No code, schema, migration, or route was created for this review — per the brief's explicit
constraints, this is a domain model recommendation only.

---

## 1. Recommended Domain Model

**Registration Guidance is a single entity that attaches to exactly one owner per row: either
a Hospital (the general/default case) or a specific OPD Schedule (an override for that one
schedule context).** There is no separate Department-level attachment point — Department-level
variation (Type B: "Eye Department requires a referral") is already fully expressible through
OPD Schedule's existing department-only shape (approved in ATLAS-009), so introducing a third
ownership level would duplicate a granularity OPD Schedule already provides.

```
Hospital (required, one general Registration Guidance row)
   │
   └── Registration Guidance (hospitalId set, opdScheduleId null) ── the default/fallback

OPD Schedule (Hospital + optional Department + optional Doctor Affiliation — per ATLAS-009)
   │
   └── Registration Guidance (opdScheduleId set, hospitalId null) ── optional override,
                                                                       only for schedules
                                                                       whose process differs
                                                                       from the hospital default
```

Resolution at read time is **whole-row precedence, not field-level merging**: if the OPD
Schedule being viewed has its own Registration Guidance row, show it in full; otherwise fall
back to the Hospital's general row in full. This directly satisfies Type A/B/C/D/E from the
brief:

- **Type A** (hospital-wide process) → one Hospital-level row, no overrides needed.
- **Type B** (department-specific, e.g. Eye requires referral) → the Eye OPD Schedule (already
  a department-only schedule per ATLAS-009 Type A) gets its own Registration Guidance row;
  every other OPD Schedule at that hospital falls back to the Hospital-level row.
- **Type C** (OPD-specific instructions, e.g. "Cardiology Morning OPD requires prior online
  slot booking") → that specific OPD Schedule gets its own row.
- **Type D** (online registration: portal, app, appointment instructions) → fields on the
  Registration Guidance entity itself (Section 5), not a separate ownership level — it is a
  property of _how_ to register, orthogonal to _which_ Hospital/OPD Schedule owns the
  guidance.
- **Type E** (mixed model: hospital guidance, certain OPDs override) → exactly the two-level
  precedence chain above; "override" means "a more specific row exists," not a partial-field
  patch.

---

## 2. Where Registration Guidance Belongs — Alternatives Considered

| Option                                                                                   | Description                                                                                                                                   | Trade-off                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A. Hospital only** (rejected)                                                          | One row per hospital, no per-OPD variation                                                                                                    | Cannot express Type B or Type C, both explicitly observed in the brief — a single hospital-wide row cannot say "Eye requires referral, everything else doesn't."                                                                                                                                                                                                                                                                                                |
| **B. Department only** (rejected)                                                        | Attach directly to the canonical `departments` entity                                                                                         | Wrong entity: `departments` (per ATLAS-004) is a canonical, hospital-agnostic specialty description reused across many hospitals (e.g. "Cardiology" is one row referenced by every hospital that offers it). Registration rules are hospital-specific behavior ("Eye requires referral **at this hospital**"), not a fact about the Department concept itself. Attaching here would leak one hospital's policy onto every other hospital's Eye department page. |
| **C. Doctor Affiliation** (rejected)                                                     | Attach to the doctor-hospital-department join                                                                                                 | Registration process describes how a _clinic session_ runs, not a personal attribute of a doctor — the same reasoning already established in ATLAS-009 §5 for why registration booleans live on OPD Schedule, not Doctor Affiliation. A doctor's affiliation already flows into OPD Schedule when relevant; adding a fourth, overlapping attachment point here would create two competing ways to express the same override.                                    |
| **D. New Hospital↔Department join level** (rejected)                                     | A dedicated `hospital_departments`-scoped registration row, independent of OPD Schedule                                                       | Would duplicate a granularity OPD Schedule already has (hospital + optional department, no doctor). Every case this would solve is already solvable by attaching to a department-only OPD Schedule instead — adding this option means two schema paths to the same outcome, which invites drift about which one editors are supposed to use.                                                                                                                    |
| **E. Hospital (required baseline) + OPD Schedule (optional override)** (**recommended**) | Two valid owner levels on one entity, mirroring the "context + optional refinement" shape already used by OPD Schedule and Doctor Affiliation | Reuses OPD Schedule's existing department/doctor granularity instead of re-inventing it. The only real trade-off: a hospital that wants a department-specific override but has not yet entered any OPD Schedule for that department cannot attach one until it does — treated as an acceptable, even healthy, constraint (Section 14).                                                                                                                          |

**E is the recommended model** — the same "join carries context, plus optional deeper
refinement" shape already validated twice in this codebase (OPD Schedule → Hospital/
Department/Doctor Affiliation; Doctor Affiliation → Doctor/Hospital/Department). No new
architectural pattern is introduced.

---

## 3. One Entity or Two?

**One entity`registration_guidance`, not two.** A single table with two mutually exclusive
nullable foreign keys — `hospitalId` and `opdScheduleId` — where **exactly one** must be set
(enforced at the API layer, consistent with how OPD Schedule already enforces "at least one of
departmentId/doctorAffiliationId" outside the database).

Rejected alternative: **two separate entities** (`hospital_registration_guidance` and
`opd_registration_override`). This was considered because the brief frames them as
conceptually distinct ("General Hospital Registration" vs. "OPD-specific Registration"), but
splitting them would mean:

- Duplicating every content field (timing, documents, online portal, notes, status, verified)
  across two schemas that are otherwise identical.
- Forcing every read path (public page, search, admin) to know about and query two tables
  instead of one, for what is the same real-world concept at two levels of specificity — the
  same relationship OPD Schedule already handles as one entity with nullable owner columns,
  not two entities.

A single entity with an owner-column pattern keeps the concept — "registration guidance for a
context" — as one thing, exactly matching how OPD Schedule is one entity even though a
department-only schedule and a doctor-specific schedule are conceptually different real-world
things.

---

## 4. Reconciling with Existing OPD Schedule Fields

**This is a real overlap that must be called out.** ATLAS-009 already shipped three fields
directly on `opd_schedules`: `registrationRequired` (boolean), `onlineRegistrationAvailable`
(boolean), and `notes` (free text). ATLAS-010's brief asks for a materially richer version of
the same concept (timing, counter location, documents, portal links, first-visit vs.
follow-up instructions).

**Recommendation:** treat the existing OPD Schedule booleans as a lightweight, always-present
"quick glance" summary, and Registration Guidance as the authoritative detailed record when
one exists for that schedule (or its hospital fallback). Do not delete or migrate the existing
OPD Schedule fields as part of this design — that is an implementation-time decision for
whichever capability builds Registration Guidance, and is flagged here so it is not
rediscovered as a surprise later (Section 14).

---

## 5. MVP Fields

Recommended minimum fields on `registration_guidance`:

| Field                         | Type                                  | Notes                                                                                                                                                                                                                                                                                        |
| ----------------------------- | ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `hospitalId`                  | integer, nullable, FK → hospitals     | Exactly one of `hospitalId`/`opdScheduleId` must be set (API-layer rule).                                                                                                                                                                                                                    |
| `opdScheduleId`               | integer, nullable, FK → opd_schedules | See above.                                                                                                                                                                                                                                                                                   |
| `registrationTiming`          | text                                  | e.g. "Mon–Sat, 8:00 AM – 1:00 PM". Free text, not structured hours — matches how OPD Schedule itself uses structured `Schedule Slot` rows for actual clinic hours, but registration-_counter_ hours are a simpler, less-queried fact that doesn't need the same day-of-week table treatment. |
| `counterLocation`             | text, nullable                        | e.g. "Main Building, Ground Floor, Counter 3".                                                                                                                                                                                                                                               |
| `walkInAllowed`               | boolean                               | Defaults true — matches the common case.                                                                                                                                                                                                                                                     |
| `onlineRegistrationAvailable` | boolean                               | Mirrors the existing OPD Schedule field name for consistency, but lives here as the authoritative flag once a guidance row exists.                                                                                                                                                           |
| `onlinePortalUrl`             | text, nullable                        | Official portal or app link (Type D).                                                                                                                                                                                                                                                        |
| `documentsRequired`           | text, nullable                        | Free text (e.g. "Previous prescription, ID proof"). Deliberately free text, not a structured array/jsonb list — consistent with the existing convention that unstructured, non-filterable lists (e.g. `languages`) are stored as text, not invented as a new structured type.                |
| `firstVisitInstructions`      | text, nullable                        | What a new patient should do.                                                                                                                                                                                                                                                                |
| `followUpVisitInstructions`   | text, nullable                        | What a returning patient should do — commonly shorter/simpler than first-visit.                                                                                                                                                                                                              |
| `patientTips`                 | text, nullable                        | General free-text tips, same role as OPD Schedule's `notes`.                                                                                                                                                                                                                                 |
| `status`                      | text, default "draft"                 | Same editorial workflow as every other Atlas entity.                                                                                                                                                                                                                                         |
| `verified` / `lastVerifiedAt` | boolean / timestamp, nullable         | Same pattern as Hospital/Department/Doctor/OPD Schedule.                                                                                                                                                                                                                                     |

**Explicitly not included in MVP fields, matching the brief's own scope list:** `seoTitle`/
`seoDescription` are deliberately omitted here, not because the pattern is wrong but because
Section 10 recommends this entity render as a section on an existing page rather than own a
standalone route — see that section for why standalone SEO metadata would have no page to
attach to.

---

## 6. Explicitly Out of Scope for MVP

Agree with every item in the brief's list. The reasoning is the same one already established
for Doctor (`ATLAS-008` §9) and OPD Schedule (`ATLAS-009` §9): **Atlas is an
editorially-verified directory, not a live operational system, and stale or wrong real-time
data erodes trust faster than simply not having it.**

- **Live token numbers / queue position** — inherently real-time, second-by-second data; an
  editorial CMS with `verified`/`lastVerifiedAt` review cycles cannot keep this honest.
- **Appointment booking** — its own capability with entirely different consistency and
  concurrency requirements (per ATLAS-009 §6, it will key off `Schedule Slot`, not Registration
  Guidance) — building it here would force that capability's architecture prematurely.
- **Payment** — introduces PCI/financial-compliance surface area with no product requirement
  yet; explicitly deferred platform-wide per `replit.md`.
- **Notifications** — requires a delivery channel (SMS/email/push) and user contact data that
  do not exist anywhere in Atlas yet; would be the first capability to need real user PII,
  which is a decision bigger than this one.
- **Insurance verification** — requires integration with external payer systems entirely
  outside Atlas's current scope as a content directory.
- **Patient login** — requires the auth system explicitly deferred platform-wide (`replit.md`,
  `docs/ROADMAP.md`); Registration Guidance must not be the capability that quietly
  reintroduces auth scope through the back door.

---

## 7. Future Compatibility

| Future capability                   | How it attaches without a schema rewrite                                                                                                                                                                                                                                                                                     |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Appointment Navigation**          | Fully decoupled — Appointments key off `Schedule Slot` (per ATLAS-009 §6), never off Registration Guidance. Registration Guidance stays purely descriptive ("how to register") even after booking exists; the two can be displayed side-by-side on the same OPD Schedule page without any relationship between their tables. |
| **AI Assistant**                    | Structured, named columns (timing, documents, portal URL) are directly retrievable, the same reasoning already applied to Doctor (`ATLAS-008` §3) — free-text-only guidance would force an AI feature to parse prose to answer "does this hospital require a referral," which structured fields answer directly.             |
| **Editorial verification**          | Reuses the existing `status`/`verified`/`lastVerifiedAt` trio — no new verification concept needed.                                                                                                                                                                                                                          |
| **OPD overrides**                   | Already the core of the design (Section 1) — no additive change needed for the override case itself; only a genuinely new _level_ of override (unlikely, given Section 2's rejection of a third ownership level) would require schema change.                                                                                |
| **Department-level content growth** | If a hospital genuinely needs department-level guidance before any OPD Schedule exists for that department, the correct fix is to first create the department-only OPD Schedule (already free, per ATLAS-009 Type A), then attach guidance to it — not to add a new ownership column here.                                   |

---

## 8. Editorial Workflow & Ownership Model

**Registration Guidance is Hospital information, not generic editorial content — it should
not be modeled like the `Guide` entity.** The distinction matters:

- **Guide** (`ATLAS-003`) is deliberately _hospital-agnostic and reusable_ — one guide (its own
  docstring gives "How OPD Registration Works" as the canonical example) can be linked from
  many hospitals via `hospital_guides`, and carries no hospital-specific facts.
- **Registration Guidance** is the opposite: every row is true for exactly one hospital (or one
  of that hospital's OPD schedules) and is meaningless outside that context — "Counter 3,
  Ground Floor" is not a fact that could apply to a different hospital.

**Ownership model:** maintained by whoever maintains that specific hospital's (or OPD
schedule's) content, following the exact same per-entity editorial pattern as Hospital,
Department, and OPD Schedule — not a shared content pool like Guide.

**Do not let Registration Guidance grow into a second prose-content system.** If a hospital
wants to explain the _general concept_ of OPD registration to patients (educational,
reusable across hospitals), that already has a home: link an existing `Guide` via
`hospital_guides`. Registration Guidance's fields should stay factual and structured
(timing, location, documents, links) — the moment a field wants to hold paragraphs of
educational prose, that content belongs in a `Guide`, not here.

---

## 9. Search Integration

Recommend the same case-insensitive substring matching used by every other entity, with
fields drawn from Registration Guidance and its resolved owner:

- **Hospital name** — direct join if `hospitalId` is set, or via `opdScheduleId → hospitalId`
  otherwise. This is what makes "AIIMS registration" resolve.
- **Department / doctor name** — reached through `opdScheduleId`'s own join chain (already
  built for OPD Schedule search per `ATLAS-009` §7), when the row is schedule-scoped.
- **`registrationTiming`, `documentsRequired`, `onlinePortalUrl` presence** — lower-weight
  secondary match fields, the same "structured field, still searchable, but not primary"
  treatment `notes` gets in OPD Schedule search. This is what makes "registration documents"
  or "online OPD registration" resolve.

Because Registration Guidance has no standalone page (Section 10), a search hit should deep
link to the owning Hospital page (or OPD Schedule page) with the Registration section
anchored/highlighted — not to a route of its own.

---

## 10. Page Structure: Sections vs. Separate Pages

**Recommend sections inside existing pages — Hospital page and OPD Schedule page — not a new
standalone route.** This is a deliberate departure from `docs/CAPABILITY_TEMPLATE.md` Step 8's
default (every prior capability gets its own `[slug]` page), and the reason is specific to
this entity, not a general precedent change:

- **Every previously implemented entity has independent identity or reuse value that
  justifies its own URL.** A Doctor can be searched and found across multiple hospitals; a
  Guide is reused across hospitals; a Department is a canonical concept. A Registration
  Guidance row has **zero standalone identity** — it is 100% meaningless without its owning
  Hospital or OPD Schedule already loaded, unlike every other entity in Atlas so far.
- **SEO:** the real search intent is "how do I register at Hospital X" or "Hospital X OPD
  registration" — intent that already targets the Hospital/OPD Schedule page itself. A thin,
  low-content sibling page would fragment ranking signal away from the page that should own
  it, and risks near-duplicate-content flags (the page would exist almost solely to restate
  a fact already stated, in more detail, on its parent page).
- **UX:** a patient already on the Hospital or OPD Schedule page (having navigated
  Search → Hospital → Department → Doctor → OPD Schedule) expects the "how do I visit" answer
  inline at the level they're already reading, not a context switch to a new page for one more
  fact.
- **Editorial:** simpler to maintain as a single inline section per page than a
  cross-referenced separate page type that must always be kept in sync with which
  Hospital/OPD Schedule it belongs to.

Practical placement:

- **Hospital page** (`/hospitals/[slug]`): renders that hospital's Hospital-level Registration
  Guidance row, if one exists.
- **OPD Schedule page** (`/opd-schedules/[slug]`): renders that schedule's own Registration
  Guidance row if one exists, otherwise falls back to rendering its hospital's row (Section 1's
  precedence rule) so the page is never silently missing registration information the hospital
  has already provided.

If a genuinely independent SEO/landing need for registration content is identified later
(e.g. a "How to Register" city/hospital-type hub page), that is an additive new page built on
top of the same data — not a reason to give every row its own route today.

---

## 11. Long-Term Evolution Check

- **Appointments:** unaffected — different table, different attachment point (`Schedule
Slot`), already decoupled by design (Section 7).
- **AI navigation:** unaffected — structured columns are directly queryable/retrievable
  without any redesign.
- **Personalized patient guidance** (e.g. "first-time patient" vs. "returning patient" tailored
  copy): already representable with the existing `firstVisitInstructions` /
  `followUpVisitInstructions` split; a future personalization layer only needs to pick which
  field to show, not a schema change.

**No redesign is required for any of the three long-term directions named in the brief.** The
two-level (Hospital / OPD Schedule) ownership model is intentionally the minimum structure that
already satisfies all of them.

---

## 12. Table Recommendation (for the future implementation capability)

Not to be created now — recorded here so the eventual ATLAS-011 implementation has a single
source of truth to follow, exactly as ATLAS-008/ATLAS-009's design docs did.

**`registration_guidance`**

- `id`
- `hospital_id` → hospitals, nullable, cascade delete
- `opd_schedule_id` → opd_schedules, nullable, cascade delete
- Exactly one of `hospital_id`/`opd_schedule_id` must be set — enforced in the API layer
  (validators/routes), matching how OPD Schedule enforces its own "at least one of
  department/doctor affiliation" rule outside the database.
- `registration_timing` (text)
- `counter_location` (text, nullable)
- `walk_in_allowed` (boolean, default true)
- `online_registration_available` (boolean, default false)
- `online_portal_url` (text, nullable)
- `documents_required` (text, nullable)
- `first_visit_instructions` (text, nullable)
- `follow_up_visit_instructions` (text, nullable)
- `patient_tips` (text, nullable)
- `status` (text, default "draft")
- `verified` (boolean)
- `last_verified_at` (timestamp, nullable)
- `created_at`, `updated_at`

No unique constraint on `hospital_id` alone is strictly required at the schema level, but the
implementation should enforce **at most one Hospital-level row per hospital** and **at most
one row per OPD Schedule** at the API layer (or a partial unique index), so "which row is the
fallback" is never ambiguous.

Follows the existing conventions in `lib/db/src/schema/` (serial PK, `onDelete` behavior
matching parent-dependency direction, `status`/`verified`/`last_verified_at` trio matching
every other editorial entity).

---

## 13. Final Recommendation

Adopt the two-level ownership model from Section 1/2: **Registration Guidance is one entity,
attaching to exactly one of Hospital (general/default) or OPD Schedule (specific override)**,
resolved by whole-row precedence (schedule row wins if present, else hospital row) rather than
field-level merging. Render it as **sections on the existing Hospital and OPD Schedule pages**,
not a new standalone page type. This is the minimum structure that:

1. Correctly represents Types A through E from the brief without inventing a third ownership
   level (Department-level variation is already covered by OPD Schedule's existing
   department-only shape),
2. Keeps registration content out of the reusable `Guide` model, preserving Guide's own
   reasoning for existing, and
3. Gives Appointment Navigation and AI Assistant clean, already-decoupled attachment points
   without requiring this design to guess at either capability's shape.

---

## 14. Risks and Assumptions

- **Overlap with existing OPD Schedule fields (Section 4) is a real, unresolved seam.**
  `registrationRequired`/`onlineRegistrationAvailable`/`notes` already exist on
  `opd_schedules` from ATLAS-009. This document does not resolve whether those fields should
  be deprecated, kept as a denormalized quick-glance summary, or something else — that decision
  is explicitly left to the ATLAS-011 implementation design, flagged here so it isn't
  rediscovered as a surprise.
- **Assumption:** most hospitals will have exactly one general Registration Guidance row and
  zero or few schedule-level overrides (Type A/E dominant, not Type B/C) — if this assumption
  is wrong and overrides are the common case, the "whole-row precedence, no field merging"
  choice in Section 1 may feel repetitive to editors (re-entering shared fields like
  `counterLocation` on every override). Deferred rather than solved now: field-level
  inheritance/merging is meaningfully more complex and not justified without evidence it's
  needed.
- **Risk:** a hospital wanting department-level guidance before any OPD Schedule exists for
  that department has no attachment point until one is created (Section 2, Option D
  rejection). This is treated as an acceptable, even beneficial, constraint — it keeps
  Registration Guidance from being created disconnected from real schedule data — but should
  be revisited if it proves to be a real onboarding blocker.
- **Risk:** deviating from `docs/CAPABILITY_TEMPLATE.md` Step 8 (no standalone page) is a
  precedent-setting decision for this specific entity's lack of independent identity — it
  should not be read as a general relaxation of the "every capability gets a page" default for
  future entities that do have independent identity or reuse value.
- **Risk:** without a data-freshness policy (out of scope for this design doc, same as
  ATLAS-009 §12), registration timing/documents could go stale exactly like any other
  editorial content — mitigated the same way, via `verified`/`lastVerifiedAt`, but the
  re-verification cadence itself is a content-ops concern, not a schema concern.
