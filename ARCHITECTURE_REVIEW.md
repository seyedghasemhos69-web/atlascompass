# Project Atlas — Architecture Review Report

**Date:** July 4, 2026
**Scope:** Engineering scaffold review only. No product features, schemas, auth, or routing exist yet — this review evaluates the foundation those will be built on.
**Status of recommendations:** Advisory only. Nothing in this report has been implemented.

---

## 1. Current Folder Structure

```text
artifacts/
  atlas-web/          # React + Vite frontend
    src/
      app/            # (README only) intended home for router/providers composition
      pages/          # route-level components (currently: not-found.tsx only)
      components/
        ui/           # vendored shadcn/ui primitives (~55 files, untouched template code)
      features/       # (empty) vertical feature module home
      services/       # (empty) data-access layer home
      lib/             # thin third-party wrappers (currently: cn() helper only)
      hooks/          # shared hooks (currently: vendored use-mobile/use-toast only)
      types/          # (stub) shared cross-cutting types
      utils/          # (stub) pure helper functions
      config/         # config/env.ts — validated import.meta.env access
      App.tsx         # router + provider composition (lives at src/ root, not app/)
      main.tsx        # entrypoint
  api-server/         # Express 5 backend
    src/
      routes/         # route modules (currently: health.ts only)
      middlewares/    # (empty, .gitkeep only)
      lib/            # logger.ts (pino)
      app.ts          # express app assembly (middleware pipeline + router mount)
      index.ts         # process entrypoint (port binding, listen)
  mockup-sandbox/     # Canvas/design-prototyping tool, not part of the product
lib/
  api-spec/           # openapi.yaml — source of truth for the API contract
  api-zod/            # generated Zod schemas from the OpenAPI spec (server + shared)
  api-client-react/   # generated fetch client + React Query hooks (client-side consumers)
  db/                 # Drizzle ORM setup; src/schema/index.ts is empty (no tables yet)
```

### Responsibility of each major folder

| Folder                       | Responsibility                                                                  | Notes                                                                                                                                                                        |
| ---------------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `atlas-web/src/app`          | Router, providers, layout shell composition                                     | Currently just a README; actual router lives in `App.tsx` at `src/` root                                                                                                     |
| `atlas-web/src/pages`        | Route-level screens, one file per route                                         | Only the 404 page exists                                                                                                                                                     |
| `atlas-web/src/components`   | Shared, reusable UI; `components/ui` is the vendored shadcn primitive kit       | Correctly separated from feature-specific UI                                                                                                                                 |
| `atlas-web/src/features`     | Vertical, self-contained product feature modules                                | Intentionally empty — correct at this stage                                                                                                                                  |
| `atlas-web/src/services`     | Data-access layer, should wrap `@workspace/api-client-react`                    | Intentionally empty — correct at this stage                                                                                                                                  |
| `atlas-web/src/lib`          | Thin wrappers around third-party libraries                                      | Only `cn()` (clsx/tailwind-merge) exists                                                                                                                                     |
| `atlas-web/src/hooks`        | Shared, cross-cutting React hooks                                               | Only vendored scaffold hooks exist                                                                                                                                           |
| `atlas-web/src/types`        | Shared, hand-written types not covered by generated API types                   | Stub                                                                                                                                                                         |
| `atlas-web/src/utils`        | Pure, dependency-free helpers                                                   | Stub                                                                                                                                                                         |
| `atlas-web/src/config`       | Centralized, validated environment access                                       | `env.ts` — good pattern, frontend only                                                                                                                                       |
| `api-server/src/routes`      | HTTP route definitions                                                          | One health route                                                                                                                                                             |
| `api-server/src/middlewares` | Express middleware (auth, error handling, request validation)                   | Empty — no middleware exists yet beyond what's inlined in `app.ts`                                                                                                           |
| `api-server/src/lib`         | Server-side infra wrappers (logger, etc.)                                       | Only `logger.ts`                                                                                                                                                             |
| `lib/db`                     | Drizzle schema + Postgres connection pool                                       | Schema empty by design; connection pool (`db/src/index.ts`) throws immediately if `DATABASE_URL` is unset — this module cannot even be imported yet without a provisioned DB |
| `lib/api-spec`               | OpenAPI contract, single source of truth                                        | One endpoint (`/healthz`)                                                                                                                                                    |
| `lib/api-zod`                | Generated Zod validators from the spec                                          | Used server-side to validate the health response before sending it                                                                                                           |
| `lib/api-client-react`       | Generated fetch client + typed error classes (`ApiError`, `ResponseParseError`) | Solid, framework-agnostic implementation; not yet consumed anywhere in `atlas-web`                                                                                           |

