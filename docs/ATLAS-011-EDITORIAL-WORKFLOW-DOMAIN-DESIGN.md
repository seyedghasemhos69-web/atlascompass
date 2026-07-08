# ATLAS-011 — Editorial Workflow Domain Design Review

**Status:** Design only. No schema, migration, API, route, or frontend code is included in or
implied by this document. This is the operating model for how Atlas is maintained every day,
written before any implementation capability begins.

**Audience:** One founder maintaining tens of thousands of Indian hospital records, working
alone, without a team.

---

## Preface: The Problem This Document Solves

Atlas currently has no editorial operating model — only raw building blocks. Every entity has
`verified`, `lastVerifiedAt`, and `status` fields, but there is no answer to the questions a
solo editor faces every morning:

- What needs attention today?
- How long ago did I last check this?
- What source confirmed this was correct?
- When does this go stale again?
- Did something change since I last looked?

This document designs the answers. It is not about adding more features. It is about making
the features that already exist into a coherent daily practice.

The entire editorial experience is organized around one design principle — the **Zero
Navigation Principle** — and one central screen: the **Hospital Review Page**. Everything
else in this document is in service of those two ideas.

---

## Part 1 — Editorial Lifecycle

### Recommended lifecycle

The simplest possible lifecycle that supports a trustworthy platform:

```
Draft
  │
  ▼  (verify against trusted source)
Verified
  │
  ▼  (deliberate publish action)
Published  ◄──────────────────────────────────────────┐
  │                                                   │
  │  (time passes → review cadence expires)           │
  ▼                                                   │
Needs Review  [computed, not stored]                  │
  │                                                   │
  ▼  (re-check against trusted source)               │
Re-verified ──────────────────────────────────────────┘
```

### Needs Review is a computed state, not a database value

"Needs Review" is derived at query time from two fields that already exist on every entity:
`lastVerifiedAt` and the entity's review cadence. It is never written to the database. There
is no `status: "needs_review"` value. The published record stays Published while the editor
catches up; what changes is how the record appears in the editorial queue.

This is the right design because:

- A record that was correct yesterday does not become incorrect because a review date passed.
  It is still accurate until the editor confirms it or finds a change. Taking it offline over
  a process concern hides information patients need.
- A database status for "needs review" requires write operations on potentially thousands of
  records as cadences expire, creating noise and unnecessary state transitions.
- The computed model is simpler: one query expression (`now() - lastVerifiedAt > cadence`)
  replaces an entire background job and state machine.

### Why not more states?

Enterprise publishing systems have Submitted, In Review, Approved, Rejected, Scheduled,
Archived. Atlas has one founder. Every additional state is a decision that slows down the
daily rhythm without adding trust. The trust comes from `verified` + `lastVerifiedAt`, not
from a state machine.

| State        | Where it lives         | What it means                                                   |
| ------------ | ---------------------- | --------------------------------------------------------------- |
| Draft        | `status` field         | Being worked on, not visible to the public                      |
| Published    | `status` field         | Visible to the public, has been verified at some point          |
| Needs Review | Computed at query time | Published but `lastVerifiedAt` is older than its review cadence |

---

## Part 2 — Verification: When and What

### The core principle

`lastVerifiedAt` is the only clock that matters. When it ages past a threshold, the entity
enters the review queue. When the editor verifies it again, the clock resets. Every entity
in Atlas already carries this field. The editorial workflow makes the clock visible and
prioritizes the queue by urgency.

### Entity-specific review cadences

Different information goes stale at different rates. The recommended cadences reflect the
real-world velocity of change for each entity type in Indian hospitals:

| Entity                | Cadence      | Why                                                                                                                  |
| --------------------- | ------------ | -------------------------------------------------------------------------------------------------------------------- |
| OPD Schedule          | **60 days**  | Timings change with festivals, doctor leave, hospital operations. The most volatile information Atlas carries.       |
| Registration Guidance | **60 days**  | Counter locations, required documents, and online portal links change frequently without public announcement.        |
| Doctor Affiliation    | **90 days**  | Doctors move hospitals, change departments, or go on extended leave. Stale affiliations cause the most patient harm. |
| Doctor (base record)  | **180 days** | Qualification and general bio are stable; the hospital-specific context (affiliation) needs more frequent checks.    |
| Guide                 | **180 days** | Process guides remain broadly accurate but should be reviewed semi-annually for regulatory or procedural changes.    |
| Facility              | **180 days** | Facilities rarely appear or disappear overnight, but major changes (new ICU, closed blood bank) happen.              |
| Hospital (base)       | **180 days** | Address, phone, and type rarely change, but mergers, rebranding, and major operational changes happen.               |
| Department            | **365 days** | Specialty offerings are the most stable information Atlas carries.                                                   |
| Medical Knowledge     | **365 days** | Clinical reference content changes on medical consensus timescales, not operational ones.                            |

