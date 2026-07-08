# Project Context

This document is the single entry point for understanding Atlas from
scratch — vision, philosophy, architecture, and current state — without
relying on prior chat history. If you are a new AI agent or developer
picking up this repository, start here.

---

## Vision

Atlas is the engineering foundation for a long-term, production-grade
**AI-powered healthcare navigation platform**.

Atlas is an **editorial-first healthcare navigation platform**. It exists
to help patients understand hospitals, departments, doctors, OPD (outpatient)
schedules, and how to register for a visit — using accurate, manually
verified information rather than crowd-sourced or unverified data. It is
not a booking system, a marketplace, or a social platform: its job is to
be the clearest, most trustworthy source of "where do I go and what do I
need to bring" information for a given hospital or clinic.

The long-term mission is to become the primary reference layer patients
consult before a hospital visit — comprehensive enough to rank well in
search, but never at the cost of accuracy. Every entity in the system
(hospitals, departments, doctors, schedules, registration guidance) is
built to be a durable, editorially-maintained record, not a
scraped or auto-generated one.

AI is part of the long-term plan, but strictly as an **editorial
assistant** — helping surface inconsistencies, draft first passes for
human reviewers, or suggest verification follow-ups. AI does not publish
content, does not talk to patients, and does not make decisions on the
platform today. See "Things Intentionally Not Built" below.

---

## Core Philosophy

These principles recur across every capability and should guide any new
work:

- **Accuracy over speed.** It is better to ship a smaller, correct feature
  than a larger, unverified one. Nothing is published without a path to
  editorial review.
- **Editorial verification.** Every entity carries `verified` /
  `lastVerifiedAt` fields (see `docs/CAPABILITY_TEMPLATE.md`). Content is
  expected to be reviewed by a human, not just entered once and forgotten.
- **Manual approval.** Publishing is a deliberate, manual `draft` →
  `published` status change today. There is no automated or AI-driven
  publishing pipeline.
- **SEO-first architecture.** Public pages are Next.js Server Components
  with real metadata from the first commit of each capability, not
  retrofitted later. See "SEO Strategy" below.
- **No fake data.** No mock, placeholder, or synthetic data ships in the
  real data layer. Admin pages are used to enter real records; there is no
  seed script generating fictional hospitals.
- **One source of truth.** Every concept has exactly one authoritative
  definition: the OpenAPI spec for HTTP contracts, the Drizzle table for
  DB shape, the API server for all entity data (no frontend talks to the
  database directly).
- **Contract-first development.** The OpenAPI spec is written before any
  route is implemented; both client and server consume types generated
  from it.
- **Thin repositories.** Data-access code in `repositories/` never
  contains business logic — it only runs queries.
- **Server Components by default.** Public pages fetch data server-side
  and render server-side; client-side interactivity is added only where
  genuinely needed (e.g. admin forms).
- **Graceful degradation.** A failing list fetch renders an empty section,
  not a crashed page. A failing detail fetch shows a clear error, not a
  blank screen. See `docs/ENGINEERING_PRINCIPLES.md`.
- **Reusable capabilities.** Every new entity follows the same
  schema → OpenAPI → codegen → repository → routes → frontend pattern (see
  `docs/CAPABILITY_TEMPLATE.md`) rather than inventing a new shape each
  time.
- **Future AI assistance is editorial only.** AI is scoped to helping
  editors verify and draft content faster — never patient-facing, never
  autonomous, never bypassing manual approval.

---

## Current Architecture

Atlas models a hospital's structure and the patient's path through it as a
chain of entities, each owned by (or optionally attached to) the one above
it:

```
Hospital
   │
   ├──▶ Departments  ───────────────┐
   │                                │
   ├──▶ Doctors ──▶ Doctor Affiliations ──▶ (Hospital, Department context)
   │                                │              │
   │                                │              ▼
   │                                │        OPD Schedule ──▶ Schedule Slots
   │                                │              │
   │                                │              ▼
   │                                │      Registration Guidance
   │                                │      (or attached directly to Hospital)
   │                                │
   ├──▶ Facilities ─────────────────┘
   ├──▶ Guides
   └──▶ (Medical Knowledge is hospital-independent, linked to Departments + Guides)

Search indexes across all of the above.
Admin provides CRUD for every entity.
API (Express) is the only thing that talks to the Database (Postgres via Drizzle).
```

Key relationship notes:

