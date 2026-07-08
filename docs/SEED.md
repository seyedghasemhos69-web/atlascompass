# Development Seed Data

This document explains how to populate, inspect, and reset the Atlas development database.

---

## Running the Seed

From the workspace root:

```bash
pnpm run seed
```

Or directly from the scripts package:

```bash
pnpm --filter @workspace/scripts run seed
```

The seed is **idempotent** — it is safe to run multiple times. Rows that already exist (matched by their unique slug or composite key) are skipped; nothing is duplicated.

---

## What the Seed Inserts

| Entity                      | Count | Notes                                                                                                                                                               |
| --------------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hospitals                   | 9     | Apollo Chennai, Fortis Bannerghatta, AIIMS Delhi, Manipal Bangalore, Medanta Gurugram, Max Saket, Narayana Health Bangalore, Kokilaben Mumbai, Tata Memorial Mumbai |
| Departments                 | 8     | Cardiology, Oncology, Neurology, Orthopaedics, General Medicine, Obstetrics & Gynaecology, Emergency Medicine, Gastroenterology                                     |
| Facilities                  | 7     | Emergency & Trauma Centre, ICU, Blood Bank, Pharmacy, Radiology & Imaging, Neonatal ICU, Dialysis Unit                                                              |
| Guides                      | 5     | OPD registration, hospital bills, what to bring, govt vs private, specialist prep                                                                                   |
| Medical Knowledge           | 5     | CBC, MRI Brain, ECG, Blood Pressure Measurement, Colonoscopy                                                                                                        |
| Doctors                     | 18    | Realistic Indian specialists across multiple specialities                                                                                                           |
| Doctor Affiliations         | ~33   | Doctors linked to hospitals + departments; some doctors practice at 2–3 hospitals                                                                                   |
| Hospital↔Department links   | ~51   | Each hospital linked to its relevant departments                                                                                                                    |
| Hospital↔Facility links     | ~50   | Each hospital linked to appropriate facilities                                                                                                                      |
| Hospital↔Guide links        | 45    | All 5 guides attached to all 9 hospitals                                                                                                                            |
| MedicalKnowledge↔Department | 12    | Each knowledge entry linked to relevant departments                                                                                                                 |
| MedicalKnowledge↔Guide      | 8     | Each knowledge entry linked to relevant guides                                                                                                                      |
| OPD Schedules               | 14    | Mix of department-level and doctor-specific schedules                                                                                                               |
| OPD Schedule Slots          | ~65   | Day-of-week + time windows per schedule                                                                                                                             |
| Registration Guidance       | 9     | One per hospital with realistic Indian registration workflows                                                                                                       |

All content rows are seeded with `status: "published"` and `verified: true` so they appear in all public API endpoints.

---

## Clearing and Reseeding

### Option A — Truncate seed tables and reseed

This resets only the data inserted by the seed, leaving schema intact. Run in the Replit Shell:

```bash
psql "$DATABASE_URL" <<'SQL'
TRUNCATE TABLE
  registration_guidance,
  opd_schedule_slots,
  opd_schedules,
  doctor_affiliations,
  medical_knowledge_guides,
  medical_knowledge_departments,
  hospital_guides,
  hospital_facilities,
  hospital_departments,
  doctors,
  medical_knowledge,
  guides,
  facilities,
  departments,
  hospitals
CASCADE;
SQL
```

Then reseed:

```bash
pnpm run seed
```

### Option B — Truncate a single entity

To remove only hospitals and all dependent data (cascade):

```bash
psql "$DATABASE_URL" -c "TRUNCATE TABLE hospitals CASCADE;"
pnpm run seed
```

### Option C — Drop and recreate all tables (full reset)

Use the Drizzle push command to reset the schema entirely (destructive):

```bash
pnpm --filter @workspace/db run push-force
pnpm run seed
```

---

## Checking Seeded Data

Quick summary of row counts:

```bash
psql "$DATABASE_URL" -c "
SELECT
  'hospitals'             AS tbl, COUNT(*) FROM hospitals
UNION ALL SELECT 'departments',          COUNT(*) FROM departments
UNION ALL SELECT 'facilities',           COUNT(*) FROM facilities
UNION ALL SELECT 'guides',               COUNT(*) FROM guides
UNION ALL SELECT 'medical_knowledge',    COUNT(*) FROM medical_knowledge
UNION ALL SELECT 'doctors',              COUNT(*) FROM doctors
UNION ALL SELECT 'doctor_affiliations',  COUNT(*) FROM doctor_affiliations
UNION ALL SELECT 'opd_schedules',        COUNT(*) FROM opd_schedules
UNION ALL SELECT 'opd_schedule_slots',   COUNT(*) FROM opd_schedule_slots
UNION ALL SELECT 'registration_guidance',COUNT(*) FROM registration_guidance
ORDER BY tbl;"
```

---

## Adding More Seed Data

Edit `scripts/src/seed.ts`. Each section is clearly labelled (hospitals, departments, …). Add your entry to the relevant data array — the upsert helpers handle idempotency automatically via `onConflictDoNothing()` keyed on the unique slug.

After editing, run `pnpm run seed` again. Existing rows are untouched; only new entries are inserted.