These cadences are recommendations, not hard constraints. The defaults represent the
steady-state expectation for a well-maintained entry.

### The graduated urgency model

Within each entity's cadence, the review queue uses three urgency levels:

| Level    | When                                      | Visual treatment   |
| -------- | ----------------------------------------- | ------------------ |
| Overdue  | Past the cadence date                     | Red / top of queue |
| Due soon | Within 14 days of the cadence date        | Amber / elevated   |
| Current  | More than 14 days before the cadence date | Green / collapsed  |

"Overdue" is a prompt, not an alarm. The platform continues to serve the record to patients.

### Never-verified records — the highest priority

Records that are Published but have `verified: false` or `lastVerifiedAt` null are the most
dangerous records on the platform. Atlas is actively serving patients information that has
never been cross-checked against a real source. These appear first, above all overdue items,
in every queue view.

---

## Part 3 — The Zero Navigation Principle

### The principle

**One review session should never require the editor to navigate away from the Hospital
Review Page.**

Everything needed to complete a full review of a hospital — the current field values of every
entity, their verification status, the controls to edit any field, the source note, and the
button to mark each entity verified — is available on a single page. The editor opens one URL
and works from top to bottom until done. When the last "Mark Verified" is clicked, the hospital
disappears from the overdue queue. The session is complete.

This principle shapes every other UI decision in this document.

### What Zero Navigation means in practice

**Editing is inline or in a slide-over panel, not on a separate admin page.**
When the editor needs to correct a field (e.g. an OPD timing has changed), the edit control
opens within the review page — a form that slides in from the side or expands inline — rather
than navigating to `/admin/opd-schedules/[id]` and losing the review context. After saving,
the editor is back on the same review page at the same scroll position.

**Child entities are visible without a click.**
OPD schedule slots are shown inline under each schedule row — not hidden behind a "View
slots" link. Doctor affiliations are shown under each doctor. Registration guidance fields
are shown inline under the guidance entry. The editor confirms facts by reading them on the
page, not by clicking into a detail view.

**Source notes are editable from the review page.**
The source type and source note fields are part of the review page's "Mark Verified" flow,
not a separate edit action. The editor can type a source note and click "Mark Verified" in
one motion.