- **Doctor Affiliation** is the join between Doctor and Hospital (with an
  optional Department context) — a doctor can practice at multiple
  hospitals, in a different department at each. See
  `docs/ATLAS-008-DOCTOR-DOMAIN-DESIGN.md`.
- **OPD Schedule** is a recurring weekly clinic schedule, made up of one or
  more **Schedule Slots** (day-of-week + time window). See
  `docs/ATLAS-009-OPD-SCHEDULE-DOMAIN-DESIGN.md`.
- **Registration Guidance** attaches to exactly one owner — either a
  Hospital (the general/default guidance) or a specific OPD Schedule (a
  narrower override). See
  `docs/ATLAS-010-REGISTRATION-PATIENT-JOURNEY-DOMAIN-DESIGN.md` and
  `.agents/memory/registration-guidance-domain.md`.
- **Facilities** and **Guides** are many-to-many with Hospital (a facility
  or guide can be relevant to more than one hospital).
- **Medical Knowledge** is intentionally hospital-independent — it links
  to Departments and Guides, not to a specific Hospital, because clinical
  reference content (e.g. "what is an MRI") isn't hospital-specific.
- **Search** queries across Hospitals, Departments, Doctors, Facilities,
  Guides, Medical Knowledge, OPD Schedules, and Registration Guidance, with
  the last two resolving to a deep link to their owning page.
- **Admin** (`/admin/*` in atlas-next) provides an unauthenticated,
  intentionally minimal CRUD UI for every entity above.
- **API** (`artifacts/api-server`) is the only service with a database
  connection; both the public site and the admin UI go through it over
  HTTP.
- **Database** is PostgreSQL, accessed exclusively through Drizzle ORM in
  `lib/db/src/schema/`.

For the concrete repository-level structure of routes/repositories/pages,
see `docs/ARCHITECTURE.md`.

---

## Folder Structure

```
artifacts-monorepo/
├── artifacts/              # Deployable applications (each is its own package)
│   ├── atlas-next/         # Next.js frontend — public site + /admin/* CRUD, served at /atlas-next
│   ├── api-server/         # Express 5 API server, served at /api
│   └── mockup-sandbox/     # Design/prototyping sandbox — not part of the shipped product
├── lib/                    # Shared libraries consumed by artifacts
│   ├── api-spec/           # OpenAPI 3.1 contract — single source of truth for HTTP shape
│   ├── api-zod/            # Generated Zod schemas (Orval output, do not hand-edit)
│   ├── api-client-react/   # Generated React Query hooks (Orval output, do not hand-edit)
│   └── db/                 # Drizzle ORM schema + Postgres client
├── docs/                   # Architecture, capability design, and process documentation
├── scripts/                # Standalone workspace utility scripts
└── pnpm-workspace.yaml     # Workspace package discovery, catalog pins, overrides
```

Responsibility summary:

- **`artifacts/atlas-next`** — the only frontend. Its `app/` directory
  holds both the public site and the `/admin/*` pages; `lib/` holds
  server-side data-access wrappers that call the API server over HTTP
  (never the database directly); `components/` holds shared UI.
- **`artifacts/api-server`** — the only service with a database
  connection. `routes/` are thin HTTP handlers, `repositories/` are pure
  data access, `validators/` re-export generated Zod schemas from a stable
  path.
- **`artifacts/mockup-sandbox`** — a Vite preview server used for visual
  design exploration on the Canvas. It is not part of the deployed
  product and has no database access.
- **`lib/`** — anything imported by more than one artifact, or generated
  code. `lib/api-spec/openapi.yaml` is the API contract of record;
  `lib/api-zod` and `lib/api-client-react` are regenerated from it and
  should never be hand-edited.
- **`docs/`** — this file, the architecture/engineering/roadmap documents,
  and one design document per capability (`ATLAS-0XX-*-DESIGN.md`).
- **`scripts/`** — one-off or repeated operational scripts, not part of
  any running service.

---

## Capability Status

