# lib/

Thin wrappers around third-party libraries and framework-agnostic utilities
that multiple routes/components need. Nothing has been added yet — this is
a foundation-only build.

Conventions:

- Keep wrappers thin: adapt a third-party API to this app's conventions,
  don't reimplement it.
- Server-only utilities (e.g. a future database client, server-side data
  fetchers) belong here, not in `hooks/` (which is client-only by
  definition) or `components/`.
- Pure, side-effect-free helpers with no external dependency belong in
  `utils/`-style files if that distinction becomes useful later — not
  scaffolded yet since there's nothing to put there.

TODO(architecture): this is where a future data-access layer (e.g. an API
client for the shared `api-server`, or a Drizzle client once a database
exists) will live. See the root README's "Open architecture questions" for
the decision this is waiting on.
