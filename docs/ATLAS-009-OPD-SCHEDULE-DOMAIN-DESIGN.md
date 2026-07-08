# ATLAS-009 — OPD Schedule Domain Design Review

**Status:** Design only. No schema, migration, API, or code changes are included in or implied
by this document. This is a decision record to be reviewed before any implementation
capability (ATLAS-010+) begins. It builds directly on the approved Doctor/Doctor Affiliation
model in `docs/ATLAS-008-DOCTOR-DOMAIN-DESIGN.md`.

---

## 1. Recommended Domain Model

The initial proposal's shape is directionally correct, with one important refinement: **OPD
Schedule must attach to Hospital + optional Department directly, not exclusively through
Doctor Affiliation.** Doctor Affiliation is an _additional, optional_ qualifier on top of
that, not the only path in.

Why this matters: Type A ("Cardiology OPD, Mon–Fri, 9–1") has no doctor at all. If OPD
Schedule could only be reached through `doctor_affiliations`, a pure department-level
schedule would have nowhere to live. The corrected shape:

```
Hospital (required)
   │
   ├── Department (optional — some hospitals have no granular department listing)
   │
   └── Doctor Affiliation (optional — present only for doctor-specific schedules)
           │
OPD Schedule ── references Hospital (required), Department (optional),
                Doctor Affiliation (optional)
   │
   └── Schedule Slot(s)  (day of week, start time, end time)
```

One `OPD Schedule` row represents one _schedule context_ — "Cardiology, at Hospital A" (Type
A), or "Dr. Sharma, Cardiology, at Hospital A" (Type B) — and owns one-to-many `Schedule
Slot` rows for its actual day/time windows. This is the same "join entity that carries
context, plus its own child rows" shape already used for `doctor_affiliations` and the
various hospital/entity many-to-many joins in this codebase — no new architectural pattern is
introduced.

---

## 2. Where OPD Belongs — Alternatives Considered

| Option                                                                                               | Description                                                                | Trade-off                                                                                                                                                                                                                                                                                            |
| ---------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A. OPD belongs to Doctor** (rejected)                                                              | Schedule attached directly to the Doctor entity                            | Wrong level: a doctor's OPD hours differ per hospital (exactly the problem `doctor_affiliations` was created to solve for designation). Would also make pure department-only schedules (Type A, no doctor) inexpressible.                                                                            |
| **B. OPD belongs to Doctor Affiliation only** (rejected)                                             | Every OPD Schedule requires a doctor affiliation                           | Breaks Type A entirely — many real hospitals publish only a department-level OPD block with no per-doctor breakdown. Forces fabricating a placeholder doctor just to attach a schedule, which is worse than the schema problem it solves.                                                            |
| **C. OPD belongs to Hospital only** (rejected)                                                       | One schedule per hospital, no department/doctor granularity                | Cannot represent "Cardiology has different OPD hours than Orthopedics at the same hospital" — the single most common real-world case in the brief.                                                                                                                                                   |
| **D. OPD belongs to Hospital + optional Department + optional Doctor Affiliation** (**recommended**) | One row per schedule context, doctor affiliation is an optional refinement | Matches both Type A and Type B without forcing either shape into the other. Department is nullable for hospitals without granular listings, same reasoning already applied to `doctor_affiliations.departmentId`. Doctor Affiliation is nullable so department-only schedules need no doctor at all. |

**D is the recommended model.** Practically: `hospitalId` is required on `OPD Schedule`
directly (not only reachable by first joining through `doctor_affiliations`), so a query for
"all OPD schedules at Hospital X" never needs to branch on whether a doctor is attached.
`departmentId` and `doctorAffiliationId` are both independently nullable — Type A sets
department but not affiliation; Type B typically sets both (the affiliation itself already
carries its own hospital/department context, so `OPD Schedule.departmentId` in the Type B
case should simply mirror the affiliation's department for consistent, single-hop querying,
not diverge from it).

---

## 3. Should Schedule Slot Be a Separate Table?

**Yes.** Recommend a separate `opd_schedule_slots` table (`opdScheduleId`, `dayOfWeek`,
`startTime`, `endTime`), not day/time columns directly on `OPD Schedule`.

**Trade-offs considered:**