**The queue (Today's Work) is a launcher, not a workspace.**
Today's Work shows which hospitals need attention and opens the Hospital Review Page. No
editorial work happens on the queue screen itself — it is a prioritized list of entry points
into the central experience.

### What Zero Navigation is not

Zero Navigation does not mean the editor never uses the admin CRUD pages. Initial data entry
(adding a new doctor, creating a new OPD schedule) still happens in the admin pages, where
full form layouts are appropriate. Zero Navigation applies specifically to the re-verification
workflow for records that already exist.

---

## Part 4 — Today's Work: The Opening Screen

### Design principle

The opening screen answers one question: _what should I work on right now?_

It is not a dashboard with charts or platform statistics. It is a prioritized work list,
organized by hospital, where every item has exactly one action: open the Hospital Review Page
and start reviewing.

### Layout

```
TODAY'S WORK                                          Mon, 6 July 2026
──────────────────────────────────────────────────────────────────────

  START HERE ─ 3 hospitals overdue
  ────────────────────────────────────────────────────────────────────
  ! Apollo Hospitals, Chennai          3 items overdue    [Review →]
  ! Fortis Hospital, Bangalore         2 items overdue    [Review →]
  ! AIIMS, New Delhi                   1 item overdue     [Review →]

  COMING UP THIS WEEK ─ 2 hospitals due soon
  ────────────────────────────────────────────────────────────────────
  ⚠ Medanta, Gurugram                  2 items due Thu    [Preview →]
  ⚠ Max Hospital, Saket                1 item due Sat     [Preview →]

  NEEDS FIRST VERIFICATION ─ 1 hospital
  ────────────────────────────────────────────────────────────────────
  ● Kokilaben Hospital                 1 record published, unverified [Review →]

  ── 247 entities current ────────────────────────── [collapsed, quiet]

  PICKED UP WHERE YOU LEFT OFF
  ────────────────────────────────────────────────────────────────────
  Apollo Hospitals, Chennai — OPD Schedule            15 min ago
```

### Key design choices

**Grouped by hospital, not by entity type.**
The editor's mental model is "I need to deal with Apollo today," not "I need to review all
OPD Schedules today." Every row is a hospital. Clicking it opens the Hospital Review Page.

**The overdue count is a hospital count, not an entity count.**
"3 hospitals overdue" is more meaningful than "12 entities overdue." The editor makes one
decision — which hospital to open — not twelve decisions about individual entities.

**"Review →" is the only action on each row.**
There is no "Expand to see which entities are overdue." The details are on the Hospital
Review Page. The queue stays clean.

**Completed hospitals disappear automatically.**
When the last overdue entity for a hospital is verified, the hospital row disappears from
the overdue section. The queue shrinks visibly. This is the feedback loop that makes
editorial work feel like progress rather than an endless list.

**"Picked up where you left off" shows the last hospital reviewed.**
If the session was interrupted, the editor can resume without searching. One line, one click.

### What the opening screen does not show

- Statistics or percentages ("72% of hospitals are up to date")
- Charts of historical verification rates
- A global list of all entities
- Platform traffic or public engagement metrics
- Draft records (drafts have their own separate editing flow, not the review queue)

None of these help answer "what should I work on right now?"

### Today's Work is a computed view

Like "Needs Review," the Today's Work screen is entirely derived — from `lastVerifiedAt`,
verification cadences, and `verified` flags across all entities. No separate "work queue"
table exists. The computation runs at page load. The screen is always current.

---

## Part 5 — The Hospital Review Page: The Central Experience

The Hospital Review Page is where all editorial work happens. Every design decision about
the review flow connects back to this screen.

### What the page shows

When the editor clicks "Review →" for Apollo Hospitals, Chennai, they land on:

```
APOLLO HOSPITALS, CHENNAI — REVIEW        Chennai · Multi-speciality
──────────────────────────────────────────────────────────────────────

[Hospital Record]
  ✓ Verified 42 days ago · Source: Apollo official website
  [Edit inline]  [Re-verify]

──────────────────────────────────────────────────────────────────────

[Registration Guidance]  ! 38 days overdue
  Timing: Mon–Sat, 8:00 AM – 1:00 PM
  Counter: Main Building, Ground Floor, Counter 3
  Walk-in: Yes   Online registration: No
  Documents: Aadhaar card, previous prescription
  Source (last verified): Apollo website — Jan 15, 2025
  ─────────────────────────────────────────────
  Source this review: [official-website ▾]  [url or note ____________]
  [Edit inline]   [Mark Verified ✓]

──────────────────────────────────────────────────────────────────────

[OPD Schedules]  ! 42 days overdue
  ├─ Cardiology OPD (Dr. Priya Mehta)
  │    Mon / Wed / Fri   9:00 AM – 11:00 AM
  │    Source (last): Apollo website — Jan 15, 2025
  │    [Edit inline]  [Mark Verified ✓]
  │
  └─ Neurology OPD (Dr. Ramesh Kumar)
       Tue / Thu   10:00 AM – 12:00 PM
       Source (last): Phone verification — Jan 14, 2025
       [Edit inline]  [Mark Verified ✓]

──────────────────────────────────────────────────────────────────────

[Doctors at this hospital]
  ├─ Dr. Priya Mehta       Senior Cardiologist   ✓ 31 days ago   [Edit inline]
  ├─ Dr. Ramesh Kumar      Neurologist           ! 91 days overdue
  │    Affiliation: AIIMS New Delhi, Neurology
  │    [Edit inline]  [Mark Verified ✓]
  └─ Dr. Ananya Iyer       Oncologist            ✓ 15 days ago   [Edit inline]

──────────────────────────────────────────────────────────────────────

[Departments]   ✓ All current                              [collapsed]
[Facilities]    ✓ All current                              [collapsed]
[Guides]        ✓ All current                              [collapsed]
```

### Page design principles

**Overdue entities expand automatically; current entities collapse.**
The editor never scrolls past a wall of green to find the two items that need attention.
Current sections show one status line. Overdue sections show all field values inline.

**"Mark Verified" is one button per entity — no confirmation, no modal.**
The editor reads the source, confirms the facts, optionally fills in the source note, clicks
the button. The entity collapses to "✓ Just verified." The queue count decrements. Done.

**Editing and verifying are always separate actions.**
Saving a field change does not automatically set `verified: true` or update `lastVerifiedAt`.
These are explicit, deliberate actions. This prevents the anti-pattern of "I updated the
record, therefore it must now be correct" — verification means checked against a real source,
not merely edited.

**All edits open in the same page context, not in a separate admin page.**
Consistent with the Zero Navigation Principle: an inline form or side panel opens, the
editor updates the field, saves, and returns to the exact position on the review page.

**OPD schedule slots are visible inline.**
The editor sees the day-of-week and time window for each slot without clicking into the
schedule. Confirming a timing takes two seconds.

**The source note for each entity shows what was used at the last verification.**
The editor can see "this was confirmed from the Apollo website in January." When re-verifying,
they fill in a new source note before clicking "Mark Verified." The previous source note is
displayed as read-only context, not overwritten until the new verification is saved.

### The five-minute review target

For a well-maintained, familiar hospital where nothing has changed:

1. Editor opens the review page — already knows this hospital, has the source bookmarked
2. Opens the official source (one browser tab)
3. Compares each overdue entity's fields against the source — 3 to 5 seconds each
4. Clicks "Mark Verified" on each — the section collapses
5. Hospital disappears from Today's Work

Five minutes is achievable because the Zero Navigation Principle means no context switching,
and overdue-first ordering means no searching.

When something has changed (a new OPD timing, a doctor who has moved), the review takes
longer. That extra time is the point — updating the fact and verifying the change is exactly
what makes Atlas trustworthy.

### What "Mark Verified" records

Clicking "Mark Verified" updates:

- `verified: true`
- `lastVerifiedAt: now()`
- `sourceType` and `sourceNote` if the editor has filled them in on this pass

It does not change `status`. Status remains a separate, deliberate action.

---

## Part 6 — Source Philosophy

### The purpose of source tracking

A source note answers one question: "If I need to re-verify this in 60 days, where do I go?"
It is a note for the editor's future self. Not a public citation. Not an audit trail.

### What to store

A source note has two parts:

**Source type** — a fixed tag chosen from:

- `official-website` — the hospital's own published web page
- `official-notice` — a PDF, posted notice, or letter from the hospital
- `phone-verification` — confirmed by calling the hospital directly
- `in-person` — editor visited and confirmed on-site
- `govt-portal` — official government health department listing
- `email-confirmation` — written confirmation from hospital administration

**Source detail** — free text, one or two sentences:
The URL, the phone number called, the document name, the date contacted — whatever lets the
editor return to the same source in 60 days and re-confirm the same facts. A pointer, not a
paragraph.

Example:

```
Type: official-website
Detail: Apollo Hospitals Chennai OPD page — https://www.apollohospitals.com/...
        Confirmed timings 15 Jan 2025
```

### How much to store

One source note per verification event per entity. Not one per field. Not one per change.
One note that covers "this is how I confirmed this whole record was accurate on this date."

### Where it lives

Source notes attach to the entity record itself — a `sourceType` enum field and `sourceNote`
text field on each entity that carries `verified`/`lastVerifiedAt`. Not a separate source
table. Not per-field citations. Added when the verification review UI is built, not before.

### Source types to avoid as sole sources

- Aggregator/directory sites (Practo, Justdial — they scrape each other and introduce
  circular sourcing)
- Social media posts, even from an official hospital account (the official website supersedes)
- Outdated PDFs without a visible last-modified date (a 2019 PDF gives false confidence)

---

## Part 7 — The Today's Work Dashboard

### Founder-first principle

A dashboard for a solo founder has exactly one purpose: help decide what to work on today.
Every element that doesn't serve that decision should not exist.

Today's Work (described in Part 4 as the opening screen) is also the dashboard. There is no
separate "dashboard" page. The opening screen is the dashboard. They are the same thing.

The three panels that matter:

```
┌──────────────────┐   ┌──────────────────┐   ┌──────────────────┐
│  OVERDUE         │   │  DUE THIS WEEK   │   │  NEVER VERIFIED  │
│  3 hospitals     │   │  2 hospitals     │   │  1 hospital      │
│  [go to queue]   │   │  [go to queue]   │   │  [go to queue]   │
└──────────────────┘   └──────────────────┘   └──────────────────┘
```

Each panel is a count of hospitals, not entities. Clicking opens the filtered hospital list.

### What is intentionally absent

- Percentage gauges ("83% verified") — percentages don't tell the editor which hospital to open
- Trend charts over time — interesting data science, zero editorial utility
- "Most viewed pages" — a marketing question, not an editorial decision
- Entity counts by type — the editor needs to know which hospitals to open, not how many
  departments exist across the platform
- Any analytics that don't reduce to "open this hospital"

### The "picked up where you left off" line

One line. The last hospital reviewed, and when. One click to resume. If nothing was reviewed
recently, this line is hidden.

This is the one addition that genuinely helps a solo founder: recovering from an interrupted
session without searching. It is not a formal audit log. It is a convenience.

---

## Part 8 — AI in the Editorial Workflow

### The permanent constraint

**AI never publishes. AI never verifies. AI never moves `status` to `published`. AI never
sets `verified: true` or writes `lastVerifiedAt`. These are human actions, permanently.**

This is not a temporary limitation until AI is "trusted enough." It is the design of the
platform. An AI that can auto-verify would make Atlas equivalent to every other unverified
directory on the internet. That defeats Atlas's entire value proposition.

### What AI should do

AI is a research assistant, not a decision-maker. Every AI output is a suggestion that
requires human review before any change is saved.

**Change detection — highest value:**
The AI monitors known official sources (hospital websites, government portals) for differences
from what Atlas currently holds. It surfaces: "The Apollo Chennai website now shows OPD timing
as 8:30 AM, but Atlas has 8:00 AM. Confirm?"

This solves the hardest problem: knowing _when_ to review something, without the editor
having to proactively check every source manually. It is the most valuable AI feature
because it saves the most time.

**Document summarization:**
When the editor uploads or links to a hospital's official document (PDF, government notice,
official letter), AI extracts likely field values — OPD timings, registration counters,
documents required. The editor sees a pre-filled review form alongside the source, corrects
anything wrong, and saves. This reduces data entry time without bypassing human review.

