# ATLAS-008 — Doctor Domain Design Review

**Status:** Design only. No schema, API, or code changes are included in or implied by this
document. This is a decision record to be reviewed before any implementation capability
(ATLAS-009+) begins.

---

## 1. Recommended Domain Model

**Doctor is a standalone entity, related to Hospital and Department through a single
three-way affiliation join — not a direct child of either.**

A doctor is not "owned" by a hospital or a department the way, say, a Facility is owned by
the hospital that contains it. A doctor:

- Has an identity that is independent of any one hospital (a medical degree, a name, a
  specialization do not change depending on where the person is currently practicing).
- Commonly practices at **more than one hospital** (very common for senior consultants and
  specialists in the Indian private healthcare context Atlas is modeling).
- Practices within a **department context that can differ by hospital** — e.g. a
  cardiologist might be a "Senior Consultant, Cardiology" at Hospital A and a visiting
  consultant in a differently-named department at Hospital B.

Modeling Doctor as a child of Hospital (`Hospital → Department → Doctor`) would force a
doctor practicing at three hospitals to exist as three duplicate records — breaking the
"one stable identity" principle every other Atlas entity relies on, and creating painful
merge problems later if those duplicates need to be reconciled.

**Recommended shape:**

```
Doctor  (stable identity — name, credentials, specialization, bio, photo, status, SEO)
   │
   │  doctor_affiliations  (join: doctor_id, hospital_id, department_id?, designation, is_primary)
   │
   ├── Hospital
   └── Department (optional — nullable on the affiliation, not on Doctor)
```

This is a natural extension of the pattern already used for Guide↔Hospital and
Department↔Hospital: a join table that carries _context_, not just a foreign key pair.

---

## 2. Relationship Design — Alternatives Considered

| Option                                                                                                                                                    | Description                                                 | Trade-off                                                                                                                                                                                                                                                                                                |
| --------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A. Hospital → Department → Doctor** (rejected)                                                                                                          | Doctor is a child row scoped to one hospital+department     | Cannot represent multi-hospital doctors without duplicate records. Breaks "one stable identity per person." Any future correction to a doctor's bio requires editing N rows.                                                                                                                             |
| **B. Two separate many-to-many tables** (`doctor_hospitals`, `doctor_departments`) (rejected)                                                             | Doctor↔Hospital and Doctor↔Department modeled independently | Loses the ability to say _which_ department a doctor practices in _at which_ hospital. A doctor in Cardiology at Hospital A and General Medicine at Hospital B becomes inexpressible — the two tables can't be correlated.                                                                               |
| **C. Single ternary affiliation join** (`doctor_affiliations`: doctor_id, hospital_id, department_id nullable, designation, is_primary) (**recommended**) | One row per doctor-hospital(-department) practice context   | Slightly more setup than a flat many-to-many, but it is the only option that (a) supports multi-hospital doctors correctly, (b) supports different departments per hospital, and (c) gives OPD Schedule / Appointment Navigation a natural foreign key to attach to later without another schema change. |

**C is the recommended model.** `department_id` should be nullable on the affiliation
(not required) — some hospitals in Atlas may not have granular department listings, and
forcing a department would block onboarding doctors at those hospitals.

