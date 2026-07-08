# Atlas — Next.js Foundation (`@workspace/atlas-next`)

Engineering foundation for the Atlas frontend rebuild on **Next.js 15 (App
Router)**. This package exists alongside the original Vite frontend
(`artifacts/atlas-web`), which remains untouched for reference until this
new foundation is verified and the team decides to cut over.

No product pages, hospital/patient workflows, authentication, database
access, or AI features exist here — this is scaffolding only, mirroring the
same "foundation-only" phase the Vite app started from.

## Run & operate

- `pnpm --filter @workspace/atlas-next run dev` — run the dev server
- `pnpm --filter @workspace/atlas-next run build` — production build
- `pnpm --filter @workspace/atlas-next run start` — run the production build
- `pnpm --filter @workspace/atlas-next run typecheck` — typecheck this package
- `pnpm --filter @workspace/atlas-next run lint` — Next.js/App-Router-aware lint (in addition to the workspace-wide `pnpm run lint`, see "Tooling" below)
- Root `pnpm run typecheck` / `pnpm run lint` / `pnpm run format` already include this package automatically (it's a normal `artifacts/*` workspace package)

## Why Next.js 15 App Router

This is a deliberate rebuild decision, not a Vite migration. Key reasons an
App Router rewrite is worth the parallel build:

- **Server Components by default.** Most of a content/navigation-heavy
  healthcare front door (hospital directories, guide content, static pages)
  doesn't need to ship as client-side JavaScript. The App Router renders
  Server Components on the server and sends HTML, not a JS bundle that then
  fetches data — better first paint, less JS shipped to the browser.
- **File-system routing with layouts, streaming, and per-segment loading
  states are first-class**, instead of hand-rolled with a client router
  library (Vite app uses `wouter`). Nested layouts avoid re-rendering shared
  chrome (header/nav) when navigating between routes.
- **SEO and crawlability.** The Vite app is a pure client-rendered SPA — a
  crawler (or a user with JS disabled/slow) sees an empty shell until
  JavaScript executes. Next.js Server Components render real HTML on the
  server (or at build time for static routes), so meta tags, headings, and
  content are present in the initial response.
- **A path to a real backend without a second server.** Route Handlers and
  Server Actions (not used yet — explicitly out of scope for this build)
  give this app a place to add server-side logic later without introducing
  a second Express-style service, if that turns out to be the right shape
  for future product needs.

None of this was available to the same degree in the Vite SPA setup, which
is why this is a parallel foundation rather than an incremental migration.

## Structure

```text
artifacts/atlas-next/
├── app/            # App Router routes, layouts (Server Components by default)
├── components/      # Shared UI primitives — stub, see components/README.md
├── lib/             # Thin third-party wrappers / server-side utilities — stub
├── hooks/           # Shared client hooks — stub
├── types/           # Shared TypeScript types — stub
├── config/          # App config, incl. validated env access in config/env.ts
├── public/          # Static assets
├── next.config.ts   # basePath + dev-origin config (see below)
└── .env.example     # Documents all env vars this app reads
```

Each stub directory (`components/`, `lib/`, `hooks/`, `types/`) has its own
`README.md` describing its intended contents and conventions, matching the
"scaffolded ahead of code" pattern already used in `artifacts/atlas-web`.

## Server vs. Client Components

- **Default to Server Components** — do not add `"use client"` unless a
  component genuinely needs browser-only APIs (state, effects, event
  handlers, browser storage, context).
- When a client component is required, push the `"use client"` boundary as
  far down the tree as possible (wrap only the interactive leaf, not the
  whole page).
- Nothing in this build needs client interactivity yet, so no client
  components have been added — that's expected for a foundation-only phase.

## Environment variables

All env access goes through `config/env.ts`'s Zod-validated schema — never
read `process.env.X` directly elsewhere. Client-exposed variables must be
prefixed `NEXT_PUBLIC_` (Next.js's equivalent of Vite's `VITE_` prefix
convention); anything without that prefix stays server-only automatically.
Add new vars to `.env.example` and the schema in `config/env.ts` together.

## Routing under the shared proxy

This workspace serves every artifact behind one shared reverse proxy, keyed
by path. `next.config.ts` reads `BASE_PATH` (injected via
`.replit-artifact/artifact.toml`) and sets Next's `basePath` accordingly, so
this app can be served at a URL prefix instead of the domain root. It also
allow-lists the Replit proxy domain(s) via `allowedDevOrigins`, since the
dev server is reached through a different origin than `localhost` and
Next.js 15 blocks unrecognized dev-asset origins by default.

## Tooling

- **TypeScript** — strict mode, same `~5.9.3` line as the rest of the
  workspace.
- **Tailwind CSS v4** — via `@tailwindcss/postcss`, Next's supported setup
  (the Vite app uses `@tailwindcss/vite` instead — different plugin, same
  Tailwind version line).
- **ESLint** — this package keeps its own `eslint.config.mjs` extending
  `next/core-web-vitals` and `next/typescript`, because App Router has
  framework-specific rules (e.g. correct `<Image>`/`<Link>` usage) that the
  workspace-root config doesn't know about. Running `pnpm --filter
  @workspace/atlas-next run lint` uses this Next-aware config; the
  root-level `pnpm run lint` still runs the shared workspace config across
  every package (including this one) for the general TypeScript rules. This
  is an intentional, narrow exception to the workspace convention of
  "lint config lives once at the root" — see `pnpm-workspace` skill — because
  Next.js's rules are genuinely framework-specific, not duplicated for no
  reason.
- **Prettier** — no package-local config; this app is formatted by the
  workspace-root Prettier config/`pnpm run format`, same as every other
  package.

## Open architecture questions

Carried over / added to from the original `ARCHITECTURE_REVIEW.md`:

1. **Rendering strategy per route.** Which routes should be fully static
   (`generateStaticParams` / static rendering), which should be dynamic
   Server Components with per-request data, and which (if any) need client
   interactivity? This needs product requirements to answer.
2. **Data-access layer shape.** Will this app call the existing
   `api-server` Express service (via Route Handlers as a thin proxy, or
   directly from Server Components), or will it grow its own Route
   Handlers/Server Actions? `lib/` is scaffolded for this decision but left
   empty.
3. **Cutover plan.** Both `atlas-web` (Vite) and `atlas-next` (this package)
   will exist side by side until this foundation is verified. Decide the
   verification bar (visual parity? perf budget? SEO audit?) and the
   decommission plan for `atlas-web` before product work starts on either.
4. **Design system parity.** The Vite app already has a design system
   (typography/spacing/radius/shadow tokens, reusable components). Decide
   whether to port those tokens/components into this app's `components/`
   folder as-is, or use this rebuild as an opportunity to revisit them.
5. **i18n strategy** — unresolved from the original review; still open here.

## What this build intentionally does NOT include

Per explicit instruction: authentication, database access, API routes,
AI/chatbot functionality, hospital/patient pages, and business logic. These
are deferred until product requirements exist, same as the rest of this
repo's foundation phase.