**Internal consistency flagging:**
AI detects inconsistencies without any external source:

- "Dr. Ramesh Kumar is listed as a Neurologist affiliation at AIIMS, but has an OPD Schedule
  in the Cardiology department at AIIMS. Confirm?"
- "Registration Guidance for Apollo Chennai says 'no online registration,' but the OPD
  Schedule has `onlineRegistrationAvailable: true`. Confirm?"
- "Dr. Priya Mehta's affiliation at Fortis Bangalore has no OPD Schedule, but the
  Registration Guidance references a Cardiology clinic. Expected?"

**Staleness prediction:**
After several verification cycles, AI can observe which entities at which hospitals tend to
change more frequently than their default cadence and suggest shorter review windows for
those specific records.

### What AI should never do

- Write any field value to any entity without the editor explicitly saving it
- Move any record's `status`, `verified`, or `lastVerifiedAt` — directly or indirectly
- Generate patient-facing content
- Present its own output to patients
- Send so many suggestions that the editor starts dismissing them habitually (alert fatigue
  defeats the entire feature)

### How AI suggestions appear in the UI

Every AI suggestion shows:

- The suggested change and why ("OPD timing may have changed — Apollo website differs")
- The source and detection date
- Two actions: "Review now" (opens the Hospital Review Page, highlights the affected entity)
  and "Dismiss" (hides for 14 days — not permanently)