| Capability | Name                             | Status      | What it introduced                                                                                                                                                                                                                                                                 |
| ---------- | -------------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ATLAS-001  | Hospital Management              | ✅ Complete | The first entity: `hospitals` table, CRUD API, public hospital profile page, admin page. Establishes the base entity every other capability attaches to.                                                                                                                           |
| ATLAS-003  | Guide Management                 | ✅ Complete | `guides` entity + `hospital_guides` join table, public guide pages, admin CRUD, search integration. First many-to-many-with-Hospital pattern.                                                                                                                                      |
| ATLAS-004  | Department Management            | ✅ Complete | `departments` entity + `hospital_departments` join table, public pages, admin CRUD, search integration.                                                                                                                                                                            |
| ATLAS-005  | Facility Management              | ✅ Complete | `facilities` entity + `hospital_facilities` join table, public pages, admin CRUD, search integration.                                                                                                                                                                              |
| ATLAS-006  | Medical Knowledge                | ✅ Complete | `medical_knowledge` entity, intentionally hospital-independent, linked to Departments and Guides via join tables.                                                                                                                                                                  |
| ATLAS-007  | Platform Foundation Sprint       | ✅ Complete | Extracted shared infrastructure (`EntityHeader`, `EntitySection`, `AdminSeoFields`, `AdminStatusSelect`, `lib/format-date.ts`, `lib/seo.ts`) and wrote `docs/ARCHITECTURE.md`, `docs/ENGINEERING_PRINCIPLES.md`, `docs/CAPABILITY_TEMPLATE.md`, `docs/ROADMAP.md` — no new entity. |
| ATLAS-008  | Doctor Management                | ✅ Complete | `doctors` entity + `doctor_affiliations` ternary join (doctor × hospital × optional department), public pages, admin CRUD, search integration.                                                                                                                                     |
| ATLAS-009  | OPD Schedule Management          | ✅ Complete | `opd_schedules` entity + `opd_schedule_slots` child table (recurring weekly day/time windows), public pages, admin CRUD, search integration.                                                                                                                                       |
| ATLAS-010  | Registration Guidance Management | ✅ Complete | `registration_guidance` entity, attached to exactly one of Hospital or OPD Schedule (XOR), whole-row-precedence resolution on the OPD Schedule page, admin CRUD, search integration. No standalone public page or homepage integration, by design.                                 |

Note on numbering: there is no ATLAS-002 in this repository's history —
capability numbers are assigned as work is requested and are not
guaranteed to be contiguous. Do not assume a missing number means lost
work; verify against `docs/` and `lib/db/src/schema/` before concluding
anything is missing.

---

## Entity Relationships

| Entity                | Owned by / attaches to                    | Cardinality                                                                       | Notes                                                                                                                                                                                           |
| --------------------- | ----------------------------------------- | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hospital              | — (base entity)                           | —                                                                                 | Predates the `status`/`seoTitle`/`seoDescription` pattern; does not carry those fields.                                                                                                         |
| Department            | Hospital                                  | Many-to-many (`hospital_departments`)                                             | A department can exist at more than one hospital.                                                                                                                                               |
| Facility              | Hospital                                  | Many-to-many (`hospital_facilities`)                                              | Same shape as Department.                                                                                                                                                                       |
| Guide                 | Hospital                                  | Many-to-many (`hospital_guides`)                                                  | Same shape as Department.                                                                                                                                                                       |
| Medical Knowledge     | Department, Guide                         | Many-to-many, no Hospital relation                                                | Deliberately hospital-independent — clinical reference content isn't hospital-specific.                                                                                                         |
| Doctor                | Hospital, Department                      | Via `doctor_affiliations` (ternary join: doctor × hospital × optional department) | A doctor's department context is only meaningful per-hospital, so it's modeled as one join row, not two independent many-to-many tables.                                                        |
| Doctor Affiliation    | Doctor + Hospital (+ optional Department) | One row per doctor-hospital pairing                                               | Carries hospital-specific `designation`, distinct from the doctor's own general title. Intended attachment point for OPD Schedule.                                                              |
| OPD Schedule          | Doctor Affiliation                        | One-to-many (an affiliation can have multiple schedules)                          | A schedule belongs to "this doctor, at this hospital, in this department" — exactly what one affiliation row represents.                                                                        |
| Schedule Slot         | OPD Schedule                              | One-to-many                                                                       | A recurring day/time window. Kept as a child table (not columns on OPD Schedule) so shared schedule attributes aren't repeated per weekday, and multiple daily shifts are just additional rows. |
| Registration Guidance | Hospital **or** OPD Schedule              | Exactly one owner (XOR, enforced in application validation, not a DB constraint)  | Hospital-level = general/default guidance; OPD-Schedule-level = a narrower override for that specific clinic. See `.agents/memory/registration-guidance-domain.md`.                             |

