---
name: Editorial Workflow KPI
description: Five-minute review target and its concrete implementation constraints for the Atlas editorial workflow.
---

# Editorial Workflow KPI

**Target:** A familiar hospital with no significant changes must be reviewable in under five minutes.

**Rule:** When two implementation approaches are otherwise equal, the one with fewer clicks, less navigation, and lower cognitive load is correct. An architectural justification is required to choose the slower path.

## Concrete constraints

**Hospital Review Page**

- Overdue and never-verified entities: expanded by default
- Current/verified entities: collapsed by default
- If all entities are current: show a single "All current" confirmation state — not a list of collapsed rows
- "Mark Verified" button: visible on the entity row without scrolling, not behind hover/menu

**Mark Verified action**

- One click in MVP (source type dropdown deferred until source notes phase)
- Optimistic UI: entity collapses immediately after click, before server confirms
- No confirmation dialog
- Server error: row reverts inline with error message

**Today's Work Screen**

- Load + scannable within ~2 seconds
- Ordering: never-verified → most-overdue → due-soon; most-recently-visited hospital last
- The editor must know which hospital to open first without reading

**Editing (MVP — admin-page links)**

- Edit link visible on entity row without hover/submenu
- `?returnTo=<review-page-url>` on every edit link so the editor returns in one click after saving

**Why:**
The five-minute target applies to a _familiar_ hospital with _no significant changes_. A hospital requiring real edits will take longer — that is correct. The KPI justifies removing friction from the verification steps, not skipping them.

**How to apply:**
Before any UI implementation decision in the editorial workflow, ask: "Does this add a click, a scroll, a wait, or a judgment call?" If yes, find the simpler option first.