AI suggestions appear below the Today's Work queue, in a clearly separated section. They do
not appear mixed into the main overdue list and do not inflate the overdue count.

---

## Part 9 — Version History

### Deferred to a later phase

Full version history — previous field values, previous verification dates, previous source
notes, change logs — is explicitly deferred. It is not part of MVP.

For MVP, the history that exists is exactly what the existing fields already record:

- `lastVerifiedAt` — when the entity was last confirmed against a source
- `verified` — whether it has been confirmed at all
- `status` — whether it is published or draft

These three fields answer the question a solo founder actually needs to answer: "Is this
current?" They do not answer "what did it say last year?" That question belongs to a later
phase.

### Why this is the right call for a solo founder

A full audit log is infrastructure for teams with competing edits, compliance requirements,
or multiple contributors. A solo founder making edits against authoritative external sources
does not have competing edits. If a timing changes, the correct response is to update the
record and verify it — not to preserve the old value in a history table for later comparison.
The official source is the reference, not a previous Atlas value.

### What gets reconsidered in a later phase

When the platform reaches sufficient scale — many hospitals, potentially additional
contributors, or a compliance requirement — version history becomes worth building. The
minimum useful version to build at that point:

1. A "previous verification snapshot" — the entity's field values as they were when
   `lastVerifiedAt` was last set, stored so the editor can compare "what did this say at the
   last review" without relying on memory