### What may become problematic as the project scales

1. **`App.tsx` lives at `src/` root while `app/` is documented as its future home.** This is a known, intentional interim state (per the `app/README.md` TODO), but if it's forgotten, router/provider logic will keep accumulating in one file instead of being split into `app/router.tsx`, `app/providers.tsx`, `app/layout.tsx` as pages multiply.
2. **`components/ui` (55 vendored files) sits alongside the future home for hand-written shared components.** There's no naming or folder convention yet distinguishing "vendored primitive" from "our composed component" — as the team adds composed components (e.g. `PatientCard`, `AppointmentTable`), without a convention they'll end up either dumped into `components/ui` (polluting the vendored kit) or scattered ad hoc.
3. **`lib/` is overloaded across two different meanings.** In `atlas-web`, `lib/` means "third-party wrapper" (per its own doc comment). In the workspace root, `lib/` means "shared publishable package" (`lib/db`, `lib/api-spec`, etc.). This naming collision is harmless today but is worth flagging — a new engineer skimming the tree could confuse workspace-level `lib/*` packages with the artifact-local `src/lib/` folder.
4. **No `constants/` or equivalent for shared, cross-cutting constant values** (route paths, feature flags, enums shared between client/server). Not a problem yet since nothing exists to share, but as soon as more than one page needs the same route string or magic value, this gap becomes visible.
5. **`middlewares/` is empty with no scaffolding guidance (no README/TODO like the frontend folders have).** Every frontend stub folder (`features/`, `services/`, `types/`, `utils/`) has a README explaining intent and guardrails; `api-server/src/middlewares` does not. This is a minor documentation inconsistency, not a structural flaw.

---

## 2. Dependency Flow

### Intended direction (frontend)

```
pages/  →  features/*/  →  services/  →  @workspace/api-client-react  →  api-server (HTTP)
   ↓            ↓              ↓
components/   components/   types/
   ↓
lib/, utils/, config/
```

- `pages` compose `features` and `components`.
- `features` may use `services`, `components`, `lib`, `utils`, `types`, but features should not import each other's internals (per `features/README.md` — only through a feature's `index.ts`, or better, through `services`/`lib`).
- `services` wrap the generated API client (`@workspace/api-client-react`) and should be the only place that talks to the network.
- `components`, `lib`, `utils`, `types`, `config` are foundational — nothing should depend on `pages` or `features` from below.

### Intended direction (backend)

```
index.ts (process entry) → app.ts (middleware pipeline) → routes/ → (future) services/repositories → lib/db
                                      ↓
                                 middlewares/
                                      ↓
                                    lib/ (logger, etc.)
```

- `routes` should stay thin — parse/validate request, call a service, shape the response.
- `@workspace/db` is the only module that should import `drizzle-orm`/`pg` directly; nothing in `api-server/src/routes` should reach into a database driver directly.

### Dependency violations found

**None yet** — there is no route, service, or feature code written beyond the scaffold, so there's nothing to violate. This is the ideal time to document and enforce the direction before it's violated.

### Future risks to watch for

