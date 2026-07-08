---
name: Atlas stack decision
description: Next.js is the only frontend in Atlas; Vite was intentionally removed by the user.
---

Atlas is a Next.js 15 monorepo. The user explicitly standardized on Next.js and deleted an earlier Vite scaffold (`atlas-web`).

**Rule:** Never create, recreate, or suggest a Vite frontend for Atlas. `artifacts/atlas` (Vite) must not exist.

**Why:** The user explicitly stopped a migration task that was converting Next.js → Vite and stated the repo is already standardized on Next.js. SSR/Server Components are a core architectural requirement for SEO-first pages.

**How to apply:** If any migration task or future request suggests converting Next.js to Vite or React-Vite, refuse and point to this decision. The only frontend artifact is `artifacts/atlas-next`.
