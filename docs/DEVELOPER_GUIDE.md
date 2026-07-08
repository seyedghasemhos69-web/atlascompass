# Developer Guide

Practical guidance for implementing, testing, and verifying work in this
repository. This document assumes you have already read
`docs/PROJECT_CONTEXT.md` for the "why"; this is the "how."

---

## Coding Standards

- **TypeScript everywhere**, strict mode, shared via `tsconfig.base.json`.
  Never cast to `any` to silence a type error — fix the type.
- **Zod for all boundary validation.** Request bodies are validated with
  the generated `@workspace/api-zod` schemas (re-exported through
  `validators/`), not hand-written shape checks.
- **No `console.log` in server code.** Use `req.log` inside route
  handlers and the singleton `logger` elsewhere in `api-server`.
  `console.error` is acceptable only in `atlas-next`'s server-side
  `lib/*.ts` files, where pino isn't available (Next.js Node runtime).
- **ESLint + Prettier are workspace-wide.** Do not add a per-package
  ESLint or Prettier config — run `pnpm run lint` / `pnpm run format` from
  the root.
- **No silent fallbacks.** If a fetch fails, either degrade explicitly (a
  list renders empty) or throw explicitly (a detail page shows a real
  error). Never render placeholder/fake data to paper over a failure.

---

## Architecture Rules

- **The API server is the only thing with a database connection.** No
  frontend, including `atlas-next`'s Server Components, imports
  `@workspace/db` or talks to Postgres directly. Everything goes through
  HTTP to `artifacts/api-server`.
- **Repositories are pure data access.** No slug generation, no business
  rules, no custom thrown errors — just queries. Slugs and other derived
  fields are computed in the route handler.
- **Routes stay thin.** Validate with the Zod schema, call the
  repository, shape the response. Nothing else.
- **`lib/<entity>.ts` files in atlas-next are server-only.** Never
  imported by a Client Component or browser code. `list*` functions never
  throw (return `[]` on failure); `get*BySlug` functions return `null` on
  404/unpublished and throw a typed `<Entity>LookupError` otherwise.
- **One source of truth per concept** — see `docs/ENGINEERING_PRINCIPLES.md`
  for the full list (HTTP contract → OpenAPI only; DB shape → Drizzle
  table only; etc.). Do not duplicate a shape by hand when a generated
  version already exists.
- **Ownership/ resolution rules belong in application code, not database
  constraints**, when they involve cross-entity logic (see Registration
  Guidance's hospital-XOR-schedule rule). The database enforces structural
  constraints (foreign keys, not-null); Zod `.refine()` enforces domain
  rules.

---

## Folder Conventions

See `docs/ARCHITECTURE.md` for the authoritative, currently-accurate
folder tree. In short:

- `artifacts/api-server/src/routes/<entity>/` — one directory per entity.
- `artifacts/api-server/src/repositories/<entity>.repository.ts` — one
  file per entity.
- `artifacts/api-server/src/validators/<entity>.ts` — stable re-export of
  generated Zod schemas.
- `lib/db/src/schema/<entity>.ts` — one file per table; join tables get
  their own file too (e.g. `hospital-departments.ts`).
- `artifacts/atlas-next/app/<entity>/[slug]/` — public detail page +
  `error.tsx` + `not-found.tsx`.
- `artifacts/atlas-next/app/admin/<entity>/page.tsx` — admin CRUD page.
- `artifacts/atlas-next/lib/<entity>.ts` — server-side fetch wrapper.

Do not invent a new top-level folder for a new entity — it fits into the
existing per-layer directories above.

---

## Naming Conventions

- **Entity file names are kebab-case, singular-or-plural matching the
  table name** — e.g. `registration-guidance.ts`, `opd-schedules.ts`,
  `doctor-affiliations.ts`.
- **Join tables are named `<owner>-<owned>.ts`** — e.g.
  `hospital-departments.ts`, `medical-knowledge-guides.ts`.
- **Drizzle table exports are `camelCase` + `Table` suffix** — e.g.
  `hospitalsTable`, `doctorAffiliationsTable`.
- **Repository functions read as verbs**: `list`, `findById`, `findBySlug`,
  `create`, `update`, `delete`, `listPublished`, `list<Related>For<Entity>`.
- **Frontend lookup errors are `<Entity>LookupError`** — e.g.
  `HospitalLookupError`.
- **OpenAPI schema names match the generated Zod export name** — check the
  generated output before naming a new schema so `validators/<entity>.ts`
  re-exports match without renaming gymnastics.

---

## How New Capabilities Are Implemented

Follow `docs/CAPABILITY_TEMPLATE.md` step by step — it is the canonical,
detailed reference (schema → OpenAPI → codegen → validators → repository
→ routes → server data layer → public page → admin page → search). Do not
improvise a different order; every existing capability was built in this
order and later readers rely on that consistency.

Before starting a new capability with any non-trivial domain question
(ownership, cardinality, resolution/precedence rules), write a short
`docs/ATLAS-0XX-<NAME>-DOMAIN-DESIGN.md` first, following the shape of
`docs/ATLAS-010-REGISTRATION-PATIENT-JOURNEY-DOMAIN-DESIGN.md`. Purely
mechanical, template-following capabilities (e.g. another
Hospital-many-to-many entity with no new resolution logic) don't
necessarily need one — use judgment.

---

## Common Mistakes to Avoid

- **Adding a feature "because it seems related."** Foundation-first
  phasing means building Hospital Management didn't imply Departments and
  Doctors too — each capability is scoped to exactly what was requested.
  See "User preferences" in `replit.md`.
- **Hand-writing a Zod schema that duplicates a generated one.** If
  `@workspace/api-zod` already has it, re-export it from `validators/`
  instead.
- **Putting business logic in a repository.** If you find yourself writing
  an `if` that isn't a raw query condition inside `repositories/`, move it
  up to the route handler or a dedicated validator `.refine()`.
- **Modeling an XOR or "exactly one owner" relationship as a DB
  constraint.** This codebase enforces domain rules like Registration
  Guidance's ownership rule in application-level Zod validation, not as a
  Postgres constraint. Match that pattern for similar future cases.
- **Field-merging across a fallback/precedence chain.** When one entity's
  page can show either its own row or a parent's row (e.g. OPD Schedule →
  Hospital for Registration Guidance), always show one row in full, never
  merge fields from both. See `.agents/memory/registration-guidance-domain.md`.
