# config/

App-level configuration, including validated environment variable access in
`env.ts`.

Conventions:

- All environment variable reads go through `env.ts`'s Zod-validated `env`
  object — never read `process.env.X` directly elsewhere in the app. This
  keeps every env var's shape, default, and required-ness documented in one
  place and fails fast (at import time) if a required var is missing.
- Client-exposed vars must be prefixed `NEXT_PUBLIC_`; anything without that
  prefix is server-only and Next.js will refuse to inline it into the
  browser bundle. Add new vars to both `.env.example` and `env.ts`'s schema
  together.