`is_primary` exists to answer a purely presentational question ("which hospital do we show
first / use as the canonical context") without adding meaning to the underlying data —
every affiliation is equally valid, one is just marked as the default for display.

---

## 3. Future Growth — Why This Shape Survives Later Capabilities

| Future capability          | How it attaches without a schema rewrite                                                                                                                                                                                                                                                        |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **OPD Schedule**           | Attaches to `doctor_affiliations`, not to Doctor directly — a schedule is inherently "this doctor, at this hospital, in this department," which is exactly what the affiliation row represents. A doctor with 3 hospital affiliations naturally gets up to 3 independent schedules.             |
| **Appointment Navigation** | Also keys off the affiliation row for the same reason — "book with Doctor X at Hospital Y" is an affiliation-scoped action.                                                                                                                                                                     |
| **Hospital Directory**     | Hospital page queries `doctor_affiliations WHERE hospital_id = ?`, grouped by department — mirrors the existing "Associated Hospitals" reverse-lookup pattern already built for Guide/Department/Facility.                                                                                      |
| **Atlas AI**               | Needs structured, normalized fields to retrieve reliably (specialization, department, hospital, designation) rather than free-text bios. Keeping these as real columns/relations rather than embedding them in prose text is what makes future AI retrieval accurate.                           |
| **Search**                 | Doctor name and specialization live on the Doctor entity; hospital/department names are reached via the affiliation join — no schema change needed to support "find cardiologists at Hospital X."                                                                                               |
| **Verification**           | `verified` / `lastVerifiedAt` stay on the Doctor entity, consistent with every other capability. Per-affiliation verification (e.g. "this doctor no longer practices here") is a V2 concern and can be added as a boolean/status column on `doctor_affiliations` later without touching Doctor. |

Because the affiliation table is the join point for nearly every future feature listed in
the mission brief, getting _this_ relationship right is the single highest-leverage
decision in the whole domain.

---

## 4. Doctor Lifecycle — Field Ownership

Clear separation of what data belongs where, so future edits touch the right place:

**Doctor entity** (stable, hospital-independent identity):

- Name
- Slug
- Qualifications / credentials (e.g. "MBBS, MD — Cardiology")
- Primary specialization
- Professional photo
- Bio / professional summary
- Years of experience (stated figure, not computed)
- `status` (draft/published), `seoTitle`, `seoDescription` — following the established
  pattern from Guide/Department/Facility/Medical Knowledge
- `verified`, `lastVerifiedAt`

**Hospital entity:** unchanged. No doctor-specific fields added.

**Department entity:** unchanged. No doctor-specific fields added.

**`doctor_affiliations` (join):**

- Reference to Doctor, Hospital, Department (nullable)
- Designation / title at that hospital (e.g. "Senior Consultant," "Head of Department")
- `is_primary` flag for canonical display

**Future OPD Schedule entity** (not built now, but its natural home is described here for
completeness): day-of-week, time windows, consultation mode — keyed to a
`doctor_affiliations` row, never directly to Doctor, since schedules are location-specific.

---

## 5. Search Integration

Doctor should be indexed in Atlas Search the same way the other four entities are — a
case-insensitive substring match — but with fields drawn from both the entity and its
affiliations:

- **From Doctor:** name, specialization, qualifications (secondary weight)
- **From affiliation (joined):** hospital name, department name, designation

This lets a query like "cardiologist," "Dr. Mehta," or "Apollo cardiology" all resolve
correctly, matching how a patient actually searches (by symptom/specialty, by name, or by
hospital) rather than by internal ID.

---

## 6. SEO / URL Structure

**Recommended: `/doctors/[slug]` — flat, not nested under a hospital.**

Reasoning:

1. **A doctor can belong to multiple hospitals.** A nested URL
   (`/hospitals/[hospital]/doctors/[slug]`) would force a choice of one "canonical"
   hospital in the URL itself, creating duplicate-content ambiguity for doctors with
   multiple affiliations and breaking as soon as an affiliation changes.
2. **Consistency.** Every other Atlas entity (Guide, Department, Facility, Medical
   Knowledge) uses a flat `/entity/[slug]` pattern regardless of its hospital
   relationships. Doctor should not introduce a second URL convention.
3. **Hospital pages already link outward, not inward.** The Hospital detail page can
   render a "Doctors" section listing affiliated doctors and linking to their flat
   `/doctors/[slug]` pages — exactly the same reverse-lookup pattern already used for
   Department/Facility/Guide "Associated Hospitals" sections, just inverted.

---

## 7. Public Experience

Information on a Doctor page should be limited to what is **stable, useful, and
trustworthy** — nothing that requires live updates to stay accurate:

- Name, credentials, and primary specialization
- Professional photo
- Short professional bio (background, stated years of experience)
- Department(s) and specialty area(s) practiced
- Hospital affiliations, each linking to that hospital's page, with designation shown
  (e.g. "Senior Consultant, Cardiology — Apollo Hospitals, Chennai")
- Verification badge and last-verified date, consistent with every other entity page

Deliberately excluded from the public page (see Section 9): booking, fees, live
availability, contact number, ratings.

---

## 8. Admin Responsibilities

**Atlas administrators manage:**

- Doctor core profile: name, credentials, specialization, bio, photo, SEO fields, status
- Affiliation records: which hospital(s), which department (if applicable), designation,
  which affiliation is primary
- Verification status and last-verified date, same workflow as other entities

**Intentionally kept outside Atlas:**

- Real-time availability or live schedule state — this is operational data owned by each
  hospital's own systems, not editorial content Atlas admins should hand-maintain
- Appointment booking and any transactional workflow
- Fee schedules — these change frequently and carry liability/accuracy risk if stale
- Anything that would require Atlas admins to keep pace with a hospital's day-to-day
  operations rather than periodic content verification

---

## 9. Explicitly Out of Scope for Version 1

The following must **not** be stored or modeled in the first Doctor implementation:

- Patient ratings or reviews
- Appointment booking or appointment history
- Consultation fees or pricing of any kind
- Private clinic details separate from hospital affiliations
- Dynamic/live OPD schedules (the _structure_ for a future OPD Schedule entity is
  anticipated in Section 2–4, but no schedule data ships with V1)
- Direct phone numbers or personal contact details
- Real-time "available now" status
- Insurance acceptance or any other frequently-changing operational detail

These are excluded for the same reason Atlas already excludes them elsewhere: Atlas is an
editorially-verified directory, not a live operational system. Frequently-changing data
degrades trust faster than missing data does.

---

## 10. Suggested Implementation Roadmap

This document is the design decision only. If accepted, the natural next steps (as
separate, explicitly-requested capabilities, not implied by this doc) would be:

1. **ATLAS-009 (candidate):** Doctor entity + `doctor_affiliations` join — schema, API,
   admin CRUD, public `/doctors/[slug]` page, search integration — following the same
   10-step Capability Template used for Guide/Department/Facility/Medical Knowledge.
2. **ATLAS-010 (candidate):** OPD Schedule entity, attached to `doctor_affiliations`.
3. **Later:** Appointment Navigation and Atlas AI features that consume the structured
   doctor/affiliation/schedule data established above.

---

## 11. Risks and Assumptions

- **Assumption:** Hospitals in Atlas have identifiable departments in most, but not all,
  cases. The nullable `department_id` on affiliations exists specifically to avoid
  blocking doctor onboarding at hospitals without formal department listings.
- **Assumption:** A doctor "registration number," if collected in the future, would be
  for display legitimacy only — Atlas is not assumed to verify it against an external
  medical council registry in V1. That would be a distinct verification capability.
- **Risk:** Sourcing accurate doctor photos, bios, and affiliation data at scale is a
  content-operations problem, not a schema problem. This design assumes that process is
  solved separately (e.g. hospital-provided data, editorial verification) before volume
  onboarding begins.
- **Risk:** If a hospital later disputes or terminates a doctor's affiliation, the
  `doctor_affiliations` row needs a clear lifecycle (e.g. removal vs. an "inactive" flag)
  to avoid showing stale affiliations. This is deferred to the implementation capability,
  but the affiliation-as-first-class-row design in Section 2 makes either choice
  possible without a further schema change.
