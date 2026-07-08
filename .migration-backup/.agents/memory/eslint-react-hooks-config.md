---
name: ESLint react-hooks config in this workspace
description: Why the workspace root eslint.config.js does not use eslint-plugin-react-hooks's full "recommended" preset.
---

`eslint-plugin-react-hooks` v7's `recommended` config bundles React Compiler
-oriented purity/immutability rules (`set-state-in-effect`, `purity`,
`set-state-in-render`, `immutability`, etc.) as errors, not just the classic
`rules-of-hooks` / `exhaustive-deps` checks.

**Why:** these compiler-oriented rules fired dozens of errors against
pre-existing vendored scaffold code (shadcn/ui `components/ui/**`, template
hooks like `use-mobile.tsx`/`use-toast.ts`, and bootstrap `App.tsx` files)
that ship with the react-vite artifact template and aren't hand-written app
code. Treating that vendored code as a lint target created a broken/noisy
baseline unrelated to anything the agent or user wrote.

**How to apply:** the root `eslint.config.js` only enables
`react-hooks/rules-of-hooks` (error) and `react-hooks/exhaustive-deps` (warn)
manually, rather than spreading `reactHooks.configs.recommended.rules`. It
also excludes `**/components/ui/**`, `**/hooks/use-mobile.tsx`, and
`**/hooks/use-toast.ts` from lint entirely, since those are vendored/template
files. If a future task wants the stricter compiler rules, opt in
deliberately per-package rather than at the workspace root, and expect to
either fix or exclude vendored template files first.
