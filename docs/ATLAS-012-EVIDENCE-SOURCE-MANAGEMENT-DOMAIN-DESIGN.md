# ATLAS-012 — Evidence & Source Management Domain Design

**Status:** Design only. No schema, migration, API endpoint, route, or frontend code is
included in or implied by this document. This is the operating model for how Atlas remembers
why it trusts its information, written before any implementation capability begins.

**Audience:** One founder maintaining tens of thousands of Indian hospital records, working
alone, without a team.

---

## Preface

ATLAS-011 gave Atlas a coherent daily editorial practice: a prioritized work queue, a
hospital-grouped review page, and a clock (verified + lastVerifiedAt) that drives urgency.

ATLAS-012 asks the next question: after the editor clicks "Mark Verified," what does Atlas
remember about why that record was trusted?

Today, very little. The editor verified it. The clock reset. The URL they used is gone.

Six months later, when the same record comes due again, the editor opens the Hospital Review
Page and faces the same research problem they faced last time. No pointer to where they
checked. No memory that they called this hospital twice and the website was wrong. No record
that this hospital's official page moved domains.

This document designs the memory layer that sits beneath the verification clock — not to
replace the human judgment that makes Atlas trustworthy, but to make each review session
faster than the last.

---

## Part 1 — The Problem: Why Editorial Workflow Alone Is Insufficient

### What ATLAS-011 gives the editor

ATLAS-011 answers three questions:

- **What needs attention?** — the Today's Work queue, ordered by urgency
- **How old is this information?** — the `lastVerifiedAt` clock per entity
- **What action do I take?** — Mark Verified on the Hospital Review Page

These three answers are enough to run a disciplined editorial practice. The editor opens
Atlas, knows exactly what to review, reviews it, and closes the laptop. For a fresh platform
with a small dataset and a founder who remembers every hospital they've personally visited,
this is sufficient.

### Where it breaks down

**Re-verification is cold every time.** When a record comes due again, the editor has no
record of how they verified it last time. They must rediscover the source — find the
hospital's official website, remember whether the URL changed, recall whether the website
was authoritative or whether they had to call the hospital directly. For 9 hospitals this
is manageable. For 900, it is not. The re-verification task takes twice as long because
the research problem is repeated from scratch.

**Verification quality is invisible.** Not all verifications are equally trustworthy. A
record confirmed by calling the hospital directly is more reliable than one sourced from a
third-party listing. A record checked against a government portal carries different weight
than one noted from a social media announcement. Atlas currently treats all verified records
identically. Over time, the editor cannot distinguish records they are confident in from
records they marked verified because the best available source was weak.

**There is no institutional memory for sources.** The hospital's official website moves.
The government portal restructures its listing. The phone number for the OPD desk changes.
When these things happen, the editor discovers it while trying to re-verify — and has no way
to record "old URL no longer works, new URL is X" for next time. The same discovery will
happen again in 60 days.

**AI has nothing to monitor.** The most valuable future AI feature (external change
detection against official sources) requires knowing which URLs to watch for which
hospitals. Without a Source record, AI would have to infer this from free-text notes on
individual entities — fragile, inconsistent, and impractical at scale. A structured Source
library is the prerequisite for every meaningful AI editorial feature.

### The precise gap

ATLAS-011 answers: "Was this verified, and when?"

ATLAS-012 answers: "Why was it trusted, and where do I go to trust it again?"

These are different questions. The first is about the clock. The second is about memory.
Evidence & Source Management is the memory layer.

---

## Part 2 — Four Terms That Must Not Overlap

Precise language prevents the design from conflating separate concerns. These four terms are
defined once here and used consistently throughout this document.

### Source

A Source is **a specific place that can be checked** — a reference point that exists
independently of any particular piece of information.

A Source belongs to a hospital (in the MVP; see Part 3). It is not created when a
verification happens; it is created when the editor first encounters a useful reference
point for a hospital and wants to remember it for next time.

Examples:
- "Apollo Hospitals Chennai — official website — https://www.apollohospitals.com/chennai/"
- "Apollo Hospitals Chennai — OPD desk phone — +91 44 2829 3333"
- "Apollo Hospitals Chennai — government NHP listing — https://nhp.gov.in/..."

A Source is not a fact. A Source is not a claim about what it contains. A Source is a
pointer. It answers: "If I need to verify something about this hospital, this is one of the
places to look."

**A Source is not consumed by being used.** The Apollo website remains a Source for Apollo
whether it was used to verify registration guidance in January or OPD schedules in March.
Sources are shared across every verification event for a hospital.

### Evidence

Evidence is **the claim that a specific Source was checked on a specific date and confirmed
a specific entity's information to be accurate.**

Evidence links a Source (a place) to a Verification event (an editorial act on a specific
entity). It is created when the editor clicks "Mark Verified" and records which Source they
used for that confirmation.

Evidence answers: "Why does Atlas trust this specific record?"

