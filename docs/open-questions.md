# Open Questions

Logged 2026-10-13. Draft answers added 2026-10-24. Decisions recorded 2026-11-25 with Bridget, marked provisional until tested in the prototype. Design decisions from reviewing the v5 clickable draft added 2026-11-28 (see [11]); they are also provisional.

Draft answers below were starting points based on how established programs handle the same thing. Under each question, **Decision (2026-11-25)** records what Bridget accepted or changed.

**Also recorded 2026-11-25:** Program length confirmed as 12 months (B-05). The school website and course guide still say 6 months and need updating.

**Design source of truth (2026-11-28):** the **v5 clickable draft** (https://cmsa-viewer-portal-157027e1b057.deed.page/, files in `concepts/sheet-viewer-portal/` on GitHub branch `concepts/sheet-viewer-portal`) replaces the Nov 25 prototype for layout, navigation, tools, color, art and phone behavior. Wherever this file says "the prototype", read "the v5 clickable draft" for design questions. The Nov 25 decisions on pacing, grading, submissions, messaging and the 12-month program are unchanged.

## Log — 28 November 2026

A full dated list is in `concepts/sheet-viewer-portal/CHANGELOG.md`. That day:

- The **v5 clickable draft** became the design source of truth (see [11]). The Nov 25 prototype is superseded; its old link now redirects to v5.
- Recorded in this file: Patch Lab as a Release 1 embed ([6A], [11F]); Accountant out of the portal ([6D]); color presets ([10E], [11C]); viewer navigation, six lesson pages, text diet, bookmarks and collections, website clip art on theme plates, and the phone layout ([11A]–[11H]).
- The handoff and the Portal Completion Workbook were updated to match, including eight new questions on Gavin's page 3 list.
- Pushed to GitHub on branch `concepts/sheet-viewer-portal` only (not merged to main).
- **Curriculum source:** the real lesson content is in **Gavin's Google Docs** on `checkmarkaudio@gmail.com`. Google Docs is **not connected** yet, so those files have not been pulled in. Intake is on the list for 29 November (`docs/TOMORROW.md`).


## [1] Unlocking and pacing

- **[1A]** Is pacing tracked per student, each with their own calendar and holds, rather than per class?
  **Draft:** Yes, per student. Suits small groups and one-on-one sessions.
  **Decision (2026-11-25):** Accepted.
- **[1B]** If a student misses a class, does the calendar stay fixed, with the teacher using a catch-up date to give more time?
  **Draft:** Yes.
  **Decision (2026-11-25):** Accepted.
- **[1C]** Does "up to date" mean the work is submitted, even if it has not been graded yet?
  **Draft:** Yes. A student is never held back by a teacher's grading backlog.
  **Decision (2026-11-25):** Accepted.
- **[1D]** When a chapter is held, are these the right three choices for the teacher: open anyway, hold until the work is in, or set a catch-up date?
  **Draft:** Yes.
  **Decision (2026-11-25):** Accepted.
- **[1E]** Pacing guardrail (new, 2026-11-25).
  **Decision (2026-11-25):** 90% attendance minimum across the 48 classes, shown on student Home and the teacher roster. Only one open catch-up at a time, for a maximum of 2 weeks. Escalation: Step 1 nudge (1 missed class or 1 late submission: automatic reminder + teacher flag); Step 2 check-in (2 misses or 2 weeks behind: teacher meeting + written catch-up plan); Step 3 probation (3 misses in a module or 4 weeks behind: cannot advance until the plan is done, admin notified); Step 4 decision (formal deferral per 5M, or withdrawal). Meeting the attendance minimum is required to pass a module.

## [2] Grading

**Decision (2026-11-25):** Revised. Two tracks: (a) concrete work (quizzes, workshops, walkthroughs with concrete answers) is graded right away; students may retake for a better grade, the best score counts, every attempt is logged for the teacher, and the portal flags a student after about 3 retakes; (b) creative projects (for example, songs) use Not yet / Meets / Exceeds rubric rounds with feedback and get one grade at the end; real effort plus using the taught tools should expect an A. Add per module an essential objective, "brings care and intention to the work", and a short reflection (2–3 sentences: what were you going for, what would you change) with each submission. Weighting between the two tracks is still to be decided.

- **[2A]** Is this the right scale: A 90–100, B 80–89, C 70–79, D 60–69, F below 60?
  **Draft:** Yes.
  **Decision (2026-11-25):** Accepted.
- **[2B]** Use plus and minus grades (A-, B+)?
  **Draft:** No. Fewer, clearer levels fit the mastery approach.
  **Decision (2026-11-25):** Accepted. No plus or minus grades.
- **[2C]** What final percentage counts as passed?
  **Draft:** Replaced by 2G.
  **Decision (2026-11-25):** Still replaced by 2G, now also including the 1E attendance minimum.
- **[2D]** How is the end-of-module letter calculated?
  **Draft:** Each objective in the module is scored by its final level: Not yet = 0, Meets = 85, Exceeds = 100. The module percentage is the average of those scores, and the letter follows from the scale in 2A. A student who meets every objective earns a B; exceeding raises it toward an A. Final project objectives count like any other. Simple to explain, and it rewards quality rather than averaging early attempts.
  **Decision (2026-11-25):** The 2D scoring (Not yet = 0, Meets = 85, Exceeds = 100) applies to objective levels. How those scores are weighted with the concrete-work track is still to be decided.
- **[2E]** Approve "mastery during the program, a letter at the end": rubric levels and feedback with no letter on individual work, revise and resubmit, a letter and percentage only at the end of each module?
  **Draft:** Yes. Best supported by the research (section 6 of the plan).
  **Decision (2026-11-25):** Applies to creative projects (track b), not to concrete work (track a).
- **[2F]** Three rubric levels: Not yet, Meets the standard, Exceeds?
  **Draft:** Yes.
  **Decision (2026-11-25):** Accepted for creative projects (track b).
- **[2G]** Passing means meeting every essential objective, rather than reaching a percentage?
  **Draft:** Yes. A module is passed when every essential objective is at Meets or above.
  **Decision (2026-11-25):** A module is passed when every essential objective is at Meets or above, and the student has also met the 1E attendance minimum.
- **[2H]** How many times, or for how long, can a student revise one piece of work?
  **Draft:** Up to 2 resubmissions per assignment, within 2 weeks of receiving feedback. Final projects get 1 resubmission. The teacher can extend either. This mixes the two common university models (a cap on attempts, and a cutoff date) and keeps revisions from colliding with pacing.
  **Decision (2026-11-25):** Kept loose: up to 2 resubmissions within 2 weeks of feedback; final projects get 1; the teacher can extend either. (Concrete-work retakes are covered under the two-track decision above.)

## [3] Messaging and student safety

- **[3A]** Is it right that students cannot message each other privately, and the discussion wall is their only contact?
  **Draft:** Yes.
  **Decision (2026-11-25):** Accepted.
- **[3B]** One wall for all enrolled students, or a separate wall per group?
  **Draft:** One wall for everyone. With small groups, separate walls would be too quiet. Split later if it gets busy.
  **Decision (2026-11-25):** Accepted.
- **[3C]** Are teacher-to-student messages kept on record and readable by an admin?
  **Draft:** Yes.
  **Decision (2026-11-25):** Accepted.
- **[3D]** Do other students see only a name, optional picture, and areas of interest, with contact details hidden from them?
  **Draft:** Yes.
  **Decision (2026-11-25):** Accepted.
- **[3E]** Record date of birth and a parent or guardian contact at enrollment?
  **Draft:** Yes.
  **Decision (2026-11-25):** Accepted.
- **[3F]** Full plan for enrolling minors, reviewed by a lawyer.
  **Draft:** Parked until a minor applies.
  **Decision (2026-11-25):** Accepted. Remains parked until a minor applies.

## [4] Submissions

- **[4A]** Require students to run Ableton's "Collect All and Save" before zipping a project?
  **Draft:** Yes.
  **Decision (2026-11-25):** Accepted.
- **[4B]** Does each assignment state which file type it expects?
  **Draft:** Yes.
  **Decision (2026-11-25):** Accepted.
- **[4C]** Reject other file types at upload?
  **Draft:** Yes.
  **Decision (2026-11-25):** Accepted.
- **[4D]** Maximum size of 2 GB per file to start?
  **Draft:** Yes. Supabase's paid plans allow files up to 500 GB; the free plan stops at 50 MB, which is too small for audio.
  **Decision (2026-11-25):** Accepted. Note: the Supabase free plan caps uploads at 50 MB, so the paid plan or Cloudflare R2 is needed before real students.

## [5] Teacher portal

- **[5A]** Needs-attention list on the teacher's home page — **Draft:** Yes, first release.
  **Decision (2026-11-25):** Accepted, provisional until seen in the prototype. Also add the retake flags and 1E pacing warnings to this list.
- **[5B]** One page per student, with private teacher notes — **Draft:** Yes, first release.
  **Decision (2026-11-25):** Accepted, provisional until seen in the prototype.
- **[5C]** Grading screen with submission, rubric, feedback, and built-in audio player — **Draft:** Yes, first release.
  **Decision (2026-11-25):** Accepted, provisional until seen in the prototype.
- **[5D]** Comments pinned to a moment in the audio — **Draft:** Yes, second release. The standout feature, but not needed on day one.
  **Decision (2026-11-25):** Accepted, provisional until seen in the prototype.
- **[5E]** Gradebook — **Draft:** Yes, first release.
  **Decision (2026-11-25):** Accepted, provisional until seen in the prototype.
- **[5F]** Objectives view — **Draft:** Yes, first release. It is how mastery grading is tracked.
  **Decision (2026-11-25):** Accepted, provisional until seen in the prototype.
- **[5G]** Attendance for each of the 48 classes — **Draft:** Yes, first release. Simple to build, and regulators and grant makers ask for it.
  **Decision (2026-11-25):** Accepted, provisional until seen in the prototype.
- **[5H]** Fuller annotated lessons — **Draft:** Yes, but filled in over time as content work, starting with Module 1.
  **Decision (2026-11-25):** Accepted, provisional until seen in the prototype.
- **[5I]** Preview as student — **Draft:** Yes, second release.
  **Decision (2026-11-25):** Accepted, provisional until seen in the prototype.
- **[5J]** Announcements to all students — **Draft:** Yes, comes with the discussion wall.
  **Decision (2026-11-25):** Accepted, provisional until seen in the prototype.
- **[5K]** Graduate outcomes — **Draft:** Later, with reporting.
  **Decision (2026-11-25):** Accepted, provisional until seen in the prototype.
- **[5L]** Do teachers see only their own students, with admins seeing everyone?
  **Draft:** Yes.
  **Decision (2026-11-25):** Accepted, provisional until seen in the prototype.
- **[5M]** What does "deferred" mean?
  **Draft:** A student may pause for up to 180 days in any 12 months, the common limit at US career schools. Their place is held, their calendar shifts by the days away, and they resume at the start of the chapter they stopped in. Past 180 days they are marked Withdrawn and may re-enroll at the start of a module.
  **Decision (2026-11-25):** Accepted, provisional until seen in the prototype.
- **[5N]** Is there a specific accreditor, rating body, or grant you are aiming for?
  **Draft:** Start with New Mexico. The state requires private post-secondary schools to hold state authorization or an exemption, handled by the Higher Education Department's Private Post-Secondary Schools Division. Confirm with them which applies to Checkmark. Authorization is usually the first step before accreditation or most grants, and the records the portal already plans (enrollment, attendance, progress, grades, completion) are the kind they ask for. **Needs you:** a call or email to NMHED.
  **Checked 2026-10-24:** Checkmark is not listed in NMHED's Private Post-Secondary School Directory under any category (authorized, accredited, or exempt), and the school website claims only BBB business accreditation. No educational accreditation or state authorization was found. Ask NMHED's Private Post-Secondary Schools Division whether Checkmark needs authorization or qualifies for an exemption, before marketing the program as an official or accredited school.
  **Decision (2026-11-25):** Still needs an email to NMHED (being drafted).

## [6] Existing tools

- **[6A]** Approve Patch Lab as "one product, two front doors"?
  **Draft:** Yes.
  **Decision (2026-11-25):** Accepted.
  **Update (2026-11-28):** Patch Lab is an integral learning tool and a **Release 1 priority**. In the v5 draft it is in the sidebar Tools and on every lesson Cover and Lab page: the whole card opens it in a new tab, and a side button shows it embedded in the reader. It is embeddable (the site sends no `X-Frame-Options` or CSP `frame-ancestors`). Still to design: the handoff (lesson task in, completion and score back). Provisional.
- **[6B]** Where does the current Patch Lab live? — **Needs you.**
  **Decision (2026-11-25):** Patch Lab lives on Gavin's computer, hosted at https://patch-lab.checkmarkaudio.chatgpt.site/?project=85151a64-b416-4767-a5f5-929156414b7e. CMSA also has `tools/patch-lab`, so confirm which is the source of truth.
  **Update (2026-11-28):** The v5 draft links https://patch-lab.checkmarkaudio.chatgpt.site/. Still **needs Gavin** to confirm that copy is the source of truth.
- **[6C]** Where does the current Website Builder live? — **Needs you.**
  **Decision (2026-11-25):** Location is still unknown.
  **Update (2026-11-28):** The v5 draft has no Website Builder link; ask Bridget before adding one.
- **[6D]** Where does the current Checkmark Accountant live? — **Needs you.**
  **Decision (2026-11-25):** On GitHub at CheckmarkAudio/Checkmark-Accountant (updated January 2026, likely current), with an older CheckmarkAudio/Accountant. Gavin to confirm.
  **Update (2026-11-28):** **Out of the portal for now** (no link, no card in v5). Gavin can still confirm which repo is current for when it returns.

## [7] LinkedIn Learning

- **[7A]** Parked as a footnote idea. Nothing to answer now.
  **Decision (2026-11-25):** Remains parked. Nothing to answer now.

## [8] Labs

- **[8A]** Is the target 24 interactive lessons, one per chapter as in the notes, or the 41 labs that exist as placeholders?
  **Draft:** Both. Each chapter gets one **core lab**, required and tied to that chapter's essential objectives: 24 in all, matching the notes. The other 18 existing labs become **practice labs**, optional, built after the core set. The proposed core labs are listed in the game plan.
  **Decision (2026-11-25):** Accepted.
- **[8B]** Is each lab in the right chapter?
  **Draft:** Keep the current placement. Gavin to flag any that should move.
  **Decision (2026-11-25):** Accepted.
- **[8C]** Should Module 2, Chapter 7 get a lab?
  **Draft:** Yes, a new core lab: "Tracked Audio FX & Automation Lab".
  **Decision (2026-11-25):** Accepted.

## [9] How the portal is built

- **[9A]** Approve the same technology as Dashboard-V3: React, TypeScript, Tailwind, Supabase, Vercel?
  **Draft:** Yes.
  **Decision (2026-11-25):** Accepted. Use the Dashboard-V3 stack for pattern reuse.
- **[9B]** Keep student data in its own Supabase project, separate from the studio dashboard?
  **Draft:** Yes.
  **Decision (2026-11-25):** Accepted.
- **[9C]** OK to plan for a paid Supabase plan?
  **Draft:** Yes. Pro is $25 a month and includes 100 GB of file storage, then about 2 cents per extra GB.
  **Decision (2026-11-25):** Changed. Start on the Supabase free plan with Supabase storage only, keeping file storage behind one module so Cloudflare R2 can be added later if needed. Upgrade to Pro once students enroll.

## [10] Other items

- **[10A]** Home replaces Profile as the landing page, with Profile inside Settings. — **Draft:** Yes.
  **Decision (2026-11-25):** Accepted.
  **Update (2026-11-28):** In v5, Home is the reader's empty state (Continue, Due, Progress, Saved, Patch Lab) inside the viewer-style layout; see [11A].
- **[10B]** Messages and notifications live in the header. — **Draft:** Yes.
  **Decision (2026-11-25):** Accepted.
  **Update (2026-11-28):** In v5 they are in the top bar on phones and in the sidebar (Inbox) on larger screens.
- **[10C]** Move the studio website planning (`CHECKMARK_SCHOOL/11_WEBSITE`) next to `CheckmarkAudio.com`? — **Draft:** Yes.
  **Decision (2026-11-25):** Accepted.
- **[10D]** Archive the original `CHECKMARK_SCHOOL` folder? — **Draft:** Yes, after a quick look through the copy. Archive, do not delete.
  **Decision (2026-11-25):** Accepted.
- **[10E]** Adjust the earth-tone guide so its main color is closer to Checkmark gold? — **Draft:** Yes, before the prototype.
  **Decision (2026-11-25):** Accepted.
  **Update (2026-11-28):** Light mode is the default and the priority. v5 keeps the workbook cream, olive and caramel as the default (Workbook preset) and adds Soft sage, Warm paper and Night gold (the gold-on-dark one) as optional presets; see [11C]. **Needs Gavin/Bridget:** which preset ships as the default.
- **[10F]** Save everything to git. — **Done** on 2026-10-24.
  **Decision (2026-11-25):** No change. Already done on 2026-10-24.

## [11] The v5 clickable draft (decisions 2026-11-28, provisional)

Bridget reviewed the v5 clickable draft and said everything should be made consistent with it. These are provisional until Bridget and Gavin have tried the draft; nothing goes live without Gavin's approval. Full write-up: `concepts/sheet-viewer-portal/CONCEPT.md`.

- **[11A]** Navigation: the portal works like the Checkmark Sheet Music Viewer: a sidebar picks a shelf, a library list shows what is on it, and a reader opens one item and turns its pages (tabs, thumbnails, zoom, focus mode, previous/next).
  **Decision (2026-11-28):** Accepted for now. Replaces the Nov 25 top navigation (Home · Lessons · Checklist · Workspace · Tools).
- **[11B]** A lesson has six pages: Cover, Watch, Read, Test, Lab, Project, with checkpoints in the video and a follow-along test.
  **Decision (2026-11-28):** Accepted for now. **Open (Gavin):** keep all six, or merge some?
- **[11C]** Look: light mode is the default; four color presets (Workbook, Soft sage, Warm paper, Night gold) driven by theme variables, chosen in Settings.
  **Decision (2026-11-28):** Accepted. **Open:** which preset ships as the default, and may students switch?
- **[11D]** Text diet: outside lessons, screens show a title, an icon and one or two words; detail appears on hover, focus or long-press. Inside lessons all detail stays.
  **Decision (2026-11-28):** Accepted. Replaces the older "tooltips only" wording.
- **[11E]** Browse and save: search, filters with counts, sort, saved filters, zoom, and student bookmarks of four kinds (lesson, page, video moment, highlighted passage) grouped into personal collections.
  **Decision (2026-11-28):** Accepted. **Open (Gavin/Bridget):** are bookmarks and collections private to the student, or shareable with the teacher?
- **[11F]** Tools: Patch Lab is prominent (sidebar Tools and every lesson Cover and Lab page; embedded or new tab) and is a **Release 1 priority**. Checkmark Accountant is out of the portal for now.
  **Decision (2026-11-28):** Accepted. See [6A] to [6D]. **Open:** the Patch Lab handoff design; the source of truth ([6B]).
- **[11G]** Art: the website clip-art style (flat champagne-gold monoline gear drawings made with ChatGPT for checkmarkaudio.com), shown on theme-colored plates and recolored to each preset; used on lesson and module covers, the Patch Lab card and empty states. No crude line drawings.
  **Decision (2026-11-28):** Accepted. **Open:** commission more matching art (more lesson subjects), or use only what exists?
- **[11H]** Phone layout, copied from the Checkmark Workspace app: swipe-snap panes (sidebar, list, reader) with the next pane peeking in, a fixed bottom tab bar (students: Library, Saved, Patch Lab, More; teachers: Attention, Grade, Roster, More), a top bar (palette, messages, notifications, avatar) and a "Go to a page" search.
  **Decision (2026-11-28):** Accepted. **Open:** is that tab set right?
- **[11I]** Videos and Read: where do videos live (YouTube unlisted, Vimeo, Cloudflare Stream or R2), who records them, and should Read embed real sheet music from the Sheet Music Viewer (PDF.js) or link out? How do video-checkpoint answers count: practice only, or part of the test score?
  **Decision (2026-11-28):** Not decided. **Needs Gavin.**

## Details to settle during the prototype review

These are implementation questions identified while reconciling the recorded decisions, not changes to Bridget's November 25 answers.

- **Grading weights:** How do best concrete-work scores and creative objective levels combine? Keep final module percentage and letter pending until agreed.
- **Creative A criteria:** Reconcile the expectation that care and use of taught tools should earn an A with the recorded objective conversion of Meets = 85. Gavin needs observable rubric criteria; do not invent an automatic A rule.
- **Retake flag:** Does “about 3 retakes” mean the third retake after the first attempt, or three attempts total? Define the threshold before automating it.
- **Attendance calculation:** The recorded minimum is 90% across 48 classes and is also a module passing condition. Define the denominator at each module end, rounding, Late/Excused treatment, and makeup credit before calculating passage.
- **Escalation windows:** Define whether the two missed classes for a check-in are cumulative or within a period, how a plan closes, and how probation interacts with teacher unlock overrides. Keep the four recorded steps.
- **Care and intention objectives:** Add one essential objective per module after Gavin defines evidence and approves placement. The existing 83 objectives / 51 essential remain unchanged for now.
- **Prototype versus production:** Demonstrate navigation, submissions, feedback and pacing using resettable sample data. Real authentication, persistent uploads, access controls and automatic alerts require separate implementation and verification. The v5 draft keeps bookmarks, collections, saved filters and the theme in the browser only; production stores them per student.
- **Patch Lab handoff:** Design how the Lab page passes the lesson's task to Patch Lab and how Patch Lab reports completion and score back (kept clean for a later LTI-style hookup).
- **v5 questions for Gavin:** the open items in [11B], [11C], [11E], [11G], [11H] and [11I].

Author: Codex (OpenAI; GPT-6)
Task: Reconcile the workbook and student prototype handoff with the November 25 decisions.
Date: 2026-11-25
Status: Implemented documentation update; decisions remain provisional for prototype review. Not committed or pushed.
Scope: Preserved all incoming decisions; added the implementation questions above. Bridget identifies the prior work as work with Grok (xAI); exact Grok model and original entry authorship are not recorded.
Checks: Read the existing decisions, objectives, policy placeholders and portal plans.
Remains: Bridget/Gavin answers; implementation and review. Historical pricing, tool links and regulatory research were not reverified in this documentation pass.

Author: Grok Bot (for Bridget)
Task: Align the open questions with the v5 clickable draft (Bridget, 2026-11-28).
Date: 2026-11-28
Status: Documentation update; the 2026-11-28 decisions are provisional until Bridget and Gavin have tried the v5 draft. Committed on branch `concepts/sheet-viewer-portal` only; not merged to main.
Scope: Added the 2026-11-28 updates to [6A] to [6D], [10A], [10B] and [10E], added section [11], extended the details list, and added this Log section (see also CHANGELOG.md and docs/TOMORROW.md). All 2026-11-25 decisions are unchanged.