2. A lightweight status event log — when `status` moved (draft → published), and any future
   transitions

This is a Later decision, not an MVP decision.

---

## Part 10 — Notifications

### The rule

Only send a notification if it would cause the editor to open Atlas and do something they
would not otherwise have done.

For a solo founder, the second failure mode of notifications — too many, triggering
habituation — is worse than the first. A notification the editor stops reading is worse
than no notification at all.

### Recommended: single daily digest

One notification per day, delivered at a consistent time (e.g. 8:30 AM), containing:

- How many hospitals are overdue (with a link to the Today's Work screen)
- Any AI-detected changes that need attention (if the AI assistant is active)
- Any new never-verified published records that appeared since yesterday

The digest is silent if there is nothing overdue and no AI flags. A notification that says
"everything is up to date" is noise.

### What to notify — ranked by actual value

| Notification                        | Value  | Reasoning                                                             |
| ----------------------------------- | ------ | --------------------------------------------------------------------- |
| Daily overdue digest                | High   | Drives editorial work — the primary reason for notifications at all   |
| AI-detected source change           | High   | Editor cannot discover this without proactively checking every source |
| New never-verified published record | High   | Patient-safety risk; should not wait until the next morning           |
| Verification due within 7 days      | Medium | Useful for planning; can live in the digest rather than a push alert  |
| Broken source link detected         | Medium | Worth knowing; record is still live so not urgent                     |
| Weekly summary                      | Low    | Interesting but not actionable; skip unless the editor requests it    |
| Individual entity status changes    | Low    | Editor made the change; notifying them about it adds nothing          |

### What not to notify

- "You haven't logged in this week" — if there is nothing overdue, not logging in is correct
- Public traffic metrics — editorial software, not an analytics product
- Every AI suggestion as its own push notification — suggestions must be batched

---

## Part 11 — Integration with Existing Entities

The editorial workflow sits entirely on top of the existing data model. No new editorial
entity, no new "workflow" table, no parallel editorial status field is needed in MVP.
The `verified`, `lastVerifiedAt`, and `status` fields on every entity are the workflow's
data layer.

### Entity-by-entity integration

**Hospital**
Special case: Hospital predates `status`/SEO fields (see `docs/ARCHITECTURE.md`). In the
editorial workflow, hospitals always appear as the organizing unit of the review page. The
hospital base record's verification cadence is 180 days. Adding `sourceType` and `sourceNote`
fields to the hospital record is a small migration, deferred to the implementation capability.

**Departments, Facilities, Guides**
All three are many-to-many with Hospital. In the Hospital Review Page they appear in collapsed
sections when current, expanded when any are overdue. The editor reviews them in the context
of their hospital association, not as standalone entities. This matches how the content is
actually maintained — "Cardiology at Apollo Chennai" is a unit of verification, not
"Cardiology" in the abstract.

**Medical Knowledge**
Hospital-independent, linked to Departments and Guides. Because it is not hospital-specific,
it does not appear in the Hospital Review Page. It has its own lightweight section in Today's
Work: a separate queue for Medical Knowledge entries, sorted by cadence expiry. Cadence: 365
days. This is the least urgent queue in the system.

**Doctor (base record) and Doctor Affiliations**
The Doctor base record (name, qualifications, bio) has a 180-day cadence. Doctor Affiliations
— the hospital-specific context — have a 90-day cadence because they reflect real-world
hospital relationships that change faster. In the Hospital Review Page, affiliations appear
under each doctor's name alongside the affiliation-level fields (designation, department
context). If the doctor base record is itself overdue, a note appears under the doctor's entry
on the review page; the base record edit opens inline per the Zero Navigation Principle.

