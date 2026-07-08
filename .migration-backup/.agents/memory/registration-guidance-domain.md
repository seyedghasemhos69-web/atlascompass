---
name: Registration Guidance domain rules
description: Ownership/precedence rules for the Registration Guidance entity (ATLAS-010) — read before touching registration-guidance code or adding entities with a similar "attaches to one of several owners" shape.
---

Registration Guidance rows attach to exactly one owner: either a Hospital
(the general/default record) or a specific OPD Schedule (a targeted
override). This is an XOR, not the "at least one of" pattern used
elsewhere (e.g. OPD Schedule's department/doctor context fields).

**Why:** the design doc (`docs/ATLAS-010-REGISTRATION-PATIENT-JOURNEY-DOMAIN-DESIGN.md`)
treats Hospital-level guidance as the default and OPD-Schedule-level
guidance as a narrower override for a specific clinic/department — having
both or neither set on one row is meaningless for resolution.

**How to apply:**
- The XOR is enforced in application code (`.refine()` on the generated
  Zod schema in `artifacts/api-server/src/validators/registration-guidance.ts`),
  not as a DB constraint — apply the same check on PATCH by merging the
  partial update against the existing row before validating, since a
  partial PATCH payload alone can't tell you the resulting state.
- Resolution when rendering an OPD Schedule page is **whole-row
  precedence**: show the schedule's own override row in full if one
  exists and is published, otherwise show the hospital's row in full.
  Never merge fields from both rows — a half-hospital/half-schedule
  Frankenstein row would misattribute information to the wrong owner.
- No standalone public page exists for this entity by design — it's
  surfaced only as a section on the Hospital page, a section on the OPD
  Schedule page, and a Search result deep-linking to whichever page owns
  the matched row.