| Approach                                         | Pros                                                                                                                                                                                                                                                                                                                                                                                                 | Cons                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Day/time directly on `OPD Schedule` (rejected)   | Simpler schema, one fewer join                                                                                                                                                                                                                                                                                                                                                                       | Forces one of two bad outcomes: (a) duplicate `OPD Schedule` rows per day, re-repeating registration/notes/status/verification on every row — exactly the redundancy the brief's own proposal is trying to avoid — or (b) cramming multiple days into a single free-text or array column, which breaks "which hospitals have OPD on Tuesday" style search queries and is inconsistent with how every other structured relationship in this codebase is modeled (comma-text is only used for genuinely unstructured lists like `languages`, never for queryable structured data). |
| Separate `Schedule Slot` table (**recommended**) | One `OPD Schedule` row holds all shared context (registration, notes, status, verification) exactly once; slots are cheap, independent rows so multiple shifts per day (e.g. Monday morning **and** Monday evening) or different hours on different days are trivial to add without touching the parent row. Also gives Appointment Navigation (Q6) a natural, specific thing to book against later. | One additional join for every read; the admin UI needs a repeatable row editor for slots — but this exact repeatable-row-editor pattern was already built for Doctor Affiliations in ATLAS-008, so it is not new UI complexity to design.                                                                                                                                                                                                                                                                                                                                        |

The separate-table cost is marginal and it is the only option that avoids repeating shared
OPD attributes N times per week and that supports multiple shifts per day without a schema
change.

---

## 4. Future-Shape Coverage Check

| Requirement                        | Supported without migration? | How                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ---------------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Department-only schedules (Type A) | Yes                          | `OPD Schedule` with `hospitalId` + `departmentId` set, `doctorAffiliationId` null.                                                                                                                                                                                                                                                                                                                                                                                        |
| Doctor-wise schedules (Type B)     | Yes                          | `OPD Schedule` with `doctorAffiliationId` set (department/hospital mirrored from the affiliation).                                                                                                                                                                                                                                                                                                                                                                        |
| Multiple shifts per day            | Yes                          | Multiple `Schedule Slot` rows sharing the same `dayOfWeek` with different time windows — no schema change, just more rows.                                                                                                                                                                                                                                                                                                                                                |
| Weekly rotation (Type C)           | Yes, additive only           | Add a nullable temporal-scoping column later (e.g. `effectiveFrom`/`effectiveTo`, or a `weekPattern` field) to `OPD Schedule` so a doctor can have two `OPD Schedule` rows for the same affiliation, each scoped to alternating weeks. This is a new nullable column, not a redesign — existing rows with no rotation simply leave it null and behave exactly as today.                                                                                                   |
| Temporary notices (Type D)         | Yes, additive only           | Model as a separate, later `OPD Notice`/override entity that references the same `hospitalId`/`departmentId`/`doctorAffiliationId` triple (or a specific `OPD Schedule`), rather than adding transient fields into the core schedule tables. This keeps the stable, editorially-verified schedule model uncluttered by inherently short-lived data, and can be introduced whenever Type D is actually prioritized without touching `OPD Schedule`/`Schedule Slot` at all. |

No option in the brief requires a breaking change to the recommended shape — every future
case is either "add more rows" or "add one nullable column / one new table."

---

## 5. Future Registration Capability

**Recommend: Registration attributes stay on `OPD Schedule`, as already proposed**
(`registrationRequired`, `onlineRegistrationAvailable`, `notes`) — not on Hospital, not on
Department, not on Doctor/Doctor Affiliation.

Reasoning:

- **Not Hospital-level:** a single hospital commonly has some OPDs that are walk-in and others
  that require online registration (e.g. general OPD vs. a specialty clinic) — hospital-level
  would be too coarse to represent that difference.
- **Not Doctor/Doctor-Affiliation-level:** registration process is a property of _how this
  clinic session runs_, not a personal attribute of the doctor — the same doctor could have
  walk-in hours at one hospital and online-only registration at another, which is exactly what
  attaching it to the schedule (not the person) already captures correctly.
- **OPD Schedule is the right granularity** because it's already the entity that represents
  "this particular clinic session, at this hospital, in this department, possibly with this
  doctor" — registration rules are a property of the session, not of any single participant in
  it.