These relationships were chosen to mirror how a patient actually
experiences a hospital: broad, hospital-wide information (departments,
facilities, guides) applies everywhere by default, while doctor- and
schedule-specific information (affiliations, OPD schedules, registration
overrides) narrows that down for a specific visit — without ever
duplicating or merging fields across levels.

---

## Current Patient Journey

```
Search
   │
   ▼
Hospital
   │
   ▼
Department
   │
   ▼
Doctor
   │
   ▼
OPD Schedule
   │
   ▼
Registration Guidance (own OPD-Schedule row, else the Hospital's row)
   │
   ▼
Visit Hospital
```

Every step of this journey resolves to a real, editorially-verified
public page today. No step in this journey involves booking, payment, a
queue number, or a login — Atlas's job ends at "you now know where to go,
when, and what to bring."

---

## Search

Search (`artifacts/atlas-next/app/search/page.tsx`) is a single page that
queries across all published entities: Hospitals, Departments, Doctors,
Facilities, Guides, Medical Knowledge, OPD Schedules, and Registration
Guidance.

Search is intentionally simple today: **case-insensitive substring
matching** against each entity's name/summary/relevant text fields, no
ranking, no fuzzy matching, no full-text index. This is a deliberate
choice for the current phase — it is easy to reason about, easy to debug,
and sufficient while the dataset is small and every record is manually
curated.

Future improvements under consideration (not scheduled, not scoped):
Postgres full-text search or a dedicated search index, relevance ranking,
typo tolerance, and possibly AI-assisted query understanding — all listed
in `docs/ROADMAP.md` and none should be implemented without an explicit
capability request.

---

## SEO Strategy

Atlas is built for long-term organic search authority, not bolted-on SEO:

- **Server Components** — every public page is server-rendered from the
  first commit of its capability, not a client-rendered SPA with SEO
  retrofitted later.
- **Metadata** — every public page implements `generateMetadata` using the
  shared helpers in `lib/seo.ts` (`buildEntityMetadata`,
  `notFoundMetadata`, `errorFallbackMetadata`), so every entity gets a
  real `<title>` and meta description, including 404 and error states.
- **Canonical URLs** — pages are addressed by slug
  (`/hospitals/[slug]`, `/opd-schedules/[slug]`, etc.), giving every
  entity one stable, human-readable URL.
- **Open Graph** — covered by the shared metadata helpers where
  applicable today.
- **Future JSON-LD** — structured data (e.g. `MedicalOrganization`,
  `Physician` schema.org types) is a planned but unscoped future
  capability — do not add ad hoc JSON-LD without a design pass.
- **Future Sitemap** — a generated sitemap covering all published
  entities is planned but not yet implemented.
- **Future Internal Linking** — cross-linking between related entities
  (e.g. a Doctor page linking to their OPD Schedules) is expected to grow
  organically as more capabilities ship; no dedicated "related content"
  engine exists yet.

---

## Editorial Strategy

- **Manual verification** — every entity has `verified` (boolean) and
  `lastVerifiedAt` (timestamp) fields. Content is expected to be checked
  against a real source before being marked verified, not assumed correct
  because it was entered once.
- **Trusted sources** — hospital, doctor, and schedule information should
  come from the hospital's own official channels (official website,
  official notices) wherever possible, not aggregator sites or
  unconfirmed third-party listings. See `docs/EDITORIAL_GUIDE.md`.
- **Hospital-first editing** — the Hospital record is the anchor; new
  Departments/Doctors/Facilities/Guides/OPD Schedules/Registration
  Guidance are entered in relation to an existing, already-verified
  Hospital record rather than created standalone.
- **No automated publishing** — `status` moves from `draft` to
  `published` only via a deliberate manual action in the admin UI. There
  is no scheduled job or webhook that flips this automatically.
- **Future AI suggestions** — AI is expected to eventually help surface
  stale or inconsistent records and draft first-pass content for review,
  but never to auto-publish.
- **Human approval required** — for the foreseeable future, every
  published record has been reviewed by a human, even if AI assistance is
  introduced upstream of that review.

See `docs/EDITORIAL_GUIDE.md` for the full editorial standards.

---

## Future Roadmap

In rough priority order (none of these are scheduled — see
`docs/ROADMAP.md` for the authoritative, living version):

