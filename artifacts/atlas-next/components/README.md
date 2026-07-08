# components/

Shared, reusable UI primitives (buttons, cards, inputs, layout wrappers,
etc.) live here. Nothing has been added yet — this is a foundation-only
build.

Conventions:

- Default to Server Components. Only add `"use client"` at the top of a
  component file when it genuinely needs browser APIs: state, effects,
  event handlers, or context.
- Keep client boundaries as low (deep) in the tree as possible — wrap the
  smallest interactive piece in a client component rather than marking a
  whole page/layout as client.
- Co-locate a component's styles and small subcomponents in the same file
  or a folder named after the component; avoid a flat dumping-ground file.

TODO(architecture): once real UI requirements exist, decide whether to
hand-build primitives here or adopt a component kit (e.g. shadcn/ui, which
the existing Vite app already uses) for visual consistency across the two
frontends during the transition period.