Example:
- "The Cardiology OPD Schedule for Dr. Priya Mehta at Apollo Chennai was confirmed accurate
  on 15 January 2025 by checking the Apollo Hospitals Chennai official website (Source #3).
  The editor noted: timings confirmed, no changes since last check."

Evidence is **not a log.** In MVP, each entity holds one current Evidence citation — which
Source was used at the most recent Verification, and any note the editor left. When the
editor verifies again, the current Evidence is replaced, not appended to. History of past
Evidence records is a Later capability, built when a concrete use case (AI reliability
inference, staleness pattern detection) demands it.

Evidence does not contain the fact it confirms. The entity record holds the fact. Evidence
holds the citation for why it was trusted.

### Verification

Verification is **the editorial act** — the human decision to examine a piece of information
against a source and record that it is accurate as of a specific date.

Verification is expressed in the data as `verified: true` and `lastVerifiedAt: [timestamp]`
on an entity. It may produce an Evidence record (if the editor recorded which Source they
used), but the Verification itself is the act of judgment, not the citation.

Critically: **Verification is always a human action.** AI cannot verify. A web crawler
cannot verify. Automated monitoring cannot verify. A human reads the source, compares it
to what Atlas holds, decides the information is accurate, and clicks "Mark Verified." That
is Verification.

Verification can happen without Evidence in MVP — the editor can click "Mark Verified"
without recording a source. But Verification is always required before Evidence has meaning:
there is no point in citing a source without the editorial act that used it.

### Review

A Review is **a session** in which one or more Verifications are performed for a hospital.

"I reviewed Apollo Hospitals Chennai on Monday morning" describes a Review. During that
Review, the editor may have performed six Verifications — the hospital base record, two
registration guidance entries, three OPD schedules. Each Verification is its own act with
its own timestamp and potentially its own Evidence. The Review is the container for
the session.

Reviews are not formally stored as database objects in MVP (consistent with ATLAS-011 Part
9: version history and session tracking are deferred). The Hospital Review Page is the
interface for conducting a Review. The concept is named here for precision — to avoid
conflating "I reviewed the hospital" (a session) with "I verified a record" (an act within
that session).

### The hierarchy in one sentence

A **Review** session consists of multiple **Verifications**; each Verification may cite
**Evidence**; each Evidence record links back to a **Source**.

---

## Part 3 — Where Evidence Attaches

### The question

Should evidence attach to:
- Individual entities (hospital, doctor, OPD schedule, etc.)
- The hospital as an organizing unit
- Some other node in the data model

### The constraint

ATLAS-011 already established that `sourceType` and `sourceNote` fields are added to each
entity that carries `verified`/`lastVerifiedAt`. Those fields are the MVP implementation of
source tracking. ATLAS-012 must either build on that pattern or explicitly supersede it.

### The problem with per-entity source notes

The ATLAS-011 source tracking (a `sourceType` enum and `sourceNote` free text field on each
entity) answers the question "how was this entity verified?" adequately for a small dataset.

At scale, it fails for one reason: **the same source is stored N times with no shared
identity.**

Apollo Chennai has 14 OPD schedules, 8 doctors, 3 registration guidance entries, and
dozens of other entities. All of them are verified against the same Apollo official website.
Under the ATLAS-011 model, the URL is typed 25 times. When the URL changes (as hospital
websites do), the editor must update 25 records individually. When AI wants to monitor that
URL, it sees 25 separate strings pointing to the same place.

A shared Source record solves this without adding meaningful complexity.

### The recommendation: Sources attach to hospitals

A Source record belongs to one hospital. It represents one reference point the editor uses
when verifying entities for that hospital.

When the editor verifies an entity, they select a Source from the hospital's Source library
(or create a new one inline with a 20-second form). The entity stores a reference to that
Source ID rather than a raw URL string.

This means:
- The Apollo website URL is stored once, on one Source record for Apollo Chennai.
- All 25 entities that were verified from it reference the same Source.
- Updating the URL updates it everywhere.
- AI monitors one URL per Source, not 25 independent strings.

### Why not a global Source library?

A global Source library ("the NHS website," "the NMC government portal") seems appealing —
avoid duplicating reference points that are shared across hospitals.

It is the wrong scope for MVP:

- Hospital-level sources are the common case. A hospital's official website is specific to
  that hospital. The OPD desk phone number is specific to that hospital. The NHP government
  listing for that hospital is specific to that hospital.
- Global sources (e.g. a government portal that lists all hospitals) are rare, and the
  per-hospital listing page within that portal is itself a hospital-specific URL.
- A global Source library adds a new entity with cross-hospital relationships that
  complicates the query model, the review page, and the admin UI — for little practical gain
  at current scale.
- If global sources become genuinely useful (e.g. an AI crawler needs to track the NMC
  doctor registry as a cross-cutting source), that is a "Later" addition with a specific
  requirement driving it.

**MVP recommendation: Sources are scoped to a hospital.** Every hospital has its own small
Source library (typically 2–5 sources). The Source concept does not exist at any other
granularity until a real requirement demands it.

### Why not attach evidence to the hospital level only?

The opposite instinct — "evidence is hospital-level, not entity-level" — would mean: "I
verified Apollo Chennai from its official website." No entity-level granularity.

This is too coarse. Different entities for the same hospital are often verified from
different sources on different days:

- OPD schedules confirmed from the official website
- Doctor affiliations confirmed by calling the hospital
- Registration guidance confirmed by in-person visit

If evidence is only hospital-level, these distinctions are lost. The value of evidence is
knowing _which entity_ was confirmed against _which source_. Entity-level Evidence is the
correct granularity.

### Summary

| Attachment | Recommendation | Reasoning |
|---|---|---|
| Source | Per hospital | Hospital-specific reference points; global sources are rare and deferrable |
| Evidence | Per entity (links entity to Source) | Different entities verified from different sources; entity-level granularity is the useful unit |

---

## Part 4 — Evidence Types: The MVP Set

### What types serve

A source type tag on an Evidence record does two things:

1. **Guides the next review.** "This was verified by calling the hospital" means the editor
   should call again, not look at the website.
2. **Signals verification confidence.** An in-person confirmation is stronger than a
   website check. A phone confirmation of a specific fact is stronger than a generic
   government listing.

### Recommended MVP set

Five types, chosen because they cover the realistic verification methods for Indian hospital
data and are meaningfully distinct from each other:

| Type | Label | What it means | When to use |
|---|---|---|---|
| `official-website` | Official Website | Confirmed from the hospital's own published web page | The most common type; default for most OPD and registration checks |
| `official-document` | Official Document | Confirmed from a PDF, posted notice, or signed letter from the hospital | Government notices, printed schedules, admission brochures, formal written replies |
| `phone-verification` | Phone Call | Confirmed by calling the hospital or department directly | When the website is missing, outdated, or contradicts itself |
| `in-person` | Personal Visit | Confirmed during an on-site visit | Registration counters, facility presence, physical layout |
| `govt-portal` | Government Portal | Confirmed from an official government health listing | NHP, state health department registries, MCI/NMC doctor registers |

### What is intentionally excluded from MVP

**Email confirmation** — rare in Indian hospital verification. Hospitals respond by phone,
not email. When a formal written reply does arrive, `official-document` covers it ("signed
letter from the hospital"); the editor notes "email confirmation from admin" in the evidence
note field. Deferring to Later avoids a type that nearly never appears in the dropdown.

**Editorial observation** (e.g. "I noticed the website changed") — this is not a source
type, it is a note. It belongs in the Evidence detail field, not as a type.

**Aggregator/directory sites** (Practo, Justdial, etc.) — these should never be used as a
primary source per `docs/EDITORIAL_GUIDE.md`. A source type tag for aggregators would
implicitly endorse them. They are excluded.

**AI-derived** — AI never verifies. An AI suggestion may lead the editor to check a
source, but the type on the resulting Evidence record reflects what the human checked, not
"AI told me." This type does not exist.

**"Other"** — a catch-all type creates unanalyzable noise in the data and encourages
shortcuts. There is no "Other." If a source genuinely doesn't fit any of the five types,
the editor uses the type that is closest and notes the distinction in the Evidence detail.

### Why five types and not three

Three types (website, phone, in-person) would cover 90% of cases but lose the distinction
between official-document and government-portal — both important for verification confidence
and for AI monitoring (an official document may be downloadable; a government portal is
a monitorable URL).

More than five types and the dropdown becomes a decision the editor resents. Five is the
ceiling for MVP.

---

## Part 5 — How Much Should Atlas Remember?

### The governing question

Will the founder realistically read this six months from now?

Every piece of information Atlas stores about evidence has a cost: it must be entered,
maintained, and displayed without cluttering the review experience. The question is not
"could this be useful?" but "will it actually be used?"

### What to store as Evidence (per entity)

Evidence lives as two fields on the entity row — the same row that already holds `verified`
and `lastVerifiedAt`. There is no separate Evidence table in MVP.

**Required — the editor must record this:**

- **Source reference** — a FK to one of the hospital's Source records, selected from the
  Source dropdown. One click. This is required because it is the entry point for everything
  else — AI monitoring, source health checking, next-time guidance.

**Recommended — the editor will usually fill this in:**

- **Evidence note** — a one-to-two sentence free text field. What specifically was checked,
  what URL was visited, what the OPD desk person confirmed. Not required to click Mark
  Verified, but the editor is prompted. Example: "Timings confirmed, Mon/Wed/Fri unchanged."

When the editor verifies the entity again, both fields are overwritten with the new
Source and note. The previous values are not kept. Evidence is the current citation, not
a ledger. A full Evidence history table — storing every citation per entity over time — is
a Later capability.

**Not stored:**

- The full text content of the source at verification time — this is a document management
  system, not a memory layer.
- Screenshots or attachments — same reason. If the editor needs to keep evidence files,
  they belong in a folder on their own machine, not in Atlas.
- Individual field-level citations — per-field citations are an academic standard, not an
  operational one. One Evidence citation per entity covers the whole verification event.
- Previous values before the edit — this is version history, deferred in ATLAS-011 (Part 9)
  and still deferred here.

### What to store per Source record

Four fields. No more.

- **Display name** — a short human-readable label. "Apollo Chennai — official website."
  Not a URL; a label the editor will recognize at a glance.
- **Type** — same five types as Evidence. The Source type is a shorthand for "what kind of
  thing is this source?"
- **URL or contact detail** — the specific pointer. A URL for websites/portals/documents,
  a phone number for phone sources, "OPD desk, ground floor" for in-person. One field, free
  text.
- **Active flag** — a simple boolean: is this source still valid? When a website moves or
  a phone number changes, the editor marks the old Source inactive and creates a new one.
  The editor sees immediately which sources are current.

**Not stored per Source in MVP:**

- Coverage notes ("does not reliably list OPD changes — use phone instead") — useful but
  requires the editor to maintain them accurately over time. A stale coverage note is harder
  to detect than a stale entity record (no cadence drives re-checking it). Adding this field
  after the editor has established a Source management habit is safer than building it now
  and letting it drift. Deferred to Later.
- Reliability ratings or scores — editorial judgment, not a form field.
- When the Source was last checked by AI — belongs to a future monitoring feature.
- Which entities have been verified from this Source — derivable from Evidence citations.

### The test for inclusion

Before adding any field: does a solo founder running 10,000 hospitals need to see this in
the review UI? If the answer requires imagining a team, a compliance process, or a
feature that doesn't exist yet — defer it.

---

## Part 6 — The Editorial Workflow: Reviewing AIIMS Delhi

### Setup

AIIMS Delhi is one of the largest and most complex hospitals in Atlas:
- 18 departments
- 34 active doctors with affiliations
- 22 OPD schedules
- 4 registration guidance entries (2 hospital-level, 2 OPD-schedule overrides)
- Multiple facilities
- 3 sources in its Source library:
  - Source 1: AIIMS Delhi official website — `aiims.edu` — covers OPD and registration
  - Source 2: AIIMS Delhi NHP listing — `nhp.gov.in/aiims-delhi` — covers hospital base info
  - Source 3: OPD desk phone — +91 11 2658 8500 — used when website is ambiguous

### What the editor sees when they open the Hospital Review Page for AIIMS Delhi

Below the existing entity sections (hospital record, registration guidance, OPD schedules,
doctors, departments, facilities, guides), there is now a **Sources** section — always
collapsed at the bottom of the page, behind an "expand" control. It shows:

```
SOURCES FOR AIIMS DELHI          [▶ 3 sources]

  ● AIIMS Delhi Official Website       official-website      aiims.edu
  ● AIIMS Delhi NHP Listing            govt-portal           nhp.gov.in/aiims-delhi
  ● OPD Desk (Phone)                   phone-verification    +91 11 2658 8500
```

The editor does not need to manage this section during a review. It is there if they need
it. They can expand it to add a new source or mark one inactive. Otherwise it is invisible.

### How evidence appears during a "Mark Verified" action

The editor reaches the Cardiology OPD Schedule for Dr. Priya Mehta. It is 62 days overdue.
The entity shows:

```
CARDIOLOGY OPD — Dr. Priya Mehta                     ! 62 days overdue
Mon / Wed / Fri   9:00 AM – 11:00 AM
Dept: Cardiology

Last verified: 5 Jan 2026
Last source:   AIIMS Delhi Official Website
Last note:     Timings confirmed, no changes. New URL: aiims.edu/opd-schedules

  Source: [AIIMS Delhi Official Website ▾]       [← pre-selected from last time]
  Note:   [____________________________________________]
  [Mark Verified ✓]
```

The source dropdown is pre-populated with the same source used last time. The editor can
accept it with one click or switch. The note field is empty and optional. Clicking "Mark
Verified" updates the entity's Source citation fields to the selected Source and note.

The entity collapses to:

```
CARDIOLOGY OPD — Dr. Priya Mehta                     ✓ Just verified
Mon / Wed / Fri   9:00 AM – 11:00 AM                 Source: AIIMS Delhi Official Website
```

### How evidence helps six months later

When the same OPD schedule comes due in September, the editor opens the review page and
sees:

```
CARDIOLOGY OPD — Dr. Priya Mehta                     ! 3 days overdue
Mon / Wed / Fri   9:00 AM – 11:00 AM

Last verified: 7 July 2026
Last source:   AIIMS Delhi Official Website
Last note:     Timings confirmed, no changes.

  Source: [AIIMS Delhi Official Website ▾]       [← pre-selected]
  Note:   [____________________________________________]
  [Mark Verified ✓]
```

The editor opens the AIIMS official website in another tab, confirms the Cardiology OPD
timing is still 9:00–11:00 Mon/Wed/Fri, types nothing (or a quick note), and clicks Mark
Verified. The clock resets. Fifteen seconds.

Compare to today: the editor opens the review page, has no record of where they checked
before, spends two minutes finding the right page on the AIIMS website, confirms the timing,
and clicks Mark Verified. Fifteen seconds of confirmation, two minutes of re-discovery.

Evidence eliminates the re-discovery time.

### What happens when a source changes

In October, the editor goes to verify a registration guidance entry and finds the AIIMS
website has restructured. The OPD schedule page now lives at `aiims.edu/patient-care/opd`.
They:

1. Verify the entry from the new URL
2. Fill in the note: "Website restructured. New URL: aiims.edu/patient-care/opd"
3. Click Mark Verified — evidence is created with the old source

Then they expand the Sources section and update Source 1:
- Change URL from `aiims.edu/opd-schedules` to `aiims.edu/patient-care/opd`

All future verifications that use Source 1 automatically reflect the new URL. The editor
does not need to find and update 22 OPD schedule records individually.

### What happens when a source is no longer the right choice

The editor discovers in December that the AIIMS website no longer reliably publishes OPD
schedule changes before they take effect. They decide to rely primarily on phone
verification for OPD schedules going forward.

They mark Source 1 as inactive and begin selecting the phone Source (Source 3) when
verifying OPD schedules. The website source remains available for registration guidance and
hospital base record verifications where it is still authoritative.

The shift is recorded naturally through Evidence citations — future verifications of OPD
schedules show Source 3 (phone) as the last source used, prompting the pre-selection of
the phone source on the next review cycle.

---

## Part 7 — The Founder Experience: Lightweight by Design

### The central constraint

The editor must never feel like they are maintaining documentation.

Documentation-feeling UI has three signatures: forms with many required fields, sub-pages
for entering supporting information, and the sense that skipping a step will cause problems
later. All three must be absent.

### Design principles for evidence in the founder's daily workflow

**Sources are created once, used many times.** The first time the editor verifies an
entity for a new hospital, they may spend 30 seconds creating a source record ("Apollo
Chennai — official website — https://apollohospitals.com/chennai/"). Every subsequent
verification selects it from a dropdown. For a hospital with 3 sources and 30 entities,
the total overhead is ~90 seconds to create sources, then ~1 second per verification
thereafter.

**Source selection is pre-populated.** The source dropdown in "Mark Verified" defaults to
the same source used last time for that entity type. OPD schedules at Apollo were verified
from the official website last time; the dropdown opens with the official website
pre-selected. The editor does not have to choose unless something changed. Most of the time,
they do not choose.

**Detail notes are optional.** The editor is never blocked from clicking "Mark Verified"
because they haven't filled in a note. The source selection (one dropdown, one required
click) is the only lightweight requirement. The note field is a prompt, not a gate. If the
editor is working fast and nothing changed, they click the pre-selected source and hit Mark
Verified. Done.

**Creating a source inline takes one action, not a sub-page.** When the editor encounters
a new source they want to remember, the dropdown has a "+ Add new source" option at the
bottom. A small inline form expands: source type (dropdown), display name (text, one
sentence), URL or contact (text). Three fields. No navigation. Saves and is immediately
available in the dropdown. The form collapses. The editor continues reviewing.

**The Sources panel is always collapsed by default.** Source management is a background
task, not a daily one. The editor never sees the Sources section during a normal review
unless they scroll to the bottom and expand it explicitly. It does not appear in the
urgency-sorted view. It does not generate review tasks of its own.

**No evidence inbox.** Evidence does not create its own queue. Sources do not go "stale" in
the way entities do. There is no "evidence overdue" section in Today's Work. The evidence
layer is background infrastructure, visible only when the editor needs it.

---

## Part 8 — Integration with Today's Work, Hospital Review, and Mark Verified

The evidence system must not slow down the three core workflows. Each integration point is
designed to add zero friction on the common path and save time on the return visit.

### Today's Work

No changes to Today's Work.

The queue continues to show hospitals by urgency, ordered by the worst entity cadence.
Evidence status does not affect the queue order. A hospital with thorough Evidence records
and a hospital with no Evidence records appear identically in the queue — because the queue
is about temporal urgency, not evidence depth.

The one addition: if a hospital has never had any Sources created, and it has overdue or
due-soon entities, a quiet inline note appears under the hospital row:

```
  ! Apollo Hospitals, Chennai         3 items overdue    [Review →]
    ↳ No sources recorded for this hospital yet
```

This is informational, not blocking. The editor can click Review and complete the session
without creating any sources. The note disappears once at least one Source exists.

This note exists because the highest-value moment to create a Source record is during the
first review session — the editor has already found the authoritative URL. Prompting once
during that first overdue session costs nothing.

### Hospital Review Page

**Evidence appears within the Mark Verified control for each entity.**

The current Mark Verified flow (per ATLAS-011 Part 5) shows a source type dropdown and note
field on each overdue entity. ATLAS-012 changes this in one way: the source type dropdown
is replaced by a hospital Source selector.

Before ATLAS-012:
```
Source this review: [official-website ▾]  [url or note ____________]
[Mark Verified ✓]
```

After ATLAS-012:
```
Source: [AIIMS Delhi Official Website ▾]  [note (optional) _________]
[Mark Verified ✓]
```

The change is visual, not mechanical: the editor still makes one selection and clicks the
button. The difference is that the selection now points to a named, shared Source record
rather than an anonymous type tag. The editing experience is identical or slightly faster
(pre-populated from last time). The outcome is structurally richer.

**Current evidence citation shown per entity — one line.**

Below the Mark Verified control, a single line shows the current source citation:

```
Last verified: 5 Jan 2026 · AIIMS Delhi Official Website · "Timings confirmed, unchanged"
```

This is the current Source and note on the entity row — always one line. A
"Show history" expansion requires the full Evidence history table and is a Later feature.
One line is enough for the editor to orient themselves: when, from where, and whether
anything was noted. That is the re-discovery information they need.

**The Sources section appears at the bottom of the Hospital Review Page, collapsed.**

Below the last entity section (Medical Knowledge or Guides), there is a Sources panel that
the editor can expand to manage the hospital's Source library. It is never automatically
expanded. It never shows a urgency indicator. It is a background management surface.

### Mark Verified

The Mark Verified action is enhanced, not complicated.

**MVP behavior:**

1. Editor sees overdue entity with Source dropdown (pre-populated from last time, or empty
   if first time for this entity or hospital).
2. Editor confirms or selects a Source. If none exists for the hospital, "+ Add source"
   creates one inline.
3. Optional: editor fills in a note.
4. Editor clicks Mark Verified.
5. `verified: true` and `lastVerifiedAt: now()` are written to the entity (same as today).
6. The entity's Source citation fields (source FK + note) are updated with the selected
   Source and the editor's note. The previous citation is overwritten.
7. The entity collapses to "✓ Just verified · [Source name]."

**Source selection is the only new step.** If the hospital already has sources and the
dropdown is pre-populated, it requires zero additional actions — the editor clicks Mark
Verified with the pre-selected source accepted. The new step only surfaces when a new
source needs to be created (first review for a new hospital) or when the source has changed.

**Entities verified without a Source still work.** The editor can always click Mark Verified
without selecting a Source (the dropdown is optional in the UI, though strongly prompted).
The entity's source citation fields are left null or unchanged. The entity is verified. The
clock resets. The system does not gate editorial work on evidence completeness.

---

## Part 9 — Future AI: What Evidence Makes Possible

### The permanent constraint (unchanged from ATLAS-011)

**AI never publishes. AI never verifies. AI never sets `verified: true` or writes
`lastVerifiedAt`. These are human actions, permanently, not temporarily.**

This section describes what evidence enables for AI as a research assistant. None of it
changes the verification boundary.

### Change detection — the highest-value AI feature

In ATLAS-011, change detection was identified as the most valuable future AI capability.
It requires knowing which URLs to monitor for which hospitals.

Without ATLAS-012: the URLs live in per-entity `sourceNote` free text fields. AI would
need to parse unstructured notes, find URLs, deduplicate them, and figure out which entities
they are authoritative for. This is fragile and impractical at scale.

With ATLAS-012: every Source record has a structured URL field and a type. An AI monitoring
job can query: "give me all active Sources of type `official-website` and `govt-portal`
with URLs." It gets a clean list. It fetches each URL, compares current content against what
Atlas holds, and surfaces differences.

The Source record is the attachment point for the AI monitoring job. Without it, AI change
detection cannot be built cleanly.

### PDF comparison and document summarization

When the editor uploads or links to an official document (a hospital's OPD schedule notice,
a government registration circular), AI can extract candidate field values from it and
present them as pre-filled suggestions for the editor to confirm.

Evidence records that cite `official-document` Sources create a natural feed of documents
the AI can process. "This OPD schedule was last verified from a document at aiims.edu/opd-
notice-jan2026.pdf — fetch it, extract timings, compare against what Atlas holds."

The evidence trail tells AI exactly which documents are authoritative for which entities.
Without it, AI would have to infer this from free text or scan all possible hospital URLs
looking for documents.

### Source reliability inference

After 12–18 months of evidence accumulation, patterns emerge:

- The Apollo Chennai official website has been cited for OPD schedule verifications 18 times
  and has never produced an incorrect verification (the entity wasn't changed after clicking
  Mark Verified from it).
- The Apollo Chennai NHP listing has been cited 4 times, but 2 of those led to edits
  suggesting the listing was behind.

AI can observe these patterns and surface a suggestion: "Based on verification history, the
NHP listing for Apollo Chennai appears to lag behind the official website. Recommend
defaulting to official website for OPD verifications."

The editor sees this as a suggested note on the NHP Source record, not as an automatic
change. They review, agree or disagree, and optionally add the note to the source record
themselves.

This is non-trivial inference that requires structured Evidence records linked to Sources.
It cannot be built from free text notes.

### Staleness prediction refinement

ATLAS-011 proposes that AI could suggest shorter cadences for entities that change
frequently. Evidence makes this precise:

Without Evidence: AI can only observe that the editor re-verifies certain entities more
often than their default cadence — but this could mean the editor is early, not that the
entity is volatile.

With Evidence: AI can observe that an entity changed (the editor updated a field and then
marked verified) in 4 of its last 6 verifications. That is a pattern. The AI can suggest:
"Cardiology OPD at AIIMS Delhi has changed in 67% of its last 6 verification cycles.
Consider a 30-day cadence instead of 60."

### Website monitoring without Atlas becoming a scraper

The natural extension of change detection is continuous monitoring: checking hospital
websites weekly or daily for differences rather than waiting for cadence expiry.

This creates a risk: Atlas starts behaving like an automated directory, with AI-detected
differences potentially influencing what the public sees. This contradicts the core
principle that every published fact has been verified by a human.

The boundary: AI monitoring surfaces differences to the editor through suggestions in
Today's Work. It never writes to any entity, never updates `lastVerifiedAt`, never moves
a record into or out of overdue status. The monitoring output is always "the editor should
look at this" — never "the editor doesn't need to look at this, we already checked."

Evidence records only exist after a human clicks Mark Verified. An AI observation is not
Evidence. A web crawl is not Evidence. The terminology difference is not academic — it is
the architectural guardrail that keeps Atlas trustworthy.

---

## Part 10 — MVP vs. Later vs. Much Later

The governing principle: build what changes the re-verification experience immediately. Push
everything that can only be appreciated after months of use into Later.

### MVP — build this as a coherent unit

**Source records per hospital**

Each hospital has a Source library: a small set of named Sources (type + display name + URL
or contact detail + active flag). Four fields, no more. The editor creates Sources during
review sessions, inline, without navigating away. Typically 2–5 Sources per hospital.

**Source citation fields on each entity**

Two new fields on every entity row that already holds `verified`/`lastVerifiedAt`: a Source
FK (which Source was used at the last verification) and an Evidence note (what the editor
observed). No separate Evidence table. When the editor verifies again, these two fields are
overwritten. The current Source citation is the evidence.

**Source selection in Mark Verified**

The Mark Verified control includes a Source selector pre-populated from the previous
verification. One click to accept, or a brief inline form to create a new Source inline.

**Single evidence line on each entity**

The current Source citation (source name + note) is shown as one read-only line below each
entity's last verification date. Gives the editor instant re-discovery context on the next
review without any additional click.

**Source detail shown in Mark Verified pre-fill**

The Source's URL/contact is shown below the selector so the editor can open it in another
tab with one click. Not a link that opens automatically — a displayed URL the editor can
command+click.

### Later — after MVP is in active daily use

**Full Evidence history table**

A separate Evidence table that records every verification citation over time, rather than
overwriting the current one. Once built, "Show history" expansions on the Hospital Review
Page become possible: "Verified from official website January 2025, phone verification
October 2024, official website July 2024." The table is populated going forward from when
it is built — no retroactive reconstruction is needed or expected.

**Source health indicators**

A lightweight status for each Source: "Last used 45 days ago," "Used by 12 entities." Not
reliability scoring, just activity visibility. Helps the editor identify Sources that have
drifted (created once, never updated, URL may be stale).

**Source coverage notes**

A free-text field on each Source: "Does not reliably list OPD changes — use phone instead."
Surfaced as a one-line warning in the Mark Verified control when that Source is selected.
Deferred until the editor has established a habit of using Sources, so maintaining notes
is an extension of an existing practice rather than a new responsibility.

**`email-confirmation` evidence type**

Add this sixth type to the dropdown once there is a clear pattern of email confirmations
appearing in the editor's workflow. It is excluded from MVP because it is rare in Indian
hospital verification practice.

**AI source reliability observations**

After sufficient Evidence history accumulation (12+ months, multiple review cycles), surface
AI-observed patterns about Source reliability per entity type per hospital. Editor-facing
suggestions only; no automatic field updates. Requires the full Evidence history table.

### Much Later — requires substantial new infrastructure

**AI change detection**

A background job that fetches each active Source URL on a regular cadence, diffs the
content against what Atlas holds for entities linked to that Source, and surfaces
differences as suggestions in Today's Work. Requires a crawler, a diff engine, a
suggestions UI, and careful rate-limiting against hospital websites. Only buildable once
the Source URL structure is stable and populated across the hospital corpus.

**Source link health monitoring**

Background checking of Source URLs for 404s, domain changes, or SSL failures. Surfaces
"Source URL may have moved" warnings to the editor. Lower priority than change detection
because a broken URL is discovered during the next manual review anyway.

**Document attachment and AI summarization**

When an Evidence record cites an `official-document` Source that has a URL pointing to a
PDF, AI fetches and summarizes the document to pre-fill review suggestions. Requires LLM
integration and careful prompt engineering to prevent AI from writing to any field without
explicit editor confirmation.

**Cross-hospital Source patterns**

Recognition that multiple hospitals share the same government portal (different per-hospital
pages but same domain) and can share monitoring infrastructure. This is a performance
optimization for the AI monitoring job, not a feature for the editor.

---

## Part 11 — Self-Critique

### What is genuinely good about this design

**The Source record is the minimal unit that makes AI possible.**
A shared Source per hospital, rather than per-entity URL strings, is the smallest change
that moves the architecture from "AI would have to infer everything" to "AI has a clean
query surface." This is the right foundation to build now, before the AI capability is
built, so the data is already there when the AI feature is ready.

**Pre-population eliminates the ongoing overhead.**
The concern with any evidence system is that it adds friction to the daily workflow. The
pre-population design (source dropdown pre-selected from last time) means the ongoing
overhead per verification is zero additional actions on the common path. The overhead is
front-loaded: 30 seconds per Source, once, on first use.

**The Sources panel being collapsed by default respects the daily workflow.**
Evidence management is not a daily task. It is a background infrastructure task that
happens when something changes. Keeping the Sources panel collapsed means the editor's
daily review experience is unchanged from ATLAS-011 — the only new element they see is
the pre-populated source in the Mark Verified control.

**Source citation being optional (not blocking) is correct for MVP.**
Making source selection required before Mark Verified could stall the editorial workflow
during a busy session. The editor's job is to verify records. Evidence is supporting
metadata. If the editor skips source selection today, the verification still happened. The
clock reset. The record is still better off than it was. Completeness of evidence is
aspirational, not operational.

### Where this design could become complicated

**The Source library requires initial population.** For an existing hospital corpus where
none of the entities have Source records, the editor must create Sources before they get
the benefit of pre-population. For 9 hospitals this is a one-time 5-minute task. For 900
hospitals, it is a multi-day project if done upfront. The correct approach is not to
frontload it: Sources get created organically during the first re-verification session for
each hospital. The nudge in Today's Work ("no sources recorded for this hospital yet")
drives this naturally without requiring a migration project.

**Storing only the latest Evidence means no history in MVP.** An entity re-verified 8 times
carries only the most recent Source citation. The previous citations are gone. This is the
right tradeoff for MVP — every use case that requires history (AI reliability inference,
"show history" expansion) is explicitly Later or Much Later. Building a full Evidence table
now, for capabilities not yet built, adds a growing table with no current consumer. When
history is needed, the Evidence table is added and populated from that point forward; 12
months later there is 12 months of history.

**Source selection adds a step that will sometimes feel unnecessary.** For a new hospital
where the editor has verified 30 entities from the same URL in one session, creating the
Source once is fine. But the source dropdown appearing on every single Mark Verified control
is a persistent visual element even when it always shows the same pre-selected source. If
this feels cluttered after real-world use, the simplification is: do not show the source
selector on entities where the source has not changed in the last 3+ verifications. Show
a static "last source: [name]" label with a small "change" link. This reduces the
verification control to one button on the common path.

### The simplest version that still works

If the implementation must reduce to two things:

1. **Source records per hospital** — a named, typed URL. Two or three per hospital. One
   create action, no sub-pages.
2. **Source citation on each entity** — two fields on the entity row (source FK + note),
   updated when Mark Verified is clicked. Pre-populated from the last verification.

Everything else — evidence history display, source health monitoring, coverage notes, AI
integration — is built on top of these two things later. Without these two, Evidence &
Source Management is just a text field. With these two, it is a foundation.

---

## Part 12 — Founder-First Review at Scale

### The question

Would this design still feel usable for one editor managing 10,000 hospitals and 100,000
doctors?

### The honest answer

At 10,000 hospitals, the editorial workload is the binding constraint — not the evidence
system. If the editor is reviewing 10,000 hospitals on a rotating cadence, they are
averaging roughly 27 hospitals per day at a 365-day cycle (or 165 per day at a 60-day
cycle for OPD-heavy content). No evidence system makes that sustainable for one person.
That is a staffing problem, not a design problem.

What the evidence system does at that scale:

**It prevents knowledge loss during the review cycle.** When the editor returns to a
hospital for the first time in 60 days, the source pre-population and last-note display
mean they spend zero time re-discovering how to verify it. At 165 hospitals per day, saving
two minutes per hospital is saving five hours per day. The evidence system pays back its
implementation cost by the thousandth hospital.

**It is the AI monitoring prerequisite.** At 10,000 hospitals, the editor cannot manually
check every official website on every review cycle. The AI change detection feature
(ATLAS-012 "Much Later") — which requires Source URLs to be structured — is what makes the
scale manageable. The evidence system is not the solution to scale; it is the infrastructure
that enables the solution.

**Source management does not scale linearly.** Creating a Source record per hospital is a
one-time 30-second task. It does not recur on a cadence. At 10,000 hospitals, source
creation is a 5,000-minute one-time investment (assuming 2 sources per hospital on average)
— about 83 hours spread over months as hospitals are first verified. Not trivial, but
bounded. After that, source management is change-driven: when a hospital's website moves,
the editor updates one record.

**The Today's Work screen and Hospital Review Page remain unchanged.** The evidence system
does not add new queue items, new priority sections, or new review tasks. It enhances the
Mark Verified action and adds a collapsed Sources panel. At 10,000 hospitals, the daily
workflow looks identical to today — the editor opens Today's Work, opens the top hospital,
works down the page clicking Mark Verified, and the hospital disappears from the queue. The
only visible change is the pre-populated source in each Mark Verified control.

### Where simplification is still possible

If scale pressure makes even the Source selector feel like overhead, the further
simplification is:

**Hospital-level source, not entity-level Evidence.** Instead of per-entity Evidence
records, store one current Source per hospital (the "primary source"). When the editor
clicks Mark Verified, the entity is verified against that hospital's primary source
automatically. No dropdown in the Mark Verified control at all — the source is implicit.

This is simpler but loses the ability to record different sources for different entities
at the same hospital. For a hospital where OPD schedules come from the official website
but affiliations are confirmed by phone, this distinction is lost. For a hospital where
everything comes from one source, it is invisible.

The recommendation: ship the per-entity Evidence design in MVP, and simplify to
hospital-level source if the per-entity dropdown proves to be friction in practice. The
per-entity model is strictly more capable; the hospital-level model is strictly simpler.
Starting with more capability and simplifying is easier than starting simple and retrofitting
the capability later.

---

## Part 13 — Summary of Key Decisions

| Decision | Recommendation |
|---|---|
| Core purpose | Memory for why Atlas trusts information — not an audit log, not documentation |
| Source scope | Per hospital (not global); typically 2–5 sources per hospital |
| Evidence attachment | Per entity (links entity verification to a Source) |
| Evidence types (MVP) | 5: official-website, official-document, phone-verification, in-person, govt-portal |
| Evidence types (Later) | email-confirmation — rare in Indian hospital practice; official-document covers it |
| "Other" type | Not included — use closest type + note |
| AI / editorial-observation types | Not included — AI cannot verify; observations belong in notes |
| Evidence storage (MVP) | Two fields on entity row (source FK + note) — no separate Evidence table |
| Evidence storage (Later) | Full Evidence history table, populated going forward when history is needed |
| Mark Verified change | Source selector replaces raw sourceType dropdown; pre-populated from last use |
| Source selector in Mark Verified | Optional (not blocking); prompts but does not gate |
| Evidence display in review UI | One read-only line (current citation) per entity; "Show history" requires Later Evidence table |
| Sources panel on Hospital Review Page | Collapsed by default; never generates urgency items; background management |
| Coverage notes on Sources | Later — deferred until Source management habit is established |
| Today's Work changes | None, except one quiet nudge on first review for hospitals with no sources |
| AI prerequisite | Source URLs in structured records are the attachment point for change detection |
| AI boundary (permanent) | AI observes, never verifies; Source URLs feed monitoring; Evidence records require human action |
| Version history | Still deferred (consistent with ATLAS-011 Part 9) |
| Most important single thing to build first | Source records per hospital + Source ID on Evidence; everything else is built on top of these |
