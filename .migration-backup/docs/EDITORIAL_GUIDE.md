# Editorial Guide

Standards for entering, verifying, and publishing content in Atlas. This
is a companion to `docs/DEVELOPER_GUIDE.md` — that document is about how
to build capabilities; this one is about how to fill them with accurate
content.

---

## Editorial Philosophy

Atlas exists to be trusted. A patient using Atlas to find out where to
register, which doctor is available, or what documents to bring should
never encounter information that turns out to be wrong. That trust is
earned one verified record at a time, and lost immediately if inaccurate
information ships. Every editorial decision in this repository should be
weighed against that standard, not against how quickly a record can be
entered.

Speed is never the deciding factor between publishing now versus
verifying first. When in doubt, leave a record in `draft` rather than
guess.

---

## Verification Workflow

1. **Enter** — a record starts as `draft`. It can contain partial
   information while verification is in progress.
2. **Verify** — cross-check every field against a trusted source (see
   below). Correct anything that doesn't match.
3. **Mark verified** — set `verified: true` and `lastVerifiedAt` to the
   date the check was performed. Do not set these fields just because a
   record was created or edited — they specifically mean "checked against
   a real source on this date."
4. **Publish** — only after verification, move `status` from `draft` to
   `published`. Publishing an unverified record defeats the purpose of
   having a `verified` flag at all.
5. **Re-verify periodically** — hospital information changes (schedules
   shift, doctors move, registration processes change). A record's
   `lastVerifiedAt` age is a signal for when it needs another pass, not a
   permanent guarantee.

---

## Trusted Sources

In order of preference:

1. **The hospital's own official website or officially published notices.**
2. **Direct confirmation from hospital administration** (phone, email, or
   in-person confirmation of a specific fact, e.g. OPD timing).
3. **Official government health department listings**, where hospitals are
   government-run or otherwise officially registered.

Do **not** use as a sole source:

- Aggregator/directory sites that themselves scrape unverified data.
- Social media posts, forum threads, or user reviews.
- Old cached pages or outdated PDFs without a visible last-updated date.

If only a lower-confidence source is available, the record should stay in
`draft` with a note (or simply not be marked `verified`) until a trusted
source confirms it.

---

## Hospital Information Standards

- **Name** should match the hospital's own official name exactly —
  including correct capitalization and no unofficial abbreviations unless
  that abbreviation is itself the official name (e.g. "AIIMS Delhi").
- **Address/contact fields** should be current and match the hospital's
  own published contact information, not a third-party listing.
- **Summary content** should be factual and descriptive (what the
  hospital is, its scale/specialty), not promotional copy.
- Because the Hospital schema predates the `status`/SEO-field pattern
  (see `docs/ARCHITECTURE.md`), Hospital records don't have a draft/
  published gate the way later entities do — be extra careful that a
  Hospital record is accurate before it's created at all.

---

## Doctor Information Standards

- **Name and designation** should match the doctor's own current,
  publicly stated title at that specific hospital — remember a doctor's
  hospital-specific `designation` (on the Doctor Affiliation) can differ
  from their general designation (on the Doctor record itself); don't
  copy one into the other without checking.
- **Department context** on an affiliation should reflect where the
  doctor actually practices at that specific hospital, not their general
  specialty if it differs per hospital.
- Do not list a doctor as affiliated with a hospital based on an old or
  unconfirmed listing — doctors change hospitals; a stale affiliation is
  actively misleading, not just incomplete.

---

## Registration Information Standards

- **Determine the correct owner before entering the record**: if the
  guidance is general/default for the whole hospital, attach it to the
  Hospital. If it only applies to one specific OPD Schedule (e.g. a
  different registration desk or process for one clinic), attach it to
  that OPD Schedule instead — never both, never neither (see
  `.agents/memory/registration-guidance-domain.md`).
- **Timing, counter location, and document requirements** should reflect
  the current real-world process, confirmed as close to first-hand as
  possible — this is exactly the kind of information that goes stale
  fastest and causes the most patient friction if wrong.
- Registration Guidance explicitly does not cover appointment booking,
  queue/token numbers, payments, insurance, or notifications — do not
  editorialize those topics into the guidance text; keep content scoped
  to "how do I register," not "what happens after."

---

## SEO Writing Standards

- **`seoTitle`** should be concise, specific, and human-readable — not
  keyword-stuffed. Falls back to the entity's name if left blank.
- **`seoDescription`** should be a genuine one-to-two sentence summary of
  the page's actual content — falls back to the entity's summary if left
  blank. Never write a description that doesn't match what the page
  actually contains.
- Prefer clarity for a patient reading the search snippet over search
  engine optimization tricks. A description that accurately tells a
  patient what they'll find is also the description that performs best
  long-term.

---

## Content Quality Standards

- Write in plain, direct language a patient under stress can parse
  quickly — avoid hospital-internal jargon and abbreviations unless
  they're the commonly recognized public name.
- Be specific rather than vague: "OPD registration counter, Ground Floor,
  Block A" is useful; "at the registration desk" is not, if a more
  specific location is knowable.
- Do not pad a record with filler content to make it "look complete." An
  honestly shorter, accurate record is better than a longer one padded
  with generic statements.
- Never insert placeholder or example text (e.g. "Lorem ipsum," "TBD," a
  fake phone number) into a record that gets published — this repository
  treats fake data as a defect regardless of intent to fix it later.

---

## Manual Approval Process

- Every publish action (`draft` → `published`) is a deliberate, manual
  action taken in the admin UI today. There is no scheduled or automated
  job that changes `status`.
- Because admin pages are currently unauthenticated (see `docs/ROADMAP.md`
  — auth is explicitly out of scope until requested), the manual-approval
  discipline described in this document is a process convention, not yet
  an enforced permission boundary. Follow it anyway; it is the standard
  the platform is built to reach as auth is introduced.
- When authentication and role-based access eventually exist, publishing
  should map onto an explicit reviewer/approver role rather than "anyone
  with admin access can publish anything" — that is a future design
  decision, not something to build ahead of time.

---

## Future AI Editorial Workflow

AI is planned to assist editors, not replace the verification workflow
above. When an AI Editorial Assistant capability is eventually built
(see `docs/ROADMAP.md` and `docs/PROJECT_CONTEXT.md`), it should:

- Suggest records that may be stale based on `lastVerifiedAt` age.
- Draft first-pass content for a human to verify and edit — never publish
  directly.
- Flag likely inconsistencies (e.g. an OPD Schedule referencing a doctor
  affiliation that no longer exists) for human review.
- Never move a record's `status` to `published` on its own, and never
  set `verified: true` on its own — those actions require a human,
  permanently, not just until the AI is "trusted enough."

Do not scaffold any part of this ahead of an explicit capability request
— see "Foundation-First Phasing" in `docs/ENGINEERING_PRINCIPLES.md`.