**OPD Schedules**
These appear in the Hospital Review Page nested under the relevant doctor affiliation, with
all schedule slots shown inline. Because OPD Schedules have the shortest cadence (60 days),
they are typically the first items in the overdue queue. The editor confirms each slot's
day-of-week and time window on the review page without navigating anywhere.

**Registration Guidance**
The most volatile information Atlas carries, alongside OPD Schedules. Appears in the Hospital
Review Page immediately after the hospital base record — top of the page — because wrong
registration guidance causes the most direct patient friction. For hospitals with OPD-Schedule-
level Registration Guidance overrides, those appear nested under the relevant OPD Schedule
entry in the review page, consistent with where the override is attached in the data model.

### No new editorial concepts

The editorial workflow does not introduce its own concept of "review status," "editorial
state," or "assignment" that runs parallel to the existing fields. Any future implementation
must use `verified`, `lastVerifiedAt`, and `status` as its data layer and add no new columns
that duplicate their role.

---

## Part 12 — MVP vs. Later vs. Much Later

The guiding principle for phasing: the editorial workflow is only as useful as its weakest
part. A minimal but coherent workflow is better than a partial one with polished features for
the parts that exist.

### MVP — build this as one coherent unit

**Today's Work screen**
The opening screen. A hospital-grouped, urgency-sorted list with one action per row: "Review →"
to the Hospital Review Page. Three priority sections: overdue, due this week, never verified.
Computed entirely from existing fields. No new tables.

**Hospital Review Page**
The central experience. A single page showing all entities for one hospital, with their
verification status, field values inline, source note from the last verification, and "Mark
Verified" button on each overdue entity. Current entities collapsed. Zero navigation: edits
open inline or in a side panel; no navigating away.

**Review cadences**
System-wide default cadences by entity type (the table in Part 2). No per-hospital overrides
in MVP — standardize first.

**Source note fields**
`sourceType` enum and `sourceNote` text on entities that carry `verified`/`lastVerifiedAt`.
Added at verification UI build time, not before. One note per verification event.

**Daily digest notification**
How many hospitals are overdue, with a link to Today's Work. Silent if nothing is overdue.

### Later — after MVP is in active daily use

**"Picked up where you left off" persistence**
Track the last hospital reviewed so the editor can resume an interrupted session. A simple
server-side timestamp per hospital's last review event; no complex state machine.

**Per-hospital cadence overrides**
Allow the editor to set a shorter cadence for specific hospitals in volatile phases. Useful
once the platform has enough operational experience to know which hospitals change faster
than average.

**AI consistency flagging**
Internal cross-checks that require no external source (doctor affiliation vs. OPD Schedule
department, OPD registration booleans vs. Registration Guidance fields). The lowest-risk AI
feature because it operates entirely on Atlas's own data.

**Previous verification snapshot**
A lightweight read-only snapshot of an entity's fields at the time of the previous
`lastVerifiedAt` reset. Lets the editor compare "what did this say last review" without
relying on memory. One row per entity (previous snapshot only, not full history).

### Much Later — requires substantial new infrastructure

**AI change detection**
Automated monitoring of official hospital sources for differences from current Atlas records.
Requires a crawler, a diffing system, a suggestions UI, and careful rate-limiting against
official hospital websites.

**AI document summarization**
PDF/document upload that extracts field values into a pre-filled review form for human
confirmation. Requires LLM integration with prompt engineering that makes it impossible for
the AI to write directly to any field without the editor saving explicitly.

**Broken source link detection**
Background monitoring of URLs stored in source notes for 404s or content changes.

**Full version history**
Field-level change log, multiple editors, attribution. Build only if contributors beyond the
founder are introduced or a compliance requirement appears.

---

## Part 13 — Self-Critique

### What is genuinely good about this design

**The Zero Navigation Principle is the right organizing idea.**
The failure mode of editorial tools is accumulating navigation debt: the editor clicks
through four pages to verify one OPD schedule, loses context, forgets which hospital they
were on, and gives up. Zero navigation eliminates this failure mode by design. Everything for
one hospital in one scroll is a constraint, not a feature — it forces the UI to surface
information that would otherwise be buried in sub-pages.

**"Needs Review" as a computed state, not a database status, is correct.**
Any design that requires writing a status back to the database when a cadence expires invites
race conditions, background job failures, and inconsistent states. The derived approach is
simpler, always correct, and requires no new infrastructure.

