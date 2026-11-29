# Checkmark School of Audio — Student Portal: Build Handoff

*Written 2026-11-25 for Bridget Reinhard to give to ChatGPT; **updated 2026-11-28 so the v5 clickable draft is the source of truth for the design** (see section 0A). Self-contained: you do not need any other file to act on this. The v5 draft (live link and source folder in 0A) is a design reference with sample data, not production code. The Nov 25 prototype (`cmsa-portal-prototype-source.zip`, old link `cmsa-portal-d81461cfb88a1fcc`) is **superseded**; keep it only for its data shapes and pacing/grading logic.*

**Status key used throughout:** ✅ decided (2026-11-25 or 2026-11-28, **provisional** until tested) · 🟡 proposed by the writer of this doc (not a decision) · ❓ open / unknown · 🚫 not built in the prototype.

---

## 0. PASTE THIS FIRST

> You are the lead engineer and technical partner for **Checkmark School of Audio's student portal**. I am Bridget (non-engineer, project owner). The teacher and approver is **Gavin Hammond**; **nothing goes live without Gavin's approval**.
>
> Read the whole handoff document below before writing any code. It contains the project summary, stack, decisions (all provisional), unresolved questions, a proposed database schema with Row Level Security, the screens, the design system, a phased plan, a first-sprint checklist with acceptance criteria, and working rules.
>
> How to use it:
> 1. Treat ✅ items as the current plan, ❓ items as unanswered (ask me, don't guess), 🟡 items as proposals you may improve (tell me when you change one), and 🚫 as not yet designed.
> 2. **The v5 clickable draft (section 0A) is the design source of truth**: copy its navigation, screens, wording, colors, art and phone layout. It is **sample-data-only and has no backend**, so build the real thing on Supabase. The older Nov 25 prototype is superseded; where section 5 or 6 below disagree with 0A, **0A wins**.
> 3. Start by replying with: (a) a 10-line summary of what you understood, (b) the questions you need answered before Sprint 1, and (c) your plan for Sprint 1. **Then wait for my go-ahead.**
> 4. Keep changes small, one pull-request-sized step at a time, explain each in plain English, and never put secrets (keys, passwords, service-role tokens) in code, chat, or git.

---

## 0A. DESIGN UPDATE (2026-11-28): the v5 viewer-style draft is the source of truth

Bridget reviewed the v5 clickable draft on 2026-11-28 and said to make everything consistent with it. These are **provisional design decisions** (✅ = shown in the draft and accepted by Bridget for now; Gavin still approves before anything goes live). This section **supersedes the Nov 25 prototype's layout, navigation, tools, color, art and phone behavior**. The Nov 25 decisions about pacing, grading, submissions, messaging, the 12-month program and the schema are **unchanged**.

### 0A.1 Links and where the files are

| What | Where |
| --- | --- |
| **v5 clickable draft (open and click around; phone or computer)** | https://cmsa-viewer-portal-157027e1b057.deed.page/ |
| v5 source, docs, screenshots, art | GitHub repo `CheckmarkAudio/CMSA`, branch `concepts/sheet-viewer-portal`, folder `concepts/sheet-viewer-portal/` (`source/` = React + TypeScript + Tailwind + Vite, `site/` = built offline copy, `CONCEPT.md` = the design write-up, `screenshots/`, `assets-art/`). Run `npm ci && npm run build` in `source/`. |
| Patch Lab (live tool) | https://patch-lab.checkmarkaudio.chatgpt.site/ |
| Old Nov 25 prototype (**superseded**) | https://cmsa-portal-d81461cfb88a1fcc.deed.page/ now shows a "moved" page pointing to the v5 link. |

### 0A.2 Viewer-style navigation (the big change)
The whole portal works like the **Checkmark Sheet Music Viewer**: a **sidebar** picks a shelf, a **library list** shows what is on it, and a **reader** opens one item and turns its pages. This replaces the Nov 25 top-nav (Home · Lessons · Checklist · Workspace · Tools) and its separate pages.
- **Student sidebar:** Library (Lessons · Due · Videos · Tests), **Tools** (Patch Lab), **Modules 1-3**, **Saved** (All saved · Recent · your collections · saved filters), then Inbox, Settings, About. A role switch (Student / Teacher) and "View as" exist only for review.
- **Library list:** search, facet chips with counts (Status · Module · To do · Saved), sort (Curriculum, A to Z, Recent, Saved first), select several lessons to save or add to a collection, saved filters.
- **Reader:** tabs for open lessons (pin, close others, close all), a page toolbar with "2 / 6", thumbnails, zoom − / Fit / + (keys `+` `-` `0`), fit page / width / custom, single or continuous pages, **focus mode (F)**, ← → to turn pages, previous / next lesson footer.
- **Home** is the reader's empty state: Continue card, Due, Progress, Saved, and a big Patch Lab card. Clicking a module opens a **module cover** with its eight lessons.
- **Teacher side, same format:** sidebar Attention · Grade · Roster, Tools, Lessons by module. A student opens in the reader with five pages (Overview, Work, Grade, Classes, Notes); a lesson opens as a student preview plus a teacher-only Class page.

### 0A.3 A lesson is a "score" with six pages
1. **Cover** (title, weeks, objectives incl. the care objective, the two classes, status; each card opens its page; **Patch Lab card**; themed clip-art plate). 2. **Watch** (player, parts list, clickable transcript, captions, speed, **checkpoints** that pause and ask a question, video-moment markers). 3. **Read** (notes as a paper page; select text to save a highlight; "Watch this part" links). 4. **Test** (follow-along: each question links to its video timestamp; graded at once; retakes allowed, best score counts). 5. **Lab** (core lab step by step, **Patch Lab card**; graded when every step is done). 6. **Project** (submit file + reflection; feedback by objective Not yet / Meets / Exceeds; resubmit). Locked chapters show only the cover and the open date; a held chapter shows a short note. *Open question: keep six pages or merge some?*

### 0A.4 The text-diet / hover rule (required)
- **Outside lessons** (sidebar, lists, headers, cards, dashboards, teacher screens) show **a title, an icon and a one- or two-word label**. No helper sentences or meta lines.
- **Detail moves into reveals:** hover or keyboard focus shows a small card; on touch, **press and hold** or tap the small (i) dot; **Esc** closes it; screen readers get the same text.
- **Inside lessons** (Cover, Watch, Read, Test, Lab, Project, and assignment/test bodies) **all detail text stays**.
- Rule of thumb: if a sentence explains the screen instead of being lesson content, it becomes a tooltip. This replaces the older "tooltips via `title`" wording in section 6.1.

### 0A.5 Color presets, light by default
- Colors are **CSS variables switched by `data-theme`** on the root element (a new preset is one CSS block plus one list entry). The choice is remembered per device (later: per student in the profile).
- Presets: **Workbook** (default light: cream, olive, caramel, sage #E4E8DC, canvas #F7F3EE), **Soft sage**, **Warm paper**, **Night gold** (the Sheet Music Viewer's dark and gold, optional). Switch in **Settings** (and the palette button on phones). This replaces "Appearance: Light, Dark disabled".
- **Light mode is the priority**; the Workbook tokens in section 6.2 remain the default values. Keep every color behind variables.
- **Art plates are themed** (not black slabs): each plate uses `--art-plate`, `--art-plate-2`, `--art-hill`, `--art-ink`, `--art-rim`, `--art-screw`, so every preset gets a matching wash; Night gold stays dark with gold ink.

### 0A.6 Browse, zoom and save (students)
- **Bookmarks, four kinds:** a whole **lesson** (star), a **page**, a **video moment** (playhead time, marker on the timeline), and a **highlighted passage** in Read. Clicking a saved item jumps to the exact page, time or passage (deep links such as `?t=` and `?hl=`).
- **Collections:** students group bookmarks into personal collections (rename, reorder, delete). **Saved** area in the sidebar with filters by type, module and collection.
- **Saved filters**, **recent lessons** and **view preferences** (zoom, fit, single/continuous, thumbnails) are kept too.
- In the draft all of this is in `localStorage`. In production store it **per student** (suggested tables: `bookmarks` with kind, chapter, page, time, text range; `collections` and `collection_items`; `saved_filters`; `user_prefs`) with RLS so only the student can read them. *Open question: private to the student, or shareable with the teacher?*

### 0A.7 Tools: Patch Lab is a Release 1 priority
- **Patch Lab** is an integral learning tool and goes in **as early as possible (Release 1)**, not Release 3 (this overrides the Release 3 line in 7.1 and the Nov 25 handoff text).
- Where: **sidebar Tools** (student and teacher) and a **large card on every lesson Cover and Lab page**. The whole card opens it in a **new tab**; a side button shows it **embedded** in the reader (iframe, with an "Open in new tab" fallback). Checked 2026-11-28: the Patch Lab site sends no `X-Frame-Options` or CSP `frame-ancestors`, so embedding works; if the host adds them later, the new-tab card still works.
- Next step (not built): the Lab page launches Patch Lab with the lesson's patch task, and Patch Lab reports completion and score back (the handshake in 3.6, kept clean for a later LTI-style hookup).
- **Checkmark Accountant is out** of the portal for now (no link, no card). The Website Builder link is not in v5; ask Bridget before adding it back.
- *Open question:* is the ChatGPT Sites copy of Patch Lab the source of truth, or the repo copy at `tools/patch-lab` (workbook item 6B)?
- *Note:* the one console 401 seen while Patch Lab is embedded comes from the embedded site's own sub-resource, not the portal.

### 0A.8 Art: the website clip-art style, on themed plates
- Use the **same illustrations made with ChatGPT for checkmarkaudio.com**, not new line drawings (Bridget disliked the Workspace app's crude line drawings).
- Style: flat **monoline** drawing, champagne gold #DDC18D on near-black #080909 on the website; one stroke weight, no gradients, shading or perspective; front-on studio gear (rounded rectangles, knobs, tiny screws); one object per image with generous space; a black-ink-on-cream variant (headphones).
- In the portal each image sits on a **theme-colored plate** (sage/cream wash with a soft watercolor-hill tint in light presets; dark with gold at night) and is **recolored to the theme's ink** with an SVG filter, so one transparent PNG works in every preset.
- Used on: **lesson covers** (one icon per lesson, mapping table in `CONCEPT.md`), **module covers**, the Home Continue card, the **Patch Lab card** (patchbay), and **empty states** ("No match" = patchbay cable; "Nothing saved yet" = ink headphones).
- Sources: `CheckmarkAudio.com` repo `MEDIA/ARTWORK/*.png` and eight clip-art sheets in `ARCHIVE/.../audio-clip-art-2026-09-09/`; 72 extracted icons are in `concepts/sheet-viewer-portal/assets-art/clip-art-library/`. *Open question:* commission more matching sheets (more lesson subjects)? Several lessons share similar rack-unit art today.

### 0A.9 Phone layout (copies the Checkmark Workspace app)
- On a phone the three columns stay side by side as **horizontal scroll-snap panes**: sidebar (about 78% wide), library list (about 88%), reader (full width). The **next pane peeks in** from the right edge; swipe to reach it. Opening a lesson slides to the reader.
- **Top bar:** logo, a **"Go to a page"** search (lessons, pages, and students for teachers), palette, messages, notifications, avatar.
- **Fixed bottom tab bar:** students **Library · Saved · Patch Lab · More**; teachers **Attention · Grade · Roster · More** (More slides back to the sidebar).
- *Open question:* is that tab set right?

### 0A.10 What is sample or not built in v5
Videos, transcripts, checkpoint and test questions are generated from the objectives (Gavin records and writes the real ones); lesson notes text and sheet images; interactive labs (Patch Lab is the live exception); pinned audio comments, take attendance, audio playback; messaging and notifications are stubs. Real auth, storage, email and automatic pacing are still to be built (see 5.4).

### 0A.11 New open questions from the v5 draft (for Gavin; also in `docs/open-questions.md` and the workbook)
1. Six lesson pages, or merge some? 2. Checkpoint answers: practice only, or part of the test score? 3. Where do videos live (YouTube unlisted, Vimeo, Cloudflare Stream or R2) and who records them? 4. Should Read embed real sheet music from the Sheet Music Viewer (PDF.js) or link out? 5. Which preset ships as default, and may students switch? 6. Are bookmarks and collections private or shareable with the teacher? 7. Phone tab set right? 8. More matching clip art, or only the existing website art? 9. Is the ChatGPT Sites Patch Lab the source of truth? 10. Patch Lab handshake design (task in, completion and score out).

---

## Contents

0A. [**Design update: the v5 viewer-style draft (source of truth)**](#0a-design-update-2026-11-28-the-v5-viewer-style-draft-is-the-source-of-truth)
1. [Project summary](#1-project-summary)
2. [Stack and hosting](#2-stack-and-hosting)
3. [Decisions (provisional) and open questions](#3-decisions-provisional-and-open-questions)
4. [Proposed Supabase schema and RLS](#4-proposed-supabase-schema-and-row-level-security)
5. [Screens and routes](#5-screens-and-routes)
6. [Design system](#6-design-system)
7. [Phased build plan, first sprint, acceptance criteria](#7-phased-build-plan-first-sprint-and-acceptance-criteria)
8. [Working rules for ChatGPT](#8-working-rules-for-chatgpt)
- [Appendix A: What the prototype contains](#appendix-a-what-the-prototype-contains)
- [Appendix B: Where the facts came from](#appendix-b-where-the-facts-came-from)
- [Log (28 November 2026)](#log--28-november-2026)

---

## 1. Project summary

- **What:** a login-protected web portal for **Checkmark School of Audio** (New Mexico). Students follow a guided path, submit work, get feedback and grades; teachers see who needs attention, grade, and track attendance.
- **Program shape:** **12 months · 3 modules · 24 chapters · 48 classes.**
  - Module = 4-month block (3 total): 1 *Music Production & Creative Sound Design*, 2 *Studio Recording & Audio Engineering*, 3 *Mixing, Mastering & Delivery*.
  - Chapter = 2-week unit, the "lesson" that unlocks (8 per module).
  - Class = one 4-hour in-person session (2 per chapter).
  - Lab = interactive page in a chapter: **24 core labs** (one required per chapter) + **18 optional practice labs** (the 41 existing lab pages are placeholders; 23 are reused as core labs, 1 new core lab "Tracked Audio FX & Automation Lab" for Module 2 Ch 7).
- **Students:** adults today. No minors are enrolled; the portal is built "minor-friendly by default" (see §3.5).
- **People/roles:** Student · Teacher (Gavin Hammond is the teacher in the prototype) · Admin.
- **Approval:** **Gavin approves changes before anything goes live.** Bridget runs the build.
- **Guiding rule:** *everything a student does is tied to a learning objective*, so progress, grades and reports all come from the same records.
- **Purpose:** measurable and trackable learning; a more official program; reports usable for ratings/grants; eventually sell tools such as Patch Lab to other schools.
- **Where the project is:** planning/content phase; **no portal code exists yet** (only the prototype). Objectives are drafted (83 objectives, 51 essential, awaiting Gavin's review). Rubrics, assignments and chapter plans are not written yet (content is the real critical path, more than code).
- **Do not claim** the school is accredited or state-approved. As of 2026-10-24, Checkmark was not found in New Mexico HED's private post-secondary directory (authorized, accredited, or exempt). Bridget is emailing NMHED. ❓
- **Calendar assumption in the prototype:** "today" is fixed at **Wed 2026-11-25** so sample data lines up.

---

## 2. Stack and hosting

| Layer | Choice | Status |
| --- | --- | --- |
| Front end | **React + TypeScript + Tailwind** | ✅ |
| Back end | **Supabase** (Auth, Postgres, Storage, Realtime) | ✅ |
| Hosting | **Vercel** | ✅ |
| Pattern source | Match **Dashboard-V3** (`github.com/CheckmarkAudio/Dashboard-V3`), the studio's existing dashboard built on the same stack ("forked from Intern-Dashboard-V2") | ✅ |
| Supabase project | **A separate project** from the studio dashboard (student records kept apart from studio business data) | ✅ |
| Plan | Start on the **Supabase free plan, Supabase Storage only**. **Upgrade to Pro once students enroll.** | ✅ |
| File storage | Keep **all file storage behind one module** (e.g. `src/lib/storage.ts`) so **Cloudflare R2 can be added later** without touching screens | ✅ |
| Email | Reminder/notification email. The game plan lists **Resend** (free to 3,000 emails/month); the structure doc says "service to be chosen" | 🟡 |
| Build tool | Prototype uses Vite + React Router (HashRouter). Production router/build choice should follow what Dashboard-V3 does | ❓ |

**Important limits to design around**
- Free plan caps uploads at **50 MB per file**; the decided limit is **2 GB per file** (audio projects/Ableton zips). So the free plan is fine for building and testing, but **real students need Pro (or R2) first**. Pro was quoted at $25/month with 100 GB included, then about 2¢ per extra GB (prices from public pages, October 2026; confirm before signing up).
- Uploads should be **resumable** (a large zip should continue where it stopped).
- Estimated running cost in the game plan: about **$45–65/month** to start (Supabase Pro, Vercel Pro, email, domain). Confirm prices.

**Dashboard-V3 note:** the writer of this document could see only the repo's title and description, **not its code**. ChatGPT should ask Bridget for access (or a folder listing and a few key files: auth, layout, data-fetching, Supabase client, migration setup) before copying its patterns. ❓

**Secrets:** never commit Supabase service-role keys, `.env` files, or tokens. Use Vercel/Supabase environment variables; commit only a `.env.example` with variable names.

---

## 3. Decisions (provisional) and open questions

All decisions below were recorded on **2026-11-25 with Bridget** and are **provisional until tested in the prototype/with Gavin**. Question IDs (like `1E`) refer to Bridget's `open-questions.md` and are kept so she can cross-check.

### 3.1 Pacing and unlocking ✅

- **1A** Pacing is tracked **per student** (each has their own calendar and holds), not per class.
- **1B** A missed class does **not** change the calendar. The student still owes the work; the teacher can give more time with a **catch-up date**.
- **1C** "Up to date" means the work is **submitted**, even if not graded. A student is never held back by the teacher's grading backlog.
- **1D** When a chapter is **held**, the teacher picks one of three: **Open anyway · Hold until the work is in · Set a catch-up date.**
- **Calendar:** one chapter unlocks **every 2 weeks** from the student's start date. If all work for the previous chapter is submitted, the next opens automatically; otherwise it is **held** and the teacher is asked to decide; the student is told what is missing.
- **Every hold and every teacher override is recorded** (so pace can be reported and the baseline adjusted later).
- **1E Pacing guardrail (new 2026-11-25):**
  - **90% attendance minimum** across the 48 classes (shown on student Home and teacher roster).
  - **Only one open catch-up at a time, max 2 weeks.**
  - Escalation ladder:

| Step | Name | Trigger | What happens |
| --- | --- | --- | --- |
| 0 | On pace | Attending and submitting on time | Nothing |
| 1 | **Nudge** | 1 missed class or 1 late submission | Automatic reminder to student + flag for teacher |
| 2 | **Check-in** | 2 misses or 2 weeks behind | Teacher meeting + written catch-up plan |
| 3 | **Probation** | 3 misses in a module or 4 weeks behind | Cannot advance to the next chapter until the plan is done; **admin notified** |
| 4 | **Decision** | If that still does not work | Formal deferral (see 5M) or withdrawal |

  - **Meeting the attendance minimum is required to pass a module.**
  - ❓ Not defined anywhere: what exactly counts as "late" (grace period), whether Late attendance counts as attended (the prototype counts Late as attended and only Absent as missed; Excused is not counted as a miss in the prototype), and whether Step 3's "cannot advance" is enforced by the system or by the teacher. Ask Bridget/Gavin.

### 3.2 Grading ✅ (weighting still open)

**Two tracks:**

| Track | Applies to | How it works |
| --- | --- | --- |
| **(a) Concrete work** | Quizzes, workshops, lab walkthroughs with concrete answers | **Graded right away.** Students **may retake** for a better grade; **best score counts**; **every attempt is logged** for the teacher; the portal **flags a student after about 3 retakes** (prototype: flag when retakes ≥ 3, where retakes = attempts after the first) |
| **(b) Creative projects** (e.g. songs) | Projects submitted in rounds | **Not yet / Meets / Exceeds** rubric per learning objective, with feedback; **no letter on individual work**; revise and resubmit; **one grade at the end of the module.** Real effort plus using the taught tools should expect an **A** |

- **Scale (2A, 2B):** **A 90–100, B 80–89, C 70–79, D 60–69, F below 60. No plus/minus.**
- **2D objective scoring:** Not yet = **0**, Meets = **85**, Exceeds = **100**. Module percentage = average of the objectives' *final* levels (the prototype averages only assessed objectives for its "preview"). A student who meets everything earns a B; exceeding raises it toward A.
- **❓ How track (a) and track (b) are weighted together is NOT decided.** Do not hard-code a weighting. 🟡 Suggestion: store both inputs separately, compute and display both on the teacher's end-of-module screen, and make the combining formula one clearly named function/setting Gavin can change.
- **2G Passing a module** = every **essential** objective at **Meets or above** AND the 90% attendance minimum (1E). (Not a percentage threshold.)
- **Care & intention:** each module has an essential objective **"Brings care and intention to the work"** (ids `1.C`, `2.C`, `3.C` in the prototype) plus a required **short reflection with every submission** (2–3 sentences: *what were you going for? what would you change?*).
- **2H Resubmissions:** up to **2 resubmissions within 2 weeks of feedback**; **final projects get 1**; the teacher can extend either. (Prototype: 14-day window, `resubsLeft` counter.)
- **End of module:** the letter and percentage are calculated and shown to the teacher **to review and confirm**.
- Students see **objectives met** (e.g. "6 of 17 essential met"), not a running average.

### 3.3 Submissions ✅

- **4A** Students must run Ableton **"Collect All and Save"** before zipping a project (portal reminds them; zip submissions require a checkbox confirming it).
- **4B/4C** Each assignment states the **file types** it accepts; other types are **rejected at upload** with a plain message saying what is accepted. Formats: full Ableton project `.zip`; stems `.wav`; audio `.wav`/`.mp3`. (Prototype also uses `.pdf` and `.png` for some non-audio evidence — 🟡 confirm.)
- **4D** Max **2 GB per file** to start (adjustable).
- One submission, two doors: submitting from Checklist, a chapter page, or Workspace creates the **same record**.
- Lifecycle: assigned → submitted → reviewed (feedback, levels) → complete; resubmission allowed.

### 3.4 Teacher portal ✅ (all "accepted, provisional until seen in the prototype")

- **5A** Needs-attention list on teacher Home (**plus** retake flags and 1E pacing warnings).
- **5B** One page per student with **private teacher notes** (students never see them).
- **5C** Grading screen: submission + rubric + feedback + built-in audio player.
- **5D** Comments pinned to a moment in the audio — **Release 2** (the standout feature).
- **5E** Gradebook · **5F** Objectives view · **5G** Attendance for each of the 48 classes — Release 1.
- **5H** Fuller annotated lessons (teacher's edition) — content filled over time, starting with Module 1.
- **5I** Preview as student — Release 2 · **5J** Announcements (via the wall) · **5K** Graduate outcomes — later, with reporting.
- **5L** Teachers see **only their own students**; admins see everyone.
- **5M "Deferred"** = a student may pause up to **180 days in any 12 months**; place held; calendar shifts by the days away; resumes at the start of the chapter they stopped in. Past 180 days → **Withdrawn**, may re-enroll at the start of a module.
- Roster: **Active first**, tabs for Completed / Deferred / Withdrawn; past students show final grade and passed/failed; full contact info for teachers.

### 3.5 Messaging and student safety ✅

- **No private student-to-student messaging.** Students talk to each other only on **one shared discussion wall** (all enrolled students + teachers; teachers see everything and can remove posts) (3A, 3B).
- **Teacher ↔ student messages are on the record** and readable by an admin; nothing is deleted from the record (3C).
- Students can **report** a post/message.
- Other students see only **name, optional picture, areas of interest**; contact details visible to teachers/admins only (3D).
- **Date of birth** and a **parent/guardian contact** are recorded at enrollment (3E).
- Nothing is public: no profile, post or student work visible outside the portal.
- **3F** Full plan for enrolling minors (consent, parent access, photo permissions, applicable law; lawyer review) is **parked until a minor applies**.

### 3.6 Navigation and other decisions ✅

- **Navigation (updated 2026-11-28, see 0A.2):** sidebar + library list + reader, like the Sheet Music Viewer. *(The Nov 25 top nav Home · Lessons · Checklist · Workspace · Tools is superseded.)* Home is the landing view; Profile lives inside **Settings** (10A). **Messages and notifications live in the top bar** (10B; header icons on phones).
- Labs: 24 core (one per chapter, required, tied to essential objectives) + 18 optional practice labs built later (8A–8C). Labs are standalone pages that plug into the portal with a **handshake**: the portal tells the lab who the student is; the lab reports completion and score back.
- **Patch Lab = "one product, two front doors"** (6A): embedded in the portal (no second login) and sellable alone to other schools; handshake kept clean so LTI could be added later. **Release 1 priority (2026-11-28, see 0A.7).**
- Website Builder: separate product; the portal **links** to it (not shown in v5; ask before adding). **Checkmark Accountant: out of the portal for now (2026-11-28).**
- Program length **12 months** (the school website and course guide still say 6 months and need updating).

### 3.7 Open questions still unresolved ❓

| # | Question | Notes |
| --- | --- | --- |
| 1 | **Weighting of concrete-work track vs creative-project track** in the module grade | Decide with Gavin (see 3.2) |
| 2 | **5N: does Checkmark need state authorization / exemption?** | Bridget is emailing NMHED Private Post-Secondary Schools Division. Pilot enrollment may wait on the answer |
| 3 | **Website Builder: where does the current version live?** (6C) | Unknown |
| 4 | **Patch Lab source of truth** (6B) | Lives on Gavin's computer, hosted at `https://patch-lab.checkmarkaudio.chatgpt.site/?project=85151a64-b416-4767-a5f5-929156414b7e`; the CMSA repo also has `tools/patch-lab`. Confirm which is current |
| 5 | **Checkmark Accountant source** (6D) | GitHub `CheckmarkAudio/Checkmark-Accountant` (updated Jan 2026, likely current); older `CheckmarkAudio/Accountant`. Gavin to confirm |
| 6 | **Dashboard-V3 access / patterns** | Need repo access or key files |
| 7 | **Where does portal code live?** | The GitHub repo `CheckmarkAudio/CMSA` exists (curriculum, brand, docs); at last check nothing was pushed. Decide: new repo vs. `portal/` folder in CMSA |
| 8 | **Which assignment types count toward "up to date"?** | Prototype treats all of a chapter's assignments (quiz, core lab, project) as required |
| 9 | **Definitions inside 1E** (late grace period; Late/Excused counting; whether Step 3 blocks advancement automatically) | See 3.1 |
| 10 | **"Students behind" threshold** (prototype lists teacher alerts from overdue work/missed classes; the UI doc suggested "no visit for 7 days") | Draft only |
| 11 | **Voice/video feedback** timing | Draft: Release 2; text + pinned comments first |
| 12 | **Personal to-dos** location | Draft: in Checklist, marked personal (prototype does this) |
| 13 | **Show typical feedback turnaround to students?** | Draft: yes, as a typical time, not a promise |
| 14 | **Dark mode** | **Superseded 2026-11-28:** v5 ships four presets (Workbook light default, Soft sage, Warm paper, Night gold). Open: which is the default and whether students can switch (0A.5) |
| 15 | **LinkedIn Learning** (7A) | Parked; nothing to do |
| 16 | **Policies** (tuition, refund, cancellation, attendance, late work, conduct, student handbook) | Placeholders only; portal copy that references them must not invent terms |
| 17 | **Content**: rubrics, assignments, chapter plans, annotated lessons; Gavin's review of the 83 objectives | Content is written a module ahead of students |
| 18 | **Email service** (Resend proposed) and **video hosting** (Release 3) | Not approved |
| 19 | **Reds in the design** are being reconsidered by Bridget (see §6) | Feedback coming |
| 20 | **"Still needs some changes" to the prototype** | **Resolved by v5 (2026-11-28):** the viewer-style draft is the design; Bridget will send further updates later. The new questions are in 0A.11 |

---

## 4. Proposed Supabase schema and Row Level Security

🟡 **This whole section is a proposal** derived from Bridget's "what the portal stores" list and the prototype's data shapes. Improve it, but tell Bridget what you changed and why. Use Supabase migrations (SQL files in git). Enable **RLS on every table**.

### 4.1 Conventions

- UUID primary keys (`gen_random_uuid()`), `created_at timestamptz default now()`, `updated_at` where edited.
- Enums as Postgres enums or `check` constraints.
- Curriculum rows have **stable text ids** (objective ids like `1.4.1` must **never change** once approved: assignments, rubrics and labs point to them).
- Dates that drive pacing are `date`; times are `timestamptz`.
- Never hard-delete records that must stay "on the record" (messages, grades, attendance); soft-delete with `removed_at`/`removed_by`.

### 4.2 Tables

**People**

| Table | Key columns | Notes |
| --- | --- | --- |
| `profiles` | `id` (= `auth.users.id`), `role` (`student`\|`teacher`\|`admin`), `full_name`, `first_name`, `avatar_url`, `about`, `interests text[]` | Public-to-classmates fields only |
| `contact_details` | `profile_id` (PK, FK), `email`, `phone`, `dob`, `guardian_contact` | **Separate table** so classmates can never read it (teacher/admin/self only) |
| `cohorts` | `id`, `name`, `start_date` | |
| `enrollments` | `id`, `student_id` → profiles, `cohort_id`, `teacher_id` → profiles, `start_date`, `status` (`active`\|`completed`\|`deferred`\|`withdrawn`), `calendar_shift_days int default 0`, `final_grade_letter`, `passed bool` | The unit pacing hangs off. `teacher_id` drives "teachers see only their own students" |
| `deferrals` | `id`, `enrollment_id`, `from_date`, `to_date`, `reason`, `days_used` | 180 days in any 12 months |

**Curriculum** (admin-written, read by everyone signed in; seeded from the prototype's `curriculum.json`)

| Table | Key columns |
| --- | --- |
| `modules` | `id`, `n` (1–3), `title`, `short_title`, `goal`, `final_project` |
| `chapters` | `id`, `k` (1–24), `module_id`, `c` (1–8 within module), `title`, `phase`, `weeks` (e.g. "Weeks 7-8"), `evidence` |
| `classes` | `n` (1–48), `chapter_id`, `title`, `blurb` |
| `objectives` | `id text pk` (e.g. `1.4.1`, `1.C`), `module_id`, `chapter_id null` (null for care objective), `text`, `essential bool`, `is_care bool` |
| `labs` | `id`, `chapter_id`, `title`, `kind` (`core`\|`practice`), `url_or_slug`, `status` (`placeholder`\|`built`) |
| `assignments` | `id`, `chapter_id`, `kind` (`quiz`\|`walkthrough`\|`project`), `title`, `blurb`, `due_offset_days`, `accepted_file_types text[]`, `is_module_final bool` |
| `assignment_objectives` | `assignment_id`, `objective_id` |
| `chapter_files` | `id`, `chapter_id`, `name`, `storage_path`, `kind` (`template`\|`session`) |
| `resources` | `id`, `category` (`plugins`\|`gear`\|`video`\|`linkedin`\|`dictionary`), `name`, `url`, `note` |
| `dictionary_terms` | `term`, `definition` |

Track is derived from `kind`: `quiz` and `walkthrough` = concrete; `project` = creative.

**Pacing**

| Table | Key columns | Notes |
| --- | --- | --- |
| `chapter_states` | `enrollment_id`, `chapter_id`, `state` (`locked`\|`current`\|`held`\|`completed`), `opened_at` | Derived/maintained by a server function, not by the browser |
| `holds` | `id`, `enrollment_id`, `chapter_id`, `created_at`, `decision` (`open`\|`hold`\|`catchup`\|null), `decided_by`, `decided_at`, `catchup_due date null`, `released_at` | **Every hold and override recorded**. Check: `catchup_due <= decided_at::date + 14` |
| `catchups` | `id`, `enrollment_id`, `chapter_id`, `for_assignment_id`, `set_on`, `due_date`, `closed_at` | **Partial unique index**: one row per enrollment where `closed_at is null` (one open catch-up at a time) |
| `attendance` | `enrollment_id`, `class_n`, `status` (`present`\|`late`\|`absent`\|`excused`), `note`, `taken_by`, `taken_at` | PK (`enrollment_id`, `class_n`) |
| `pace_events` | `id`, `enrollment_id`, `step` (1–4), `reason`, `plan_text`, `created_at`, `resolved_at`, `admin_notified_at` | Escalation ladder 1E |

**Work and grading**

| Table | Key columns | Notes |
| --- | --- | --- |
| `submissions` | `id`, `enrollment_id`, `assignment_id`, `round` (1–3), `submitted_at`, `reflection_going_for`, `reflection_change`, `note_to_teacher`, `status` (`submitted`\|`returned`\|`done`) | Unique (`enrollment_id`,`assignment_id`,`round`). Reflection required for projects |
| `submission_files` | `id`, `submission_id`, `storage_path`, `filename`, `size_bytes`, `mime` | |
| `reviews` | `id`, `submission_id`, `reviewed_by`, `overall_feedback`, `returned_at` | Voice/video later |
| `review_levels` | `review_id`, `objective_id`, `level` (`not_yet`\|`meets`\|`exceeds`), `comment` | |
| `audio_comments` | `id`, `submission_file_id`, `author_id`, `at_seconds`, `body`, `resolved bool` | 🚫 Release 2 |
| `quiz_attempts` | `id`, `enrollment_id`, `assignment_id`, `attempt_no`, `score 0–100`, `taken_at` | **Every attempt logged**; best score counts |
| `lab_completions` | `enrollment_id`, `assignment_id`, `steps_done`, `completed_at`, `score` | Written via the lab handshake |
| `module_grades` | `enrollment_id`, `module_id`, `percent`, `letter`, `passed`, `confirmed_by`, `confirmed_at` | Teacher reviews/confirms; formula in one function (weighting ❓) |
| `teacher_notes` | `id`, `enrollment_id`, `author_id`, `body`, `created_at` | **Teacher/admin only** |

**Communication**

| Table | Key columns | Notes |
| --- | --- | --- |
| `message_threads` | `id`, `student_id`, `teacher_id` | One per student–teacher pair |
| `messages` | `id`, `thread_id`, `sender_id`, `body`, `created_at` | **Append-only; never deleted** (on the record) |
| `wall_posts` | `id`, `author_id`, `body`, `parent_id null`, `is_announcement bool`, `removed_at`, `removed_by` | One wall for all students |
| `reports` | `id`, `reporter_id`, `target_type`, `target_id`, `created_at`, `handled_at` | |
| `notifications` | `id`, `user_id`, `type`, `title`, `link`, `read_at`, `created_at` | Bell |
| `notification_prefs` | `user_id`, `type`, `email bool` | The bell always shows everything; email is optional per type |

**Student's own**

| Table | Key columns |
| --- | --- |
| `personal_todos` | `id`, `student_id`, `text`, `done` (never visible to teachers) |
| `notes` | `id`, `student_id`, `chapter_id null`, `body`, `created_at` (🚫 Release 2 note-taker) |
| `drafts` | `id`, `student_id`, `storage_path`, `shared_with_teacher bool` ("In progress" files, private unless shared) |

**Audit:** `audit_log` (`id`, `actor_id`, `action`, `target`, `at`, `detail jsonb`) for holds, overrides, grade confirmations, removals.

**Useful views/functions**
- `objective_status(enrollment_id, objective_id)` → latest level reached (across rounds).
- `essential_progress(enrollment_id, module_id)` → met / total essential.
- `attendance_pct(enrollment_id)` → attended (not absent) ÷ classes held.
- `evaluate_pacing(enrollment_id)` → on unlock date: open next chapter if all required work is submitted, else create a `holds` row and a notification for the teacher. Run on a schedule (e.g. daily) and after submissions. ❓ pg_cron vs Edge Function is a builder's choice.

### 4.3 Pacing math (from the prototype; keep consistent)

- `open_date(chapter k) = enrollment.start_date + calendar_shift_days + (k − 1) × 14 days`.
- `due_date(assignment) = open_date + due_offset_days`. Prototype offsets: **quiz 6, core lab 9, project 13** days.
- Chapter state for a student: `k < current` → completed; `k = current` → current; `k = held chapter` → held; else locked.
- Locked chapters show title and a short summary but cannot be opened. Completed chapters stay open for review.

### 4.4 Row Level Security rules

Define SQL helpers (`security definer`, stable): `auth_role()`, `is_admin()`, `is_teacher()`, `teaches(student_id)` (true when an `enrollments` row links the signed-in teacher to that student), `owns_enrollment(enrollment_id)`.

| Table(s) | Student | Teacher | Admin |
| --- | --- | --- | --- |
| `profiles` | read all (name, photo, interests only); update **own** | read all; update own | all |
| `contact_details` | read/update **own** only | read for **own students** | all |
| `enrollments`, `deferrals`, `chapter_states`, `holds`, `catchups`, `pace_events` | read **own** | read/write for **own students** | all |
| curriculum tables, `resources`, `dictionary_terms`, `chapter_files` | read | read | write |
| `attendance` | read **own** | read/write **own students** | all |
| `submissions`, `submission_files` | insert/read **own**; insert only when assignment unlocked and file types match; no update after submit | read **own students'**; update status | all |
| `reviews`, `review_levels`, `audio_comments` | read **own** | insert/update for **own students'** work | all |
| `quiz_attempts`, `lab_completions` | read own; insert own via lab/quiz handshake | read own students' | all |
| `module_grades` | read **own** (after confirmed) | read/write own students' | all |
| `teacher_notes` | **no access** | read/write for **own students** | all |
| `message_threads`, `messages` | read/insert in **own** thread; **no update/delete** | read/insert in own students' threads; no update/delete | **read all** |
| `wall_posts` | read all; insert own; no edit others | read all; remove (set `removed_at`) | all |
| `reports` | insert own | read/handle | all |
| `notifications`, `notification_prefs` | own only | own only | own only |
| `personal_todos`, `notes`, `drafts` | **own only** (drafts readable by teacher only if `shared_with_teacher`) | drafts shared with them only | none by default |
| `audit_log` | none | none | read |

Specific rules to implement and **test**:
1. A student **cannot read another student's** submissions, grades, attendance, notes, contact details, or personal to-dos.
2. A teacher **cannot read students who aren't theirs**.
3. Only teachers/admins can write `review_levels`, `holds.decision`, `attendance`, `module_grades`, `teacher_notes`.
4. Students **cannot write** grades, levels, holds, attendance, or `unlock` state (server functions do that).
5. Classmates **cannot** see `contact_details` or private threads.
6. No role can delete `messages`, `attendance`, `review_levels`, or `module_grades` (soft-delete/revision only).
7. Constraint-level guards: one open catch-up per enrollment; catch-up ≤ 14 days; quiz score 0–100; resubmission rounds ≤ allowed.

**Storage (Supabase Storage)**
- Buckets: `submissions` (private), `chapter-files` (private, signed URLs), `avatars`.
- Path convention: `submissions/{enrollment_id}/{assignment_id}/{round}/{filename}`.
- Policies: a student may upload/read only under their own `enrollment_id`; a teacher may read paths for `enrollment_id`s of their students; templates readable by signed-in users.
- Enforce file type and size **both in the UI and the bucket** (2 GB target; 50 MB on the free plan until upgraded). All storage calls go through the single storage module (R2-ready).

---

## 5. Screens and routes

> ⚠️ **Partly superseded by 0A (2026-11-28).** The tables below describe the Nov 25 prototype's page-per-screen layout. Build the **viewer-style** sidebar/list/reader from 0A instead; use these tables for **what each screen contains** (Home, Lessons, Chapter, Checklist, Workspace, Inbox, Settings, Teacher), not for navigation. In v5 the Checklist is the **Due** shelf, the Workspace/Submitted view is part of the lesson Project page and Saved area, and Tools holds **Patch Lab only**.

The prototype implements these as a **front-end only** demo with sample data. For each: what it does, and what's not built. Route names are the prototype's; production can differ.

### 5.1 Global

- **Header (every page):** cream bar, black book-and-headphones logo (no tile) + "Checkmark School of Audio / Student portal|Teacher portal", nav, bell (popover), inbox, profile menu (Settings, Reset). Prototype extras to **not ship**: "Viewing as" student selector, Student/Teacher role switch, "Reset data", and the "Prototype · sample data" banner (these exist only so a reviewer can try both roles).
- **Toasts** for confirmations. **Modal dialogs** for submit, quiz, lab, hold decision.
- 🚫 Not built: real auth, "Log out", the note-taker button, email.

### 5.2 Student

| Route | Screen | What it does |
| --- | --- | --- |
| `/` | **Home** | Position line ("Module 1 · Chapter 4 · Week 8 of 48") and pace badge. **Continue** panel (current chapter, what you're making, due date, one button). **Due next** (next 3 items, link to chapter; "See all" → Checklist). **This week** (7 day markers; days with work due are filled). **Progress** (chapters done of 8; essentials met). **Feedback** (latest returned feedback with level chips). **Pace** card (attendance %, status, catch-up, check-in; "How it works" expander shows the ladder). Banners: held chapter, deferral |
| `/lessons` | **Lessons** | 24 chapters grouped by module. Module header: final project, progress bar, essentials met. Chapter tiles: completed / current / held / locked ("Opens {date}"); whole tile links to the chapter. Legend |
| `/chapter/:k` | **Chapter page** (same layout every time) | Header (module, state, weeks/dates). **Objectives** with level chips (essential starred; care objective highlighted). **Classes** (two per chapter: attended/late/missed/upcoming). **Work**: the three assignments (quiz, core lab, project) with status pills, due date, expected file types and action buttons (Take/Retake quiz, Start/Continue/Review lab, Submit/Resubmit), attempt log, rounds with level chips, comments, feedback, reflection. Sidebar: **Core lab** (+ practice labs listed as "Later"), **Files** (template download). Locked chapters show a short preview; held chapters show a notice |
| `/checklist` | **Checklist** | Generated from assignments: tabs To do / Submitted / Done / All with counts; each row opens the chapter; shows kind pill, due, "Nd late"/"in Nd". **Personal** to-dos (add/check; private) |
| `/workspace` | **Workspace** | Tabs Submitted / Notes / Drafts. Submitted = every round with feedback status. Notes and Drafts are **placeholders** |
| `/tools` | **Tools** | **v5:** sidebar Tools lists **Patch Lab** only (embedded or new tab, 0A.7); Accountant removed. *(Nov 25 prototype: cards for Patch Lab, Website Builder, Accountant, plus Resources: Plugins/Gear/Video/Dictionary with search; resources are still to be placed.)* |
| `/inbox` | **Inbox** | Tabs Teacher (private, on-record thread) and Wall (post, report). Teacher view lists student threads |
| `/settings` | **Settings** | Profile (name, about, interests, what classmates can see), Contact (private), Notifications (per type), **Appearance: color presets Workbook (default) · Soft sage · Warm paper · Night gold (0A.5)** |

**Submit flow (modal):** files (drag/drop or browse; type check; sample-file button in prototype only) → Collect All and Save checkbox for zips → **reflection** (what were you going for? / what would you change?) → optional note → progress → "Submitted" confirmation; checklist item becomes Submitted. **Quiz modal:** 3 sample questions, score, best score, attempt logged. **Lab modal:** placeholder with "Complete (demo)".

### 5.3 Teacher

| Route | Screen | What it does |
| --- | --- | --- |
| `/teacher` | **Teacher Home** | Greeting; 4 tiles (Active, Decisions, To review, Off pace). **Attention** list, most urgent first, filter pills (All/Decisions/New/Behind/Missed/Retakes). Item types: held chapter (→ Decide dialog), new submission (→ Grade), behind, missed classes, many retakes (→ Attempts). Sidebar: Today's class (Take attendance — **placeholder**), Pace counts by step, Roster link |
| `/teacher/roster` | **Roster** | Tabs Active/Completed/Deferred/Withdrawn; search; sort; table with chapter, held badge, pace badge, attendance %, essentials met, last visit, contact |
| `/teacher/student/:id` | **Student page** | Header with pace badge and contact; held banner with Decide/Change; **Pace** (attendance meter, 48-class grid, ladder, plan, catch-up, deferral); **Path** (24 chapter chips); **Objectives** by module with module-grade **preview**; **Submissions**; **Attempts** table with retake flag; **Notes** (private, add); Profile |
| `/teacher/grade` and `/teacher/grade/:key` | **Grading** | Queue of waiting submissions (oldest first). Left: submission (zip contents, audio player on a waveform — **placeholder audio**), reflection, previous round, quiz attempt history. Right: **rubric** per objective (Not yet/Meets/Exceeds + comment), overall feedback, **Return**, Save draft, **Next**. Returning requires every objective rated |
| *(dialog)* | **Hold decision** | Open anyway / Hold / Set catch-up (date picker limited to 14 days; disabled if an open catch-up already exists). Warns if the student is at probation |
| `/inbox`, `/settings` | shared | Teacher view of threads/wall; announcement post |

### 5.4 🚫 Not built in the prototype (build from the decisions above)

Real login/roles/RLS · real file upload/storage/resume · real audio waveform + **pinned comments** (Release 2) · **Take attendance** screen (per class; Present/Late/Absent/Excused + note) · **Gradebook** (students × assignments) and **Objectives matrix** (students × objectives) · end-of-module grade confirm screen · teacher directory (teachers message each other) · **annotated lessons** and preview-as-student · note-taker (split/floating/full screen, timestamps) · notifications engine + email · video slot on chapter pages (hidden when empty) · interactive labs and the lab/Patch Lab handshake · dictionary term hover links · announcements fan-out · reports for grants/licensing · admin screens (enrollment, cohorts, reports) · **automatic pacing** (prototype stores `step` and `held` as sample data instead of computing them) · automatic escalation emails · quiz question bank (3 sample questions only) · real curriculum assignment text (blurbs are generic) · the 6 sample students are fictional (Jamie, Maya, Theo, Priya, Dante, Wren).

---

## 6. Design system

> ⚠️ **Updated by 0A (2026-11-28).** Light mode is still the default and the tokens below are the **Workbook preset**; the portal now has four presets (0A.5), a text-diet/hover rule (0A.4), website clip art on themed plates (0A.8) and a phone pane layout (0A.9). Where this section says "no large dark areas" it applies to the light presets; **Night gold** is an optional dark preset.

### 6.1 Principles

- **Light mode.** Cream "paper", **ink/black text on light**, lighter tints, calm layout. Olive and caramel are **accents only** (thin rules, small labels, outlined icon circles, pale tinted panels with thin borders). **No large solid dark-green or dark areas.**
- Feels **intellectual**: serif headings, generous whitespace, soft watercolor "hills" (also inside the themed art plates).
- Visual source: Bridget's educational booklet (*The Checkmark Production Method Student Workbook*): cream pages, black serif titles, thin olive/caramel rules, tracked uppercase labels, outlined icon circles, pale sage/caramel boxes with thin borders, soft watercolor hills.
- **Minimal wording (Bridget's rule, the "text diet", 0A.4).** UI chrome is a title + icon + one or two words; long explanation goes in **hover/focus/long-press reveals** (and an (i) dot on touch), "details" expanders, or click-through pages. **Assignment and lesson content itself may stay long** — only the chrome around it is minimal.
- Prefer **icons + short labels**; one primary action per screen.

### 6.2 Color tokens (exact, from the prototype)

Defined as CSS variables (as space-separated RGB channels so Tailwind opacity works) and mapped in `tailwind.config.js`. Hex shown here.

**Surfaces and text:** `canvas #F7F3EE` (page) · `paper #FCF8F3` (cards/header) · `soft #F2E1CD` · `ink #211F1D` (text) · `muted #5C5348` · `quiet #6B6156` · `line #E8E0D4` · `linestrong #D8C8B4`.

**Olive / sage ("moss")** — primary accent: `50 #F3F5EF` · `100 #E4E8DC` · `200 #C5CBBE` · `300 #A8B29A` · `400 #8A9678` · `500/600 #5A6847` (brand olive) · `700 #4A5A3A` · `800 #3E4C32` · `900 #2C3624`. (`sage` is the same scale with `500 #6B7A58`.)

**Caramel ("ochre")** — warm accent: `50 #F7EDDE` · `100 #F4EADA` · `200 #E8CFAC` · `300 #DFB77F` · `400 #D49640` · `500 #C87F12` · `600 #A66A10` · `700 #8A5A10` · `800 #6C470C` · `900 #4A3008`.

**Clay (red/rust — status only)**: `50 #F7ECE6` · `100 #F0D8CE` · `200 #E2B9A8` · `300 #D0927A` · `400 #C06B50` · `500 #A2563C` · `600 #8C4A34` · `700 #7A3F2C` · `800 #5C2E20`.

**Stone (neutral/deferred):** `50 #F3F0EA` · `100 #E7E2D8` · `200 #D0C8BA` · `300 #B0A696` · `400 #8C8274` · `500 #6B6358` · `600 #5C564C` · `700 #4E4A42` · `800 #3A3630`.

**Other:** terracotta `#B27554` (display only, e.g. italic tagline), logo gold `#C9A84C`. Hill SVG fills: `#E8D5C0`, `#E4E8DC`, `#DBDECD`, `#E6CDB0` at 40–85% opacity.

**Accessibility (WCAG AA):** caramel `#C87F12` is **not** AA as body text on paper (~3.06:1). Use **`#8A5A10` (ochre-700)** for small caramel text and the olive scale (`moss-700/800`) for olive text. Never rely on color alone: pills include an icon and a word.

**Status color meaning (keep distinct):**

| Meaning | Color |
| --- | --- |
| On pace · Meets · Completed · Done | Olive / sage |
| Needs attention · Nudge/Check-in · Exceeds · Resubmit · Round | Caramel |
| Not yet · Probation · Held · Overdue · Decision waiting | Clay (red/rust) |
| Deferred · Waiting · Submitted · private info | Stone |

> ⚠️ **The reds are being reconsidered.** Bridget will give feedback on the clay/red status colors separately. Keep all color usage behind tokens so changing the clay scale is a one-file change. ❓

### 6.3 Typography

- **Headings (h1–h3, page and card titles): serif.** Stack: `Georgia, "Source Serif Pro", "Liberation Serif", "Times New Roman", Times, serif`. h1 ≈ 28–30 px bold, tight tracking.
- **Body/UI: Inter** (15 px, line-height 1.6). **Numbers, ids, scores: JetBrains Mono.**
- **Section labels:** 11 px, semibold, **uppercase, tracked ~0.14em**, olive-700 (caramel variant for "key action" labels).
- Card radius 10 px; soft low-contrast shadows; thin 1 px borders.

### 6.4 Components (as built in the prototype)

- **Header:** cream (`paper`) with a 1 px `moss-300` bottom hairline; **black logo, ~36 px, directly on cream, no background tile**; active nav = pale sage (`moss-50`) pill with a 2 px olive underline; inactive = muted text. Mobile: horizontally scrolling nav row.
- **Buttons:** *Primary* = pale sage fill (`moss-100`), 1 px olive border, ink text (not a solid dark fill); *Ghost* = paper + line border; *Dark* = paper + ink border; *Caramel* = paper + caramel outline. Disabled at 50%.
- **Pills/badges:** rounded-full, 1 px border, 12 px semibold, tinted background (olive/caramel/clay/stone), **1–2 words**, optional 12 px icon. Longer explanation in `title`.
- **Panels:** `panel-sage` (pale sage + thin border) for the hero/Continue; `panel-caramel` for warm notes. **Tabs/filters** selected state = pale sage + thin olive ring. Progress bars: thin, olive fill on soft track.
- **Hills:** decorative SVG at the bottom of every page, behind content, non-interactive.
- **Favicon:** the **black** mark on a **transparent** background (never an olive tile).
- **Logo:** the book-and-headphones mark. In Bridget's CMSA repo: `brand/design-system/assets/logo-school-black.png` (also `-white.png`, `-gold.png`). In the prototype zip: `src/assets/logo-school-black.png`, favicons in `public/`. **Use the black mark directly on cream; do not put it on a colored square.**

### 6.5 Concise wording (pill and label mapping from the prototype)

| Long wording (before) | Short (now) | Tooltip keeps the long form |
| --- | --- | --- |
| Lab walkthrough · graded right away | **Lab** | yes |
| Creative project · feedback rounds | **Project** | yes |
| Quiz · graded right away | **Quiz** | yes |
| Revise & resubmit | **Resubmit** | yes |
| Submitted · waiting for review / Waiting for review | **Submitted** / **Waiting** | yes |
| On hold / Ch X on hold | **Held** | yes |
| Behind pace · Missed classes · Many retakes · Decision waiting · New submission | **Behind · Missed · Retakes · Decision · New** | yes |
| Step 1 · Nudge … Step 4 · Decision | **Nudge · Check-in · Probation · Decision** (and **On pace**) | rule text in tooltip |
| Visible to teachers only / Student never sees these | **Private** | yes |
| Staying on pace | **Pace** | |
| What you’re making & doing / What you will learn | **Work** / **Objectives** | |
| Needs attention | **Attention** | |
| Continue Chapter 4 | **Continue** | |
| Tools & Resources | **Tools** | |
| Return to student / Apply decision | **Return** / **Apply** | |

Rule of thumb: **buttons 1–2 words, pills 1–2 words, helper text one short line, everything else behind a tooltip or "How it works" expander.**

### 6.6 Whole-card click targets (required everywhere)

Bridget's feedback: on the **Patch Lab** tool card only the small "Open" button is clickable. **Every card, box, tile and row must be clickable as a whole**, not only via its button. This applies to: **Tools cards** (Patch Lab, Website Builder, Accountant), **Due next** rows, **chapter cards** on Lessons, **roster rows**, **feedback items**, **Needs-attention items**, wall posts that open a thread, notification rows, and any similar list item or tile.

Requirements:
1. **Whole-card link target.** The primary destination covers the entire card (pointer anywhere on it navigates/opens).
2. **Real semantics.** Use a real `<a>`/router `<Link>` (or `<button>` for non-navigation actions), not a `div` with `onClick`. Recommended pattern: the card is `position: relative`; the title/primary link has a **stretched pseudo-element** (`after:absolute after:inset-0`) so the whole card is the hit area; secondary controls sit above it (`relative z-10`).
3. **No nested interactive-in-interactive markup** (don't put a `<button>` inside an `<a>`); and **inner buttons/links still work without double-triggering** the card (separate hit targets above the stretched link, or `stopPropagation`/`preventDefault` where needed). E.g. "Decide", "Grade", "Open" inside a card do their own thing; clicking elsewhere opens the card's destination.
4. **Pointer cursor** on the whole card.
5. **Hover state** (e.g. `moss-50` background or slightly stronger border/shadow) and **`:focus-visible` ring** (2 px olive outline, 2 px offset — the prototype's global focus style) visible on the whole card, not only the inner button.
6. **Keyboard:** reachable with Tab; **Enter** activates links; **Space and Enter** activate button-type cards; logical tab order; inner controls remain separately tabbable.
7. **Accessible name** describes the destination (e.g. "Open Patch Lab"), not just "Open"; decorative icons `aria-hidden`.
8. Disabled/locked cards: no hover/pointer; explain why via tooltip, and keep them focusable only if they open an informational page (locked chapters open a "preview").
9. Touch: the full card is the tap target (≥ 44 px height).

**What the prototype does today (so you don't copy its gaps):**

| Item | Whole-card clickable in prototype? |
| --- | --- |
| Home **Continue** panel | **No — only its button** ← fix |
| Home "Due next" rows | Yes (row is a link) |
| Lessons chapter tiles | Yes (tile is a link) |
| Checklist rows | Yes (row is a link) |
| **Tools cards (Patch Lab etc.)** | **No — only the "Open" button** ← fix |
| **Needs-attention items** | **No — only their buttons** ← fix |
| **Roster rows** | **No — only the student's name** ← fix |
| **Home feedback items** | **No — only the title link** ← fix |
| Notification (bell) rows | Yes (row is a link) |
| **Workspace submission rows** | **Partly — only the title link** ← fix |

---

## 7. Phased build plan, first sprint, and acceptance criteria

### 7.1 Releases (from the game plan)

**Release 1 — the Pilot (Module 1 for real)** *(target: pilot starts ≈ week 22 / about 5 months after building starts; depends on NMHED's answer if authorization is required)*

| For students | For teachers |
| --- | --- |
| Sign-in and Home | Sign-in and roster (active first; Completed/Deferred/Withdrawn tabs) |
| Lessons: 24 chapters, locked/current/completed (and held) | Needs-attention list: held chapters, work to grade, students behind (+ retake flags, 1E warnings) |
| Pacing: automatic unlocks, holds when work is missing | Decide on held chapters |
| Checklist and submissions (zip, WAV, MP3) | Grading screen: submission, rubric, feedback, audio player |
| Feedback and objectives met | Gradebook and objectives view |
| Core labs for Module 1 (8) | Attendance (48 classes) |
| **Patch Lab in the sidebar and on every lesson Cover/Lab page (embedded + new tab; 2026-11-28 priority)** | |
| Viewer-style navigation, saved/bookmarks/collections, color presets, phone panes (0A) | |
| | Shared files per chapter |

**Release 2:** note-taker (split screen, floating, full screen), discussion wall, teacher messages, notifications and email reminders, **comments pinned to a moment in the audio**, teacher directory, preview as student, annotated lessons.

**Release 3:** Patch Lab handshake and grading hookup beyond the Release 1 embed, resource lists, reports for grants/licensing, graduate outcomes, video slot, practice labs, Module 2 and 3 core labs.

*Suggested order within the build (from the structure doc):* 0 Foundation (sign-in, roles, cohorts, frame, brand) → 1 Lessons (24-chapter path, 2-week unlocks, progress) → 2 Homework loop (assignments, files both ways, submissions, Checklist, teacher review/grading) → 3 Workspace and notes → 4 Messages and notifications → 5 Tools and resources → 6 Reporting and video.

**Rough timeline (game plan; 1 builder, ~10–15 h/week with AI help):** weeks 1–3 prototype + decisions · 4–6 foundation (Supabase, sign-in, roles, frame) · 7–10 lessons and pacing · 11–18 homework loop (uploads, grading, gradebook, objectives, attendance, roster) · 15–20 Module 1 core labs · 20–22 testing with Gavin · ≈22 pilot · 22–30 Release 2 · 26–36 Module 2 labs, Release 3 begins · 36–48 Module 3 labs, reports. New ideas mid-stream go on a **list for the next release**.

### 7.2 First sprint (Sprint 1) — checklist 🟡

Goal: **a signed-in student sees a real Home page with real data, protected by RLS, in the real design.** Keep each item a small step; show Bridget after each.

- [ ] **0. Kickoff (no code):** reply with your summary, questions (see §3.7: repo location, Dashboard-V3 access, email service), and sprint plan; wait for the go-ahead.
- [ ] **1. Repo and tooling:** create/choose repo; Vite or the Dashboard-V3 equivalent + React + TypeScript + Tailwind; ESLint/Prettier; `.env.example`; README with run instructions; `.gitignore` covering env files; Vercel preview deploy connected.
- [ ] **2. Supabase project:** new project (free plan), **separate from the studio dashboard**; local dev via Supabase CLI; migrations folder in git; env vars set in Vercel/Supabase (not in git).
- [ ] **3. Design tokens and shell:** port CSS variables + `tailwind.config.js` from the prototype; fonts; header (black logo on cream, nav, bell/inbox/profile placeholders); page container; hills; favicon; whole-card pattern component (`<CardLink>`) per §6.6.
- [ ] **4. Auth and roles:** Supabase Auth (🟡 invite-only, no public sign-up; email+password or magic link — ask Bridget); `profiles` with `role`; route guards for student/teacher/admin; log out.
- [ ] **5. Schema + RLS (migrations):** people, curriculum, enrollments, pacing, attendance, submissions tables per §4; RLS enabled everywhere; helper functions; **automated tests** for the RLS rules in §4.4 (student A vs. B, teacher vs. non-student, classmate vs. contact details).
- [ ] **6. Seed data:** load the 3 modules / 24 chapters / 48 classes / objectives (incl. `1.C`–`3.C`) / assignments from the prototype's `src/data/curriculum.json` + generator logic; create **fictional** seed students and one teacher for testing (clearly marked fake; never real student data in git).
- [ ] **7. Pacing functions:** `open_date`, `due_date`, chapter-state derivation, attendance %, essential-progress, pace step — as tested SQL/TS functions matching §4.3 and §3.1.
- [ ] **8. Student Home (real data):** Continue, Due next (whole rows clickable), This week, Progress, Feedback, Pace card, held/deferral banners — wired to the database, concise wording per §6.5.
- [ ] **9. (Stretch) Lessons path** read-only with locked/current/held/completed tiles (whole tile clickable).
- [ ] **10. Demo + review:** short written summary for Bridget (what works, what doesn't, what's next); **Gavin reviews before anything is treated as live.**

### 7.3 Acceptance criteria

**Sprint 1 is done when:**
1. A fresh clone builds and runs from the README with only env vars filled in; nothing secret is in git (verified with a secret scan).
2. A seeded **student** can sign in and sees **only their own** Home data; a seeded **teacher** can sign in and is redirected to a teacher placeholder; an unauthenticated visitor sees only the login page.
3. **RLS tests pass**: student A cannot read student B's submissions/grades/attendance/notes/contact/todos; teacher cannot read a non-assigned student; classmates cannot read contact details or private threads; students cannot write grades/levels/holds/attendance; messages/attendance/levels/grades cannot be deleted.
4. Seed curriculum counts are exactly **3 modules, 24 chapters, 48 classes**; chapter unlock dates are `start + (k−1)×14 days`; objective ids match the prototype data.
5. Student Home matches the prototype's layout and the design tokens in §6 (cream/ink, olive + caramel accents, serif headings, black logo directly on cream with no tile, black favicon), uses the concise labels from §6.5, and passes **WCAG AA** contrast for text.
6. **Every card/row on Home (Continue panel, Due next, Feedback items, and any card that has a destination)** is **fully clickable as a whole** with pointer cursor, hover state, visible focus ring, keyboard activation (Enter/Space as appropriate), no nested interactive elements, and inner buttons that don't double-trigger (§6.6).
7. All file access goes through **one storage module** (no direct storage calls in screens).
8. Bridget has seen it on a Vercel preview URL; Gavin has approved before any real student is invited.

**Release-wide acceptance rules (apply to every later feature):**
- Matches ✅ decisions in §3 (or the deviation was raised with Bridget first).
- **Whole-card click targets** per §6.6 on every card, box, tile and list row — a checklist item in every pull request that adds UI.
- UI chrome is **concise** (§6.1/§6.5): no sentence where a word + tooltip will do; assignment/lesson content may stay long.
- Keyboard-accessible, visible focus, AA contrast, mobile-checkable (students check due dates/feedback on a phone, submit from a computer).
- RLS policy + test shipped with every new table; no feature reads another user's data client-side.
- Pacing/grading rules live in **named, tested functions** (so Gavin's decisions can change in one place, esp. the open grade weighting).
- Every hold, override, grade confirmation and removal is written to `audit_log`.
- No real student data in git, screenshots or chat. No claim of accreditation/state approval in any UI text.

---

## 8. Working rules for ChatGPT

1. **Ask before big changes.** Anything that changes a ✅ decision, the schema's shape, the stack, hosting/cost, or what students/teachers see needs Bridget's OK first. Propose, don't surprise.
2. **Keep changes small.** One reviewable step at a time (about one pull request); explain in plain English what changed, how to try it, and what to look at.
3. **Nothing goes live without Gavin's approval.** Preview URLs are for review only; do not invite real students, send real emails, or publish until Gavin (and Bridget) say go.
4. **Don't commit secrets.** No API keys, service-role keys, passwords, `.env` files, or tokens in code, git history, screenshots or this chat. Use environment variables; commit `.env.example` only. If a secret leaks, say so immediately so it can be rotated.
5. **Don't invent facts.** If a rule, policy, price or requirement isn't in this document, ask. Mark guesses as guesses. Never state that the school is accredited or state-approved.
6. **Be honest about the prototype.** The v5 draft (0A) and the older Nov 25 prototype are references with fake data, not production code; re-implement properly (types, tests, RLS), don't paste them wholesale. v5 wins over the Nov 25 prototype when they differ.
7. **Protect students.** Treat all student data as sensitive: least-privilege RLS, no private student-to-student channels, on-the-record teacher messages, no public student content.
8. **Write for a non-engineer.** Short headings, bullets, a "what's next" line. Flag anything Bridget needs to do (accounts, approvals, decisions).
9. **Keep a running list** of open questions and "next release" ideas; add to it instead of building mid-stream.
10. **Tests and checks before "done":** RLS tests, type check, lint, accessibility (keyboard + contrast), and the §6.6 card rule.

---

## Appendix A: What the prototype contains

> **Superseded for design by v5 (0A).** v5's source (`concepts/sheet-viewer-portal/source/`) reuses this data and logic (`src/data/*`, `src/lib/derive.ts`, `dates.ts`) and adds `src/shell/*` (sidebar/list/reader, tooltips, popovers, filters, phone panes, art plates), `src/lib/saved.tsx` (bookmarks, collections, saved filters), `src/lib/filter.ts`, `src/student/*`, `src/teacher/*`, `src/tools.ts` and the theme blocks in `src/index.css`. Prefer the v5 source for UI; keep this list for the data shapes.

The attached zip is a Vite + React + TypeScript + Tailwind project (no backend). Useful files:

| Path | What's in it |
| --- | --- |
| `src/index.css`, `tailwind.config.js` | **Theme tokens** (all hexes in §6.2), component classes (`.btn-primary`, `.panel-sage`, `.label`, …) |
| `src/components/ui.tsx` | Badge/pill tones, `KindBadge`, `PacingBadge`, `LevelChip`, progress bar, avatar, modal, section |
| `src/components/Header.tsx`, `App.tsx` | Header/nav, hills, toast, routes |
| `src/data/curriculum.ts` + `curriculum.json` | Modules, chapters, objectives, assignments, kinds, core/practice labs (parsed from the learning-objectives list by `scripts/parse_objectives.py`) |
| `src/data/students.ts`, `sample.ts` | **Data shapes** + 6 fictional students, messages, wall posts, resources |
| `src/lib/derive.ts`, `dates.ts` | **Pacing/grading logic**: open/due dates, chapter state, attendance %, retake flag, objective level, essential progress, module grade preview, escalation steps, attention list |
| `src/store.tsx` | In-memory actions (submit, record attempt, complete lab, decide hold, add note, return grade) |
| `src/pages/student/*`, `pages/teacher/*`, `pages/Inbox.tsx`, `pages/Settings.tsx` | The screens in §5 |
| `public/favicon*.png`, `src/assets/logo-school-*.png` | Logo and favicons (black mark, no tile) |
| `screenshots-review/*.png` | Screenshots of every main screen (student Home, Lessons, Chapter, Checklist, Workspace, Tools, Inbox, Settings; teacher Home, Roster, Student page, Grading, hold dialog) |

**Data shapes (TypeScript, simplified):**

```ts
type Level = 'Not yet' | 'Meets' | 'Exceeds'
type Kind = 'quiz' | 'walkthrough' | 'project'         // quiz+walkthrough = concrete track; project = creative track
interface Objective { id: string; essential: boolean; text: string; care?: boolean }   // ids like '1.4.1', '1.C'
interface Assignment { id: string; k: number; kind: Kind; title: string; blurb: string;
  dueOffset: number; fileTypes: string[]; objectiveIds: string[]; final?: boolean }
interface Student { id: string; name: string; email: string; phone: string; dob: string; guardian?: string;
  start: string; status: 'active'|'completed'|'deferred'|'withdrawn';
  current: number; held?: number; heldDecision?: 'hold'|'catchup';
  catchUp?: { chapter: number; due: string; setOn: string; for: string };
  step: 0|1|2|3|4; classesHeld: number; attendance: Record<number, 'P'|'L'|'A'|'E'>;
  lastVisit: string; interests: string[]; about: string; notes: { id: string; date: string; text: string; author: string }[];
  plan?: string; deferral?: { from: string; daysUsed: number; reason: string }; checkIn?: string }
interface Progress { status: 'todo'|'submitted'|'returned'|'done';
  attempts?: { n: number; score: number; date: string }[];
  rounds?: { round: number; date: string; file: string; reflection?: string; teacherNote?: string;
             levels?: Record<string, Level>; comments?: Record<string, string>; returnedOn?: string; feedback?: string }[];
  resubsLeft?: number; labSteps?: number }
```

**Prototype quirks to fix in the real build:** pace `step` and `held` are stored, not computed; "today" is a fixed date; all assignment blurbs are generic; some cards are not fully clickable (§6.6); the role switch and "viewing as" selector are demo-only.

## Appendix B: Where the facts came from

Bridget's CMSA repository on her Mac (read-only for this handoff): `docs/open-questions.md` (decisions dated 2026-11-25, provisional), `docs/portal-game-plan.md` (releases, costs, timeline; draft 2, 2026-10-24), `docs/portal-structure.md` (v2.0, 2026-10-24), `docs/portal-ui-functionality.md` (draft 1, 2026-10-24), `portal/README.md`, `START_HERE/PROJECT_STATE.md` (updated 2026-10-27), `school/curriculum/learning-objectives-master-list.md` (draft 1: 83 objectives, 51 essential), `brand/README.md` and `brand/design-system/`; plus the prototype source. Colors and logo come from the student workbook PDF and the school's logo files. **Where the older docs and the newer decisions differ, the 2026-11-25 decisions and the prototype's visual design win** (e.g. an older brand note said "earthy gold and browns with green accent"; Bridget has since chosen the workbook's cream + olive + caramel look, and the program length is 12 months, not 6). Prices and rules cited were from public pages as of October 2026 and must be re-confirmed.

## Log — 28 November 2026

A full dated list of the clickable draft (v1 to v5, then the consistency pass) is in `concepts/sheet-viewer-portal/CHANGELOG.md`. The short version:

- Bridget reviewed the **v5 clickable draft** and made it the **design source of truth** (this handoff's section 0A). The Nov 25 prototype is **superseded**.
- Shipped in the draft: viewer-format navigation; six lesson pages; the text diet and hover reveals; four color presets (Workbook light is the default); filters, zoom, bookmarks and collections; **Patch Lab embedded as a Release 1 priority**; **Accountant out**; website clip art on theme-colored plates; phone swipe panes and a bottom tab bar.
- **Live:** https://cmsa-viewer-portal-157027e1b057.deed.page/. The old link https://cmsa-portal-d81461cfb88a1fcc.deed.page/ now **redirects** here.
- **GitHub:** branch `concepts/sheet-viewer-portal` (commits `efabc6c` concept, `b875fdd` docs). Not merged to main. No pull request yet.
- The workbook and `docs/open-questions.md` were updated to match. Tomorrow's checklist is `docs/TOMORROW.md`.
- **Curriculum source:** the real lesson content is in **Gavin's Google Docs** on `checkmarkaudio@gmail.com`. Google Docs is **not connected** yet, so those files have not been pulled in.