1. **No enforcement mechanism exists for the intended dependency direction.** The rules above are currently documentation-only (README prose). Nothing in ESLint or TypeScript project references stops a future `pages/` component from calling `fetch()` directly, or a `features/x` module from importing `features/y/SomeInternalComponent` directly. Once real features exist, this is the highest-risk gap — conventions decay fast without lint enforcement.
2. **`services/` will eventually wrap `@workspace/api-client-react`, but nothing wires that dependency today.** `atlas-web/package.json` already depends on `@workspace/api-client-react` (`workspace:*`), so the plumbing is present, but zero files import it yet. When the first service is written, it's worth confirming call sites go through `services/`, not straight from a component.
3. **`lib/db`'s connection pool is instantiated at module import time** (`export const pool = new Pool(...)` runs on import, not lazily). Once real routes start importing `@workspace/db`, every process that imports it — including build scripts, tests, or tooling — will require `DATABASE_URL` to be set or it throws immediately. This is fine for a running server but can be a footgun for scripts/tests that only need types, not a live connection.
4. **`api-server` has no service/repository layer between `routes/` and `@workspace/db`.** With only a health route today there's no violation, but the _shape_ of the dependency chain (`routes/ → db` with nothing between) will invite routes to embed query logic directly the moment the first real endpoint is added, unless a service/repository layer is introduced deliberately (see §3).
5. **Cross-artifact dependency direction:** `atlas-web` → `api-client-react`/`api-zod` (generated from `api-spec`) → consumed by `api-server`. This triangle is correct and enforces a single source of truth (`openapi.yaml`), but nothing prevents `atlas-web` from someday depending on `@workspace/db` directly (which would leak server-only concerns like connection strings into a browser bundle). Worth a lint/architecture rule once the workspace has more than one or two engineers.

---

## 3. Missing Architectural Layers

Evaluated against the project's actual current needs — not speculative future needs. Recommendations are limited to what already shows friction or an ambiguity in the current scaffold.

