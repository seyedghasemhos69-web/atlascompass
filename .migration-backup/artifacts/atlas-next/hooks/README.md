# hooks/

Shared React hooks. Nothing has been added yet — this is a foundation-only
build.

Conventions:

- Any file here that uses `useState`, `useEffect`, or other client-only
  APIs must be imported only from Client Components, and the hook file
  itself (or its nearest client boundary) needs a `"use client"` directive.
- Keep hooks framework-agnostic where possible (accept data in, return
  derived state out) so they're easy to test without mounting a full page.

TODO(architecture): add hooks here once interactive client-side behavior
(forms, filters, toggles) is actually needed by a real feature.
