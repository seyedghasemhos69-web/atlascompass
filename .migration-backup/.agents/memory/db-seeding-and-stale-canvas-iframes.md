---
name: Empty DB and stale canvas iframes look like bugs but aren't
description: Two recurring false-alarm patterns in this project — empty database tables reported as "feature missing/broken", and stale canvas iframe previews reported as "crash" after a fix was already deployed.
---

When the user reports a feature "not showing" or a page "crashed" in this project, check these two non-code causes before assuming a regression:

1. **Empty database.** Hospital/Guide (and future entity) list/detail pages correctly render empty or placeholder states when their tables have zero rows. If test data was cleaned up (e.g. via DELETE calls during verification) and never restored, real pages will look broken even though the code is correct. Check with a quick `curl localhost:80/api/<entity>` before debugging component code.

**Why:** Happened twice in one session — once diagnosed as a false "crash" (stale iframe), once as "hospital/OPD improvement not showing" which was actually just an empty `hospitals`/`guides` table after prior test-data cleanup.

**How to apply:** When investigating a "missing feature" or "blank page" report, check API responses for empty arrays first — it's a one-line curl versus a deep code investigation.

2. **Stale canvas iframe previews.** The canvas board's iframe shapes (e.g. `artifact:v3:artifacts/atlas-next`) do not auto-refresh when a workflow is restarted behind the scenes. After fixing a bug and restarting the affected workflow, the user's canvas iframe can still show the old crashed render until they manually refresh/reopen that shape — even though `screenshot(type="app_preview")` and curl against the live server both show the fix is deployed.

**How to apply:** If the user reports a crash/bug that cannot be reproduced via `screenshot(type="app_preview")` or curl against the running workflow, suspect a stale iframe and ask the user to refresh the relevant canvas iframe shape before digging further into the code.
