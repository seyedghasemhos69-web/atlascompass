# types/

Shared TypeScript types used across multiple routes/components. Nothing has
been added yet — this is a foundation-only build.

Conventions:

- Types that mirror API contracts should be derived from the shared OpenAPI
  spec (`lib/api-spec/openapi.yaml`) and its generated Zod schemas once a
  backend contract exists here, not hand-written independently.
- Purely UI-level types (component prop shapes) stay co-located with their
  component instead of living here.

TODO(architecture): populate once the API contract for this frontend is
defined. See the root README's "Open architecture questions" for the
decision this is waiting on.
