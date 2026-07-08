---
name: Atlas workflow env vars
description: Required env vars for atlas-next and api-server workflows to start correctly.
---

**atlas-next** requires two env vars set at process start:

- `BASE_PATH=/atlas-next/` — tells Next.js its URL prefix (see `next.config.ts`); without it, basePath is empty and all requests to `/atlas-next/*` return 404
- `PORT=3000` — the port Next.js listens on

Workflow command: `BASE_PATH=/atlas-next/ PORT=3000 pnpm --filter @workspace/atlas-next run dev`

**api-server** requires:

- `PORT=8080` — the server throws at startup if PORT is missing (no default)

Workflow command: `PORT=8080 pnpm --filter @workspace/api-server run dev`

**Why:** The artifact.toml `[services.env]` block sets these when the artifact system manages the service, but `configureWorkflow()` creates an independent shell process that doesn't inherit those env blocks automatically. The env vars must be inlined in the command.

**INTERNAL_API_BASE_URL** for server-side Next.js fetches defaults to `http://localhost:80/api` in `config/env.ts` — no extra config needed in the Replit environment.
