# Atlas Migration Checklist

**Purpose:** Step-by-step guide for a new engineer to bring Atlas fully online in a new Replit account.  
**Assumes:** GitHub repository already exists. New Replit workspace already created.  
**Database backup file:** `docs/atlas_backup_YYYYMMDD_HHMMSS.sql` (committed to repo root, see Phase 4 note)

---

## Step 1 — Clone or Import into New Replit

In the new Replit workspace, open the Shell tab and run:

```bash
# If Replit imported from GitHub automatically, skip this.
# If starting from a blank Replit shell:
git clone https://github.com/YOUR_ORG/YOUR_REPO.git .
```

Verify the workspace root looks correct:

```bash
ls
# Expected: artifacts/  docs/  lib/  scripts/  package.json  pnpm-workspace.yaml  .replit  pnpm-lock.yaml
```

---

## Step 2 — Install Dependencies

```bash
pnpm install
```

This installs all workspace dependencies for:
- Root devtools (ESLint, Prettier, TypeScript)
- `lib/db`, `lib/api-spec`, `lib/api-zod`, `lib/api-client-react`, `lib/cadence`
- `artifacts/api-server`
- `artifacts/atlas-next`
- `scripts/`

> **Note:** `lib/db/dist/` is gitignored and will not exist yet. It is auto-generated the first time the API server builds — no manual step required.

---

## Step 3 — Create a New PostgreSQL Database

In the new Replit workspace, add a PostgreSQL database:

1. Open the **Tools** panel (left sidebar) → **Database**
2. Click **Create a database** (Replit will provision PostgreSQL 16)
3. Replit will automatically set `DATABASE_URL` as a secret

Verify it was set:

```bash
echo $DATABASE_URL
# Should output: postgresql://...
```

---

## Step 4 — Restore the SQL Backup

Locate the backup file in the repository:

```bash
ls docs/atlas_backup_*.sql
```

Restore it into the new database:

```bash
psql $DATABASE_URL < docs/atlas_backup_YYYYMMDD_HHMMSS.sql
```

> Replace `YYYYMMDD_HHMMSS` with the actual filename.

Verify the restore succeeded:

```bash
psql $DATABASE_URL -c "\dt"
# Expected: 16 tables listed
```

Verify table counts match:

```bash
psql $DATABASE_URL -c "
SELECT table_name, (SELECT count(*) FROM information_schema.columns WHERE table_name=t.table_name) as cols
FROM information_schema.tables t
WHERE table_schema='public'
ORDER BY table_name;
"
```

Expected tables: `departments`, `doctor_affiliations`, `doctors`, `facilities`, `guides`, `hospital_departments`, `hospital_facilities`, `hospital_guides`, `hospital_sources`, `hospitals`, `medical_knowledge`, `medical_knowledge_departments`, `medical_knowledge_guides`, `opd_schedule_slots`, `opd_schedules`, `registration_guidance`

---

## Step 5 — Configure Environment Variables

Only **one secret** must be manually confirmed. All others are automatic.

| Variable | Source | Action Required |
|---|---|---|
| `DATABASE_URL` | Replit PostgreSQL | Auto-set in Step 3. Verify it exists. |
| `PORT` | Workflow command | Encoded in `.replit` — no action needed |
| `BASE_PATH` | Workflow command | Encoded in `.replit` as `/atlas-next/` — no action needed |
| `NODE_ENV` | Set by dev script | Auto — no action needed |
| `REPLIT_DEV_DOMAIN` | Replit platform | Auto-set by Replit — no action needed |
| `REPL_ID` | Replit platform | Auto-set by Replit — no action needed |

**Nothing else needs to be set manually.**

---

## Step 6 — Run Required Code Generation

No code generation is required after a fresh clone. All generated files are committed to the repository:

- `artifacts/atlas-next/lib/` — OpenAPI client hooks (tracked in git)
- `lib/api-spec/openapi.yaml` — OpenAPI specification (tracked in git)

If you ever need to regenerate the OpenAPI client (only after changing the API spec):

```bash
# Only run if openapi.yaml was changed — not required for migration
pnpm --filter @workspace/api-spec run codegen
```

---

## Step 7 — Start Every Service

The `.replit` file defines all workflows. Start them from the Replit UI (Run button) or individually:

**Start API Server (port 8080):**

```bash
PORT=8080 pnpm --filter @workspace/api-server run dev
```

**Start Atlas Next.js (port 3000):**

```bash
BASE_PATH=/atlas-next/ PORT=3000 pnpm --filter @workspace/atlas-next run dev
```

Or use the **Run** button in Replit which starts both in parallel (defined in `.replit` as the "Project" workflow).

Wait for both services to confirm ready:
- API Server: logs `"Server running on port 8080"` or similar
- Next.js: logs `"Ready in Xms"` and `"Local: http://..."` output

---

## Step 8 — Verify Atlas

Run through the verification checklist in Phase 6 of this document.

**Quick smoke test (CLI):**

```bash
# Verify API responds
curl http://localhost:8080/api/hospitals | head -c 200

# Verify database has data
psql $DATABASE_URL -c "SELECT count(*) FROM hospitals;"
psql $DATABASE_URL -c "SELECT count(*) FROM departments;"
psql $DATABASE_URL -c "SELECT count(*) FROM doctors;"
```

**Quick browser test:**

1. Open the preview at `/atlas-next/`
2. Navigate to `/atlas-next/admin/editorial` (Today's Work)
3. Open any hospital review page
4. Confirm departments, doctors, and facilities load
5. Confirm source management UI is present

---

## Post-Migration Verification Checklist

```
□ Homepage / admin shell loads (dark sidebar visible)
□ API Server starts without errors on port 8080
□ Next.js starts without errors on port 3000
□ DATABASE_URL is set and database is reachable
□ Editorial Queue (Today's Work) shows hospital cards
□ Hospital Review Page loads for at least one hospital
□ Source Management panel is functional (add/select source)
□ Guides admin page loads and lists guides
□ Doctors admin page loads and lists doctors
□ Departments admin page loads and lists departments
□ Facilities admin page loads and lists facilities
□ OPD Schedules admin page loads
□ Registration Guidance admin page loads
□ No missing tables (all 16 tables present in DB)
□ No missing environment variables (DATABASE_URL confirmed)
□ No missing API routes (GET /api/hospitals returns data)
□ No build errors in API server compilation (check console)
□ No TypeScript errors (run: pnpm typecheck)
```

---

## If Something Goes Wrong

**API server fails to start:**
```bash
# Check DATABASE_URL is set
echo $DATABASE_URL

# Run build step manually to see esbuild errors
pnpm --filter @workspace/api-server run build
```

**Database tables missing:**
```bash
# Re-run the restore
psql $DATABASE_URL < docs/atlas_backup_YYYYMMDD_HHMMSS.sql

# If tables already exist and you want to start fresh:
psql $DATABASE_URL -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"
psql $DATABASE_URL < docs/atlas_backup_YYYYMMDD_HHMMSS.sql
```

**TypeScript errors on lib/db types:**
```bash
# Rebuild TypeScript project references
pnpm run typecheck:libs
```

**Next.js cannot reach API:**
- Confirm API server is running on port 8080
- Confirm `REPLIT_DEV_DOMAIN` is set (Replit sets this automatically)
- Check `artifacts/atlas-next/lib/base-path.ts` for API base URL logic

---

*Generated: 2026-07-08 | Atlas build: main (30 commits ahead of origin at migration time)*