**Hospital-grouped queues match how the editor actually thinks.**
The review queue is organized around hospitals because the editor's mental model is "I need
to deal with Apollo today" — not "I need to review OPD Schedules across the entire platform."
This reduces cognitive load and makes each review session feel finite.

**Pushing version history to Later is correct for this phase.**
History tables, snapshots, and audit logs are seductive infrastructure that adds significant
complexity before it has a clear use. The existing `lastVerifiedAt` field already answers the
question a solo founder needs most: "was this recently checked?" Full history can be added
when a real use case demands it.

### Where this design could become frustrating

**The five-minute target is optimistic for hospitals with many overdue entities simultaneously.**
A hospital with 8 doctors, 14 OPD schedules, and 9 registration guidance entries all expired
at once could require 20–30 minutes. The graduated cadences spread work out across time, and
the daily digest prevents severe overdue accumulation — but a backlogged period (founder
travel, illness) could create sessions that feel overwhelming. There is no design solution to
genuine overload; the answer is narrowing scope or accepting a catch-up period.

**Zero navigation requires the admin UI to support inline editing, which is more complex to build than navigating to separate edit pages.**
The current admin pages are simple, deliberately minimal CRUD forms. Making them embeddable
within the Hospital Review Page — as inline forms or slide-over panels — is a real UI
engineering investment. If this is too costly for MVP, the fallback is to accept navigation
to the existing admin pages for edits, with a "← Back to review" link, at the cost of context
loss. This is a weaker version of the principle but not a fatal one.

**Source note discipline depends on the editor, not the system.**
In MVP, "Mark Verified" works without a source note. An editor under time pressure will skip
it. Over time, verified records without source notes become harder to re-verify because there
is no pointer back to the source. The mitigation: make `sourceType` a required dropdown
(which takes one click, not a text entry) before "Mark Verified" activates, while keeping
the text detail optional. One required field creates the habit without creating friction.

**The daily digest becomes background noise if the backlog is persistently high.**
A sustained overdue backlog turns the daily digest into a daily reminder that the founder is
behind. The digest cannot solve a workload problem. Acknowledging this honestly: the
editorial workflow is designed for sustainable steady-state operation, not for sprints to
catch up on a database that has grown faster than the review capacity. The design does not
pretend otherwise.

### The simplest version that still scales to tens of thousands of hospitals

If the implementation must start with a single feature:

**The Today's Work screen** — the hospital-grouped priority list, computed from existing
fields, that opens directly into the existing admin pages.

This one screen, requiring no new database tables and no new data model, transforms the
editorial experience from "I open the admin and don't know what to do first" to "I open
Atlas and the work is already organized." Every other feature in this document — the Hospital
Review Page, source notes, AI, notifications — accelerates the queue or makes individual
reviews faster. But the queue itself is the foundation. Without it, everything else is
optimizing a workflow that has no beginning.

---

## Summary of Key Decisions

| Decision                                     | Recommendation                                                                           |
| -------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Central design principle                     | Zero Navigation — one review session, one page, zero navigating away                     |
| Central screen                               | Hospital Review Page — all entities for one hospital, one vertical scroll                |
| Entry point                                  | Today's Work — hospital-grouped priority queue, one "Review →" action per row            |
| "Needs Review" implementation                | Computed at query time from `lastVerifiedAt` + cadence — not a database status           |
| Review cadences                              | 60d OPD/Registration · 90d Affiliations · 180d Doctors/Hospitals/Guides · 365d Depts/MK  |
| Urgency model                                | Overdue · Due soon (14d window) · Current (collapsed)                                    |
| Never-verified records                       | Highest priority above all overdue items — patient safety risk                           |
| Source tracking                              | `sourceType` tag + `sourceNote` free text per entity, one per verification event         |
| Version history                              | Deferred to Later — existing `lastVerifiedAt`/`verified`/`status` are sufficient for MVP |
| AI constraint (permanent)                    | AI never publishes, verifies, or changes status — suggestions only, always               |
| AI highest-value feature                     | External change detection against official sources                                       |
| Notification model                           | Single daily digest — silent when nothing is overdue                                     |
| Editing in the review page                   | Inline or slide-over panel — no navigating to separate admin pages                       |
| New editorial database tables in MVP         | None — workflow built on existing fields only                                            |
| Most important single feature to build first | Today's Work screen — the queue that makes all other features findable                   |