- **Forgetting `pnpm --filter @workspace/api-spec run codegen`** after an
  OpenAPI spec change — the generated Zod/React Query code will not
  update itself.
- **Forgetting `pnpm --filter @workspace/db run push`** after a schema
  change — the code will typecheck against a table that doesn't exist in
  the actual database yet.
- **Using `fetch("/api/...")` from server-side Next.js code.** Server-side
  fetches must use the internal base URL (`serverEnv.INTERNAL_API_BASE_URL`);
  the browser-relative `/api/...` path only works from client-side code.
- **Leaving test data behind.** Any record created to manually verify a
  capability must be deleted before considering the capability complete.

---

## How to Test

Automated end-to-end testing (`runTest`) is not enabled for this project
today — all verification is manual:

- **API layer:** use `curl` against the running API server through the
  shared proxy (`localhost:80/api/...`), exercising create/read/update/
  delete and any domain-specific validation (e.g. XOR checks) for both
  success and expected-failure cases.
- **Frontend layer:** use the preview pane / a screenshot tool against the
  running `atlas-next` workflow to confirm a new section or page actually
  renders with real data, not just that it typechecks.
- Always clean up any record created purely for testing afterward.

---

## How to Verify

Before considering any capability done, in order:

1. `pnpm run typecheck` — the canonical full check (builds libs, then
   checks every artifact). Trust this over editor/LSP state if they
   disagree.
2. `pnpm run lint` — must be clean.
3. Manual verification (see "How to Test" above) against the real running
   app, not just static analysis.
4. Delete any test data created during manual verification.

`pnpm run build` is not the right verification command for a single
artifact from the shell — it requires workflow-provided environment
variables (`PORT`, `BASE_PATH`) that aren't set outside the workflow.
Use `pnpm --filter @workspace/<name> run typecheck` for a scoped check
instead.

---

## How to Keep Consistency

- When in doubt about a pattern, find the most recently completed
  capability (currently ATLAS-010, Registration Guidance) and match its
  shape rather than inventing a new one.
- If you believe an existing pattern should change, raise it as a design
  decision (a doc, or a discussion) rather than silently diverging in one
  new capability — a single inconsistent capability is more costly to
  future readers than a slightly imperfect shared pattern.
- Keep `replit.md` and `docs/PROJECT_CONTEXT.md` updated when a new
  capability changes the "Capability Status" list or introduces a new
  architecture decision worth documenting — but don't duplicate detail
  that already lives in a capability's own design doc.
