---
name: Drizzle-kit push TTY issue
description: drizzle-kit push (and push-force) blocks in non-TTY environments when a unique constraint needs to be added to a non-empty table; raw SQL workaround.
---

## Rule
Never use `pnpm --filter @workspace/db run push` or `run push-force` to apply schema changes from a non-interactive shell (bash tool, CI). Both commands fail with "Interactive prompts require a TTY terminal" when drizzle-kit detects it needs to add a unique constraint to a populated table.

**Why:** drizzle-kit 0.31.x still falls through to the interactive prompt renderer even when `--force` is passed, if the constraint change touches a table with existing rows.

**How to apply:** Use raw SQL via Node.js instead:
```js
const { Client } = require('/home/runner/workspace/node_modules/.pnpm/pg@8.22.0/node_modules/pg');
const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
await client.query('ALTER TABLE foo ADD COLUMN IF NOT EXISTS bar BOOLEAN NOT NULL DEFAULT FALSE');
await client.end();
```
Find the pg version with: `ls /home/runner/workspace/node_modules/.pnpm/ | grep "^pg@"`
For simple column additions (no unique constraint), `push-force` may still work — the TTY block only triggers on constraint-level changes.