1. **Editorial Workflow** — a real review/approval flow beyond a raw
   status dropdown (e.g. review queues, change history, reviewer
   attribution).
2. **Production Readiness** — caching strategy, rate limiting, monitoring,
   deployment hardening.
3. **Authentication** — every admin page currently has a TODO noting it
   should be gated behind an admin check once auth exists. No auth system
   has been chosen.
4. **Images** — no entity currently supports image uploads; hospitals,
   doctors, and facilities are text-only today.
5. **Structured Data** — JSON-LD, sitemap, and richer internal linking
   (see "SEO Strategy" above).
6. **Performance** — caching layer for server-side fetches (currently all
   `cache: "no-store"`), covered in `docs/ROADMAP.md`.
7. **Accessibility** — no dedicated accessibility audit has been performed
   yet.
8. **AI Editorial Assistant** — the first AI capability, scoped strictly
   to helping editors verify/draft content (see "Editorial Strategy").
9. **Launch** — public launch readiness, once the above are addressed.

---

## Things Intentionally Not Built

The following are deliberately out of scope until a specific capability
request introduces them. Their absence is a design decision, not an
oversight:

- **Appointments** — no booking, no time-slot reservation. OPD Schedules
  describe recurring availability windows, not bookable occurrences.
- **Payments** — no billing, no payment processing anywhere in the
  system.
- **Ratings** — no patient or public rating of hospitals/doctors.
- **Reviews** — no user-generated review content.
- **Notifications** — no email/SMS/push notifications of any kind.
- **Patient Login** — no patient-facing authentication or accounts. (Admin
  pages are also unauthenticated today, but for a different reason — see
  `docs/ROADMAP.md`.)
- **Insurance** — no insurance verification, network checking, or claims
  content. (Note: a static, unpopulated `/insurance-billing` placeholder
  nav page exists in `atlas-next` — see `docs/ARCHITECTURE.md` for the
  full list of placeholder pages. It has no data model behind it.)
- **Queue Management** — no token numbers, no live queue position.
- **Live Availability** — OPD Schedules are recurring templates, not
  real-time "is the doctor in right now" status.

---

## Engineering Principles

Every capability follows the same layer order, established with
ATLAS-001 and repeated through ATLAS-010:

```
Schema (lib/db/src/schema/<entity>.ts)
   │
   ▼
OpenAPI (lib/api-spec/openapi.yaml)
   │
   ▼
Generated Zod (lib/api-zod, via Orval codegen)
   │
   ▼
Repository (artifacts/api-server/src/repositories/<entity>.repository.ts)
   │
   ▼
Routes (artifacts/api-server/src/routes/<entity>/)
   │
   ▼
Server Data Layer (artifacts/atlas-next/lib/<entity>.ts)
   │
   ▼
Admin (artifacts/atlas-next/app/admin/<entity>/page.tsx)
   │
   ▼
Public Integration (artifacts/atlas-next/app/<entity>/[slug]/page.tsx, and/or a section on an owning entity's page)
   │
   ▼
Search (artifacts/atlas-next/app/search/page.tsx)
```

**Why this must continue:** it is the only pattern every existing
capability follows, which means anyone reading one capability's code can
predict the shape of every other capability's code. Deviating from it for
a single entity would mean every future reader has to learn two patterns
instead of one, for no functional benefit. See
`docs/CAPABILITY_TEMPLATE.md` for the full step-by-step version of this
diagram, and `docs/DEVELOPER_GUIDE.md` for how to actually implement each
step.

---

## Verification Process

Every capability is expected to go through the same process before it's
considered done:

```
Design            — a docs/ATLAS-0XX-*-DESIGN.md doc for anything with a
                     non-trivial domain decision (ownership, cardinality,
                     resolution rules)
   │
   ▼
Review            — sanity-check the design against existing entities and
                     the Engineering Principles above before writing code
   │
   ▼
Implementation    — follow the layer order above, one capability at a time
   │
   ▼
Typecheck         — `pnpm run typecheck` (root command; builds libs, then
                     checks every artifact)
   │
   ▼
Lint              — `pnpm run lint`
   │
   ▼
Manual Verification — exercise the real API (curl or the admin UI) and the
                     real public pages; screenshot where useful
   │
   ▼
Cleanup Test Data — any record created purely to verify behavior is
                     deleted before the capability is considered complete
```

See `docs/DEVELOPER_GUIDE.md` for the concrete commands and common
mistakes at each step.