| Layer                                      | Status                                                                                                                                                                                                                                                     | Recommend now?                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **API client layer**                       | Exists (`@workspace/api-client-react`, generated from OpenAPI)                                                                                                                                                                                             | Already done — no action needed                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **Validation layer**                       | Exists at the API boundary (`@workspace/api-zod`, used in `routes/health.ts`)                                                                                                                                                                              | Already done — pattern is established, just needs to be repeated per new endpoint                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| **Configuration layer (frontend)**         | Exists (`config/env.ts`, validated with Zod)                                                                                                                                                                                                               | Already done                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| **Configuration layer (backend)**          | **Missing.** `api-server` reads `process.env["PORT"]` and `process.env.NODE_ENV`/`LOG_LEVEL` directly and ad hoc, in two different files (`index.ts`, `lib/logger.ts`), with two different validation styles (manual `if` checks vs. no validation at all) | **Yes, low effort.** Mirror the frontend pattern: a `src/config/env.ts` in `api-server` with a Zod schema for `PORT`, `NODE_ENV`, `LOG_LEVEL`, `DATABASE_URL` (once provisioned), parsed once at startup. Benefit: one fail-fast point instead of scattered manual checks; consistent with the frontend convention already established. Tradeoff: none meaningful — this is a small, mechanical change. Effort: ~30 minutes when the second env var is introduced (not urgent with only `PORT` today).                                                                                                                                                         |
| **Logging**                                | Exists on the server (`pino` + `pino-http`, with redaction for auth headers/cookies)                                                                                                                                                                       | Already done. **Frontend has no logging/error-reporting story** — acceptable for now since there's no error-prone logic yet, but flag before an AI module or auth flow lands (client-side errors will need _somewhere_ to go — even if just `console.error` today and a real sink like Sentry later). Not urgent.                                                                                                                                                                                                                                                                                                                                              |
| **Error handling (backend)**               | **Missing.** `app.ts` has no centralized Express error-handling middleware (`(err, req, res, next) => ...`). A thrown error in any future route currently has no defined behavior beyond Express's default handler.                                        | **Yes, when the first non-trivial route is added.** A single error-handling middleware (mapping known error types — e.g. Zod validation errors, a future `NotFoundError`/`ValidationError` — to consistent HTTP responses) prevents every route from reinventing error shapes. Benefit: consistent API error contract for `api-client-react`'s `ApiError` to parse against. Tradeoff: requires deciding on an error response shape (e.g. RFC 9457 `application/problem+json`, which the client's `Accept` header already asks for — `DEFAULT_JSON_ACCEPT` includes `application/problem+json`). Effort: ~1–2 hours including a couple of custom error classes. |
| **Error handling (frontend)**              | Partially exists — `api-client-react` throws typed `ApiError`/`ResponseParseError`, and React Query has retry/error state built in, but there's no app-level error boundary or toast-on-failure convention yet                                             | **Not yet** — no components consume the API client, so there's nothing to standardize against. Revisit once the first `services/` call site exists.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| **Repository/data-access layer (backend)** | **Missing, but appropriately deferred.** `lib/db` exposes a raw Drizzle `db` instance; nothing wraps it in domain-specific query functions.                                                                                                                | **Not yet — correctly deferred.** No schema exists, so a repository layer has nothing to wrap. Recommend introducing one _only_ once the first real table lands — e.g. a `src/repositories/` or `src/services/` folder in `api-server` with one function per query, so routes never call `db.select()` directly. Flagging now so it's not forgotten later, not because it's needed today.                                                                                                                                                                                                                                                                      |
| **Domain/business-logic layer**            | **Missing, but appropriately deferred.** No domain concepts (patients, appointments, etc.) exist, per explicit instruction.                                                                                                                                | **Not yet.** When it lands, keep it separate from both `routes/` (HTTP concerns) and `lib/db` (persistence concerns) — e.g. a `domain/` or `services/` folder in `api-server` holding pure business rules, testable without an HTTP request or a database.                                                                                                                                                                                                                                                                                                                                                                                                     |
| **Shared constants**                       | **Missing**, no folder exists                                                                                                                                                                                                                              | **Not yet.** Nothing currently needs sharing. Worth a `constants/` folder (frontend) or a shared `lib/` package if the _same_ constant (e.g. a set of enum values) must be identical on client and server — but that's speculative until a concrete case appears.                                                                                                                                                                                                                                                                                                                                                                                              |
| **Middleware layer (backend)**             | Scaffolded (`src/middlewares/`, empty) but with no example/convention documented, unlike every frontend stub folder                                                                                                                                        | **Low-effort, optional now.** Add a short README to `middlewares/` mirroring the pattern used in `features/README.md`/`services/README.md`, so the first contributor to add auth or request-logging middleware has the same guardrails the frontend folders already have. Effort: ~10 minutes.                                                                                                                                                                                                                                                                                                                                                                 |

---

## 4. Scalability Review

| Future capability                      | Can the current structure absorb it?                  | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| -------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Authentication**                     | **Yes, cleanly.**                                     | `api-server/src/middlewares/` is the natural home for auth middleware; `atlas-web/src/app/` (per its own README) is the natural home for an auth provider/context. `lib/db` and `lib/api-spec` can add a `users` table and `/auth/*` paths without restructuring. No changes needed today — this is exactly why those folders were scaffolded ahead of time.                                                                                                                                                                                                                                                                                                        |
| **AI module (chatbot, etc.)**          | **Yes, with one open question.**                      | Fits as a `features/ai-assistant/` vertical module on the frontend and a `routes/ai.ts` + dedicated service on the backend. Open question the team will need to decide (not urgent): if AI calls are long-running/streaming, Express's request/response model may need a streaming response pattern (SSE or chunked) that doesn't exist yet — flag as a future architecture decision, not a current gap.                                                                                                                                                                                                                                                            |
| **Hospital knowledge graph**           | **Partially — depends on the chosen storage engine.** | If modeled relationally, `lib/db` (Postgres + Drizzle) absorbs it fine as more tables. If the team wants an actual graph database (e.g. Neo4j) or heavy recursive/graph queries, that's a second data store the current `lib/db` package doesn't anticipate — would need a new `lib/graph-db` (or similar) package alongside `lib/db`, not a retrofit of it. This is a genuine open architecture decision worth flagging to the team before schema work starts, not something to guess at now.                                                                                                                                                                      |
| **SEO pages**                          | **Needs a decision, not a restructure.**              | The current stack is a Vite SPA (client-side rendered). Pure client-side rendering is workable for SEO only with extra effort (prerendering / dynamic meta tags via a library, or a headless-CMS + static export approach). If genuine SEO-critical public pages are a near-term requirement, the team should decide between (a) SPA + prerendering for specific routes, or (b) introducing SSR/SSG (e.g. migrating those specific pages to a framework with SSR support). This is the single biggest structural question in this review — worth deciding deliberately rather than discovering it late. No code change needed now; flagging it as a decision point. |
| **Admin dashboard**                    | **Yes, cleanly.**                                     | Fits as its own `features/admin/` module or, if access/deployment needs diverge enough (e.g. separate auth, separate deploy target), a second artifact under `artifacts/` (the workspace already supports multiple artifacts — `api-server`, `atlas-web`, `mockup-sandbox` coexist today). Decide based on how isolated the admin surface needs to be; either path works without restructuring what exists.                                                                                                                                                                                                                                                         |
| **Future mobile app**                  | **Yes — the workspace is already set up for this.**   | `lib/api-client-react`'s `custom-fetch.ts` explicitly already handles React Native/Expo differences (see its comments on `response.body` behavior and the `setBaseUrl`/`setAuthTokenGetter` functions, which exist specifically because "session cookies aren't automatically attached in Expo bundles"). The API client layer was clearly built anticipating a mobile consumer. No changes needed; a future Expo artifact would import the same `@workspace/api-client-react` and `@workspace/api-zod` packages `atlas-web` uses.                                                                                                                                  |
| **Future multilingual support (i18n)** | **No current blocker, but nothing is in place yet.**  | No i18n library, no string-externalization convention, and text is currently hardcoded inline (e.g. `App.tsx`'s placeholder copy). Not a problem today since there are only placeholder strings. Before real product copy is written at scale, the team should decide on an i18n library (e.g. `react-i18next`, `next-intl`-style pattern isn't applicable here since this isn't Next.js) and a convention for where translated strings live — ideally before hundreds of hardcoded strings accumulate across `pages/`/`features/`, since retrofitting i18n after the fact is mechanical but tedious. Not urgent; flag as a "decide before scaling copy" item.      |

**Overall:** the scaffold absorbs almost every listed capability without restructuring. The two genuine open decisions are the **SEO/rendering strategy** (SPA vs. SSR/prerendering) and the **knowledge-graph storage engine** (relational vs. graph database) — both are product/infrastructure decisions, not code debt, and both are correctly left undecided rather than guessed at in a foundation-only phase.

---

## 5. Engineering Recommendations

Ordered roughly by priority/urgency. None of these have been implemented — all require an explicit decision to proceed.

### High priority (do before or alongside the first real feature)

1. **Add a backend `config/env.ts`, mirroring the frontend pattern.**
   - **Why:** `api-server` currently validates env vars ad hoc and inconsistently (`index.ts` manually checks `PORT`; `lib/logger.ts` reads `NODE_ENV`/`LOG_LEVEL` with no validation at all).
   - **Benefit:** one fail-fast startup check; consistent with the already-established frontend convention; easy to extend when `DATABASE_URL` and future secrets are added.
   - **Tradeoff:** none significant — small, mechanical, no new dependency needed (Zod is already used elsewhere in the workspace).
   - **Effort:** ~30 minutes.

2. **Add centralized Express error-handling middleware.**
   - **Why:** No error middleware exists in `app.ts` today; any thrown error in a future route falls through to Express's default (generic, inconsistent) error response.
   - **Benefit:** consistent API error shape for `@workspace/api-client-react`'s `ApiError` to parse reliably; one place to decide the error response contract (e.g. `application/problem+json`, which the client already requests via its `Accept` header).
   - **Tradeoff:** requires deciding the error response schema up front — a small design decision, not just code.
   - **Effort:** ~1–2 hours, including 2–3 custom error classes (e.g. `NotFoundError`, `ValidationError`).

3. **Decide (don't yet implement) the rendering strategy for SEO-critical pages.**
   - **Why:** the current Vite SPA is client-rendered; if any near-term page needs to rank in search or render server-side (marketing pages, provider directories, etc.), that's a framework-level decision, not a code change that can be bolted on later without friction.
   - **Benefit:** avoids a late, expensive migration once dozens of pages exist.
   - **Tradeoff:** may mean introducing SSR/SSG tooling (a heavier stack) for only a handful of pages, or accepting SPA limitations for now.
   - **Effort:** a decision, not an implementation — but flag it before `pages/` grows.

### Medium priority (do when the second or third real feature lands)

4. **Introduce lightweight lint enforcement for the dependency direction described in §2**, once at least one real feature exists to calibrate against (e.g. restricting `pages/`/`features/` from importing `fetch` or a database client directly, or restricting cross-feature imports to `index.ts` public surfaces).
   - **Why:** conventions in README prose don't survive team growth without tooling backup.
   - **Benefit:** violations get caught in CI, not in code review guesswork.
   - **Tradeoff:** ESLint import-boundary rules can be fiddly to tune and occasionally produce false positives that need per-case `eslint-disable` comments.
   - **Effort:** ~2–3 hours to configure and validate against real code (not worth doing against an empty `features/` folder today).

5. **Add a short README to `api-server/src/middlewares/`**, matching the convention already used in `features/README.md` and `services/README.md`.
   - **Why:** every other stub folder documents its intent and guardrails; this one doesn't, which is a minor but easily-fixed inconsistency.
   - **Benefit:** consistency, onboarding clarity.
   - **Tradeoff:** none.
   - **Effort:** ~10 minutes.

6. **Decide a repository/data-access convention for `api-server`** (e.g. `src/repositories/` or per-feature service functions) _before_ the first table lands in `lib/db`, so the first real route doesn't set an ad hoc precedent by calling `db.select()` directly.
   - **Why:** easier to establish a convention before any code exists than to refactor after two or three routes have already diverged.
   - **Benefit:** keeps HTTP concerns (`routes/`) and persistence concerns (`lib/db`) cleanly separated.
   - **Tradeoff:** adds one layer of indirection for what might initially be trivial CRUD.
   - **Effort:** ~1 hour to write the convention/README; ongoing discipline to follow it.

### Low priority / informational only

7. **Note the `lib/` naming overlap** (workspace-root `lib/*` packages vs. `atlas-web/src/lib/` third-party wrappers) in onboarding docs, so new engineers aren't confused. No code change — documentation only.

8. **Revisit i18n and client-side error reporting/logging** before product copy and user-facing error flows scale up. Not urgent with only placeholder text and no error-prone logic today.

9. **Reconsider the knowledge-graph storage engine question** (relational vs. dedicated graph database) as a dedicated architecture-decision conversation once the hospital knowledge graph's actual query patterns are known (e.g. how deep/recursive the traversals need to be) — this is a data-modeling decision, not something to default into via `lib/db`/Postgres without discussion.

---

## Summary

The scaffold is in good shape for a foundation-only phase: the folder structure, dependency direction, validation pattern (Zod at the API boundary), and generated-client approach are all sound and already anticipate mobile/future consumers. There are no dependency violations today because no real code has been written yet — the risk is entirely in the _absence_ of enforcement (lint rules) and a couple of _small, mechanical_ gaps (backend env validation, centralized error handling) that are cheap to close before the first feature lands. The two decisions that genuinely need team discussion before they become costly to change later are the **SEO rendering strategy** and the **knowledge-graph storage engine** — both flagged above, neither guessed at here.