If a future **Registration Guidance** capability needs richer content than boolean flags
(step-by-step instructions, required documents, forms), the correct extension is to **reuse
the existing Guide entity** via a reference from `OPD Schedule` (or a small join table,
mirroring `hospital_guides`) rather than inventing new free-text fields on `OPD Schedule`
itself. This keeps editorial long-form content in the one place the codebase already handles
it well.

---

## 6. Future Appointment Capability

**Recommend: Appointment (when built) should reference `Schedule Slot`, not `OPD Schedule`
or `Doctor`/`Hospital` directly** — with the specific calendar date carried on the Appointment
row itself.

Reasoning: `Schedule Slot` is a _recurring template_ ("every Monday, 9–1"); an actual
appointment is a booking against one concrete occurrence of that template ("Monday, 9–1, on
14 July"). The slot is the natural foreign key because:

- It already encodes which day-of-week/time-window was chosen — the appointment doesn't need
  to re-derive or duplicate that.
- Through the slot → OPD Schedule → Doctor Affiliation chain, an appointment automatically
  knows the hospital, department, and (if present) doctor without needing its own redundant
  foreign keys to all three.
- Booking against `OPD Schedule` directly (skipping Slot) would lose which specific time
  window was picked when a schedule has multiple slots/shifts. Booking against
  `Hospital`/`Doctor` directly would lose which recurring session was picked at all.

This is a strong reason `Schedule Slot` must be a first-class table now (Section 3) even
though nothing books against it yet — it is the natural attachment point for the next
capability in the roadmap, exactly as `doctor_affiliations` was positioned as the attachment
point for OPD Schedule itself in ATLAS-008.

---

## 7. Search Integration

OPD should be searchable the same way every other entity in Atlas is — case-insensitive
substring matching — with fields drawn from the schedule and its joined context:

- **Hospital name** (via `hospitalId` join)
- **Department name** (via `departmentId` join, when present — doubles as "specialty" search,
  e.g. "cardiology")
- **Doctor name** (via `doctorAffiliationId` → Doctor, when present)
- **Day of week** (via reverse lookup through `Schedule Slot`, e.g. matching "Monday" or
  "Sunday" against slot rows for that schedule)

This lets a query like "cardiology Monday," "Dr. Sharma OPD," or "Apollo Sunday OPD" resolve
correctly — matching the existing precedent (Doctor search already matches through its
affiliation join, not just its own columns) rather than requiring an exact hospital/department
name.

`notes` (free text) can be included as a lower-weight/secondary match field, consistent with
how other entities treat free-text description fields in search — but should not be a primary
match field since it's meant for human-readable context, not structured metadata.

---

## 8. What Belongs in the OPD Entity

Confirming and refining the initial proposal's field list:

**Belongs on `OPD Schedule`:**

- `hospitalId` (required)
- `departmentId` (nullable)
- `doctorAffiliationId` (nullable)
- `registrationRequired` (boolean)
- `onlineRegistrationAvailable` (boolean)
- `notes` (text, nullable — free-text caveats, e.g. "carry previous prescription")
- `status` (draft/published — same editorial workflow as every other Atlas entity)
- `verified` / `lastVerifiedAt` (same pattern as Hospital/Department/Doctor)

**Belongs on `Schedule Slot` (child table), not on `OPD Schedule`:**

- `dayOfWeek`, `startTime`, `endTime`

**Recommend explicitly rejecting a generic "Metadata" column.** No entity anywhere else in
this schema uses a catch-all jsonb/metadata blob — every entity uses named, typed columns, and
that consistency is worth preserving. If a genuinely new attribute is needed later (e.g. a
"consultation mode" or "walk-in vs. token" field), it should be added as its own named column
in the capability that actually needs it, not pre-provisioned as an untyped bucket now.
Premature generalization here would be inconsistent with how the rest of Atlas is built and
would invite unstructured data creeping into an otherwise clean editorial model.

---

## 9. Explicitly Out of Scope for MVP

Agree with all items in the brief's list; the underlying reason is the same one already
established for Doctor (`ATLAS-008`, Section 9): **Atlas is an editorially-verified directory,
not a live operational system, and frequently-changing data erodes trust faster than missing
data does.**

- **Holiday overrides / temporary notices (Type D)** — transient by nature; showing a stale
  "Special OPD" notice after the date has passed is worse than not publishing it at all.
  Deferred to a future, separate lightweight override entity (Section 4) rather than mixed
  into the stable schedule model.
- **Doctor leave** — operational state owned by the hospital's own day-to-day systems, not
  editorial content Atlas admins can realistically keep in sync in real time.
- **Weekly rotation / calendar recurrence** — no MVP demand once Type A/B are covered by
  `Schedule Slot`'s simple day-of-week model; recurrence rules and exceptions are meaningfully
  more complex and should wait until Type C is actually prioritized (Section 4 shows it's
  additive later, not blocked by deferring it now).
- **Appointment slots, patient queue, token numbers, live availability** — these are
  transactional/real-time concerns belonging to the future **Appointment Navigation**
  capability called out explicitly in the brief, which has its own consistency, latency, and
  concurrency requirements entirely different from an editorial content model. Building any of
  this now would force Appointment Navigation's architecture prematurely, before its own
  requirements exist.

---

## 10. Table Recommendations (for the future implementation capability)

Not to be created now — recorded here so the eventual ATLAS-010 implementation has a single
source of truth to follow, exactly as ATLAS-008's design doc did for Doctor.

**`opd_schedules`**

- `id`
- `hospital_id` → hospitals (required)
- `department_id` → departments, nullable
- `doctor_affiliation_id` → doctor_affiliations, nullable
- `registration_required` (boolean)
- `online_registration_available` (boolean)
- `notes` (text, nullable)
- `status` (text, default "draft")
- `verified` (boolean)
- `last_verified_at` (timestamp, nullable)
- `created_at`, `updated_at`

**`opd_schedule_slots`**

- `id`
- `opd_schedule_id` → opd_schedules (required, cascade delete)
- `day_of_week` (e.g. integer 0–6 or text enum, decided at implementation time)
- `start_time`
- `end_time`
- `created_at`, `updated_at`

Both tables follow the existing conventions in `lib/db/src/schema/` (serial PK, `onDelete`
behavior matching the parent-dependency direction, `status`/`verified`/`lastVerifiedAt` trio
matching every other editorial entity).

---

## 11. Final Recommendation

Adopt the domain model in Section 1/2 with the one correction to the initial proposal: **OPD
Schedule attaches to Hospital (required) with optional Department and optional Doctor
Affiliation, rather than being reachable only through Doctor Affiliation.** Keep `Schedule
Slot` as a separate child table. Both choices are the minimum structure that:

1. Correctly represents both Type A and Type B from day one,
2. Requires no schema rewrite for Type C or Type D later (only additive columns/tables), and
3. Gives the next two roadmap capabilities (Registration Guidance, Appointment Navigation) an
   unambiguous, already-correct attachment point (`OPD Schedule` and `Schedule Slot`
   respectively) without having to guess at their shape today.

This is a direct, minimal extension of the join-entity pattern already validated by
`doctor_affiliations` — no new architectural concept is introduced, keeping the domain
internally consistent as Atlas grows.

---

## 12. Risks and Assumptions

- **Assumption:** most hospitals will use either pure Type A or pure Type B, not a mix within
  the same department — but the model supports mixing them per-department if that assumption
  turns out to be wrong (nothing prevents both an `OPD Schedule` with no affiliation and
  another with one, for the same hospital+department).
- **Assumption:** `department_id` mirroring between an affiliation-backed `OPD Schedule` and
  its underlying `doctor_affiliations` row will be kept consistent by application logic at
  write time, not by a database constraint, in the MVP. This is a deliberate simplicity
  trade-off; if drift becomes a real problem, a check constraint or derived-column approach can
  be added later without changing the table shape.
- **Risk:** without a data-freshness/staleness policy (out of scope for this design doc), OPD
  hours could go stale the same way any editorial content can. This should be addressed by the
  same `verified`/`lastVerifiedAt` workflow already used elsewhere, but the operational
  process of re-verifying is a content-ops concern, not a schema concern.
- **Risk:** if Type C (weekly rotation) is needed sooner than expected, the exact shape of the
  temporal-scoping column (date range vs. week-parity flag vs. explicit calendar) is left
  undecided in this document and should be its own short design pass when that capability is
  actually requested — deferring the decision now avoids guessing at a shape that today's
  requirements can't validate.
