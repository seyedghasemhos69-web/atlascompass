---
name: Atlas zod/v4 dependency gap
description: api-server must declare zod as a direct dependency for zod/v4 subpath imports to typecheck.
---

The api-server validators (`src/validators/*.ts`) import `from "zod/v4"` (the Zod v4 compatibility subpath available in Zod 3.24+). However the original `package.json` did not list `zod` as a direct dependency.

**Fix applied:** Added `"zod": "catalog:"` to api-server's `dependencies` in `package.json`.

**Why:** pnpm uses strict package isolation — a package can only resolve modules it explicitly declares. Without zod as a direct dependency, TypeScript's `moduleResolution: bundler` cannot find `zod/v4` and reports `Cannot find module 'zod/v4'`. The runtime (esbuild) resolves it via hoisting but TypeScript cannot.

**How to apply:** Any future capability that adds new validator files importing from `zod/v4` in api-server will continue to work because zod is now declared. If adding a new workspace package that uses zod/v4, add `"zod": "catalog:"` to that package's dependencies too.
