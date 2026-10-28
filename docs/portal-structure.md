# Checkmark School of Audio — Student Portal Structure

Version 2.0 · 2026-10-24 · Bridget and Gavin

Built from the planning notes in [notes/total-revamp-checklist.md](notes/total-revamp-checklist.md).

Companion documents: the build plan and timeline in [portal-game-plan.md](portal-game-plan.md), and draft answers to every open question in [open-questions.md](open-questions.md).

## 1. Purpose

A top-of-the-line learning tool that is **measurable, trackable, and promotes student learning**.

**For students**

- Connect with the learning material and become excellent engineers
- Stay organized, with clear objectives they can see and track
- Turn in work and watch their progress move
- Have the tools and assignments needed to reach each learning outcome

**For the school**

- Run a more official program that can be marketed with confidence
- Gain traction and be better rooted in the community
- Be ratable in competitive rankings and qualify for grant money
- Eventually sell learning products, such as Patch Lab, to other schools

What each goal requires of the portal:

| Goal | Requirement |
| --- | --- |
| Measurable and trackable | Every assignment and lab is tied to a learning objective, so progress, grades, and reports all read from the same records |
| Ratings and grants | Completion rates, grades, and objectives met can be pulled as reports |
| Marketable | One consistent, branded experience from the public website through the portal |
| Sellable tools | Tools are built to stand alone; the portal embeds them |

## 2. Vocabulary

One word per thing, used everywhere.

| Term | Meaning | Count |
| --- | --- | --- |
| **Module** | A 4-month block of the program | 3 |
| **Chapter** | A 2-week unit. This is the "lesson" that unlocks in the portal. | 24 (8 per module) |
| **Class** | One 4-hour in-person session | 48 (2 per chapter) |
| **Lab** | An interactive page inside a chapter. Each chapter has one required **core lab**; the rest are optional **practice labs** (draft). | 24 core + 18 practice |

The modules:

1. Music Production & Creative Sound Design
2. Studio Recording & Audio Engineering
3. Mixing, Mastering & Delivery

## 3. Roles

- **Student** — everything in section 4.
- **Teacher** — shares files, reviews and grades submissions, messages students, can override lesson unlocks. See section 8.
- **Admin** — manages cohorts and enrollment, pulls reports.

## 4. Navigation

**HOME | LESSONS | CHECKLIST | WORKSPACE | TOOLS & RESOURCES**

In the top-right corner of every page: notification bell, message inbox, and a profile menu that opens Settings.

| Area | What lives there |
| --- | --- |
| **Home** | The landing page after login. Where you are in the program, the current chapter, what is due, new messages, course progress. |
| **Lessons** | The 24-chapter path. See section 5. |
| **Checklist** | Master to-do list: homework and the objectives needed to finish. Work can be submitted from here. |
| **Workspace** | Where work gets done: notes, in-progress work, submissions. Work can be submitted from here too. |
| **Tools & Resources** | See section 9. |
| **Bell** | New messages, homework reminders, feedback. Each notification opens the thing it is about. |
| **Inbox** | Private messages with the teacher, and the group discussion wall. See section 7. |
| **Settings** | Profile (picture, name, contact, about, areas of interest), notification preferences, customization. |

How this differs from the original notes, and why:

- **Home replaces Profile as the first tab.** The Profile note listed Workspace, Checklist, Messages, and Notifications, which is the whole portal. That is a dashboard, so it is named as one. Profile shrinks to account info and moves into Settings.
- **Messages and Notifications live in the header.** They had no place in the original nav, and they need to be reachable from every page.
- **Checklist, Workspace, and Notes each have one job.** Checklist is what is due. Workspace is where you do it. Notes is one tool that opens anywhere.

## 5. Lessons

- 24 chapters, one unlocking **every 2 weeks** on a calendar. See "Pacing" below.
- Three states:
  - **Locked** — greyed out. Title and summary are visible so students see what is coming. Content cannot be opened.
  - **Current** — highlighted.
  - **Completed** — normal, and open for review.
- Each chapter page holds:
  - Learning objectives
  - The labs for that chapter
  - Files shared by the teacher (templates, Ableton session files to follow along with)
  - The assignment and where to submit it
  - A **video slot**, left empty for now and filled later
- The note-taker can be opened beside any chapter.

The chapter titles and week numbers are in [../school/curriculum/scope-and-sequence.md](../school/curriculum/scope-and-sequence.md).

### Pacing

The calendar is the baseline, because a fixed pace is what makes progress and outcomes measurable. The portal stays out of the way when a student is keeping up, and speaks up when they are not.

**When a chapter's unlock date arrives:**

| Student's work for the previous chapter | What happens |
| --- | --- |
| All submitted | The next chapter opens automatically. Nobody has to do anything. |
| Something missing | The next chapter is **held**. The teacher is asked what to do, and the student is told what is missing. |

**When a chapter is held, the teacher chooses one:**

- Open it anyway
- Keep it held until the missing work is submitted, then open automatically
- Set a catch-up date

**Before it gets that far:**

- The student gets a reminder as a due date approaches and again when work is late.
- The teacher sees which students are behind, without waiting for the unlock date.

**Rules behind this:**

- Pacing is tracked **per student**, since classes are small groups and one-on-one sessions.
- A missed class does not change the calendar. The student still owes the work.
- "Up to date" means the work has been *submitted*. A student is not held back because the teacher has not graded yet.
- Every hold and every teacher override is recorded, so pace can be reported on and the baseline adjusted later if needed.

## 6. Homework and submissions

- **Two-way file transfer.** The teacher shares files down; students submit homework and project files up.
- **Shared files attach to a chapter**, in that chapter's `files/` folder.
- **One submission, two doors.** Submitting from Checklist or from Workspace creates the same record.
- **Lifecycle:** assigned → submitted → reviewed (feedback and grade) → complete. Resubmission is allowed.
- Completing a submission ticks its checklist item and moves course progress.

### What students can submit

| Type | Format | Notes |
| --- | --- | --- |
| Full Ableton project | `.zip` | Required for full projects. Use Ableton's "Collect All and Save" first so the samples are inside the folder, then zip the folder. |
| Stems | `.wav` | Several files, or zipped together |
| Audio | `.wav` or `.mp3` | Bounces and mixes |

Each assignment states which of these it expects. Anything else is rejected at upload with a message saying what is accepted.

### Grading

**Decided so far:** final grades are reported as a standard letter backed by a percentage (A 90–100, B 80–89, C 70–79, D 60–69, F below 60).

**Recommended, not yet approved: mastery during the program, a letter at the end.**

What the research supports (sources below):

| Finding | Strength of evidence |
| --- | --- |
| Students who must reach a set standard, with feedback and another attempt, score about half a standard deviation higher on final exams (roughly 50th to 70th percentile) | Strong: 108 studies. The gain is smaller on outside standardized tests, and the review has critics. |
| Specific feedback improves learning | Strong: 435 studies. How much depends on what the feedback says. |
| Written comments beat grades for both motivation and achievement | Good: a 2021 analysis of many studies. Effects vary by subject and student. |
| Grades beat no feedback at all for achievement, but lower motivation | Same 2021 analysis. |
| The newer named systems (standards-based, specifications, ungrading) improve learning | Weak: mostly small studies and student opinion surveys, with mixed results. Some students get more anxious without grades. |

So the evidence does not favor letters or no letters. It favors three things: a clear standard, specific feedback, and the chance to revise until the standard is met. Letter grades are a way of reporting results, not a proven way of producing learning.

How that would work here:

1. **Each piece of work is judged against a rubric tied to learning objectives**, at three levels: Not yet, Meets the standard, Exceeds.
2. **Feedback comes first, with no letter attached.** The student sees what works, what does not, and what to fix.
3. **Revise and resubmit.** Work marked "Not yet" comes back for another pass, within a set window so pacing holds.
4. **Students track objectives met**, not a running average.
5. **A letter and percentage are calculated at the end of each module**, from objectives met, the level reached, and the final project. That is what goes on the record for anyone outside the school.
6. **Passing means meeting every essential objective**, so no one passes on a good average while missing a core skill.

Why it suits this program: classes are small enough to make revision practical; revising from notes is how professional audio work is done; and "objectives met" is a more exact measure than an average.

What it costs: the learning objectives and rubrics must be written first (they are blank today), revisions add teacher time, and a few students may want to see a grade sooner.

Not confirmed: what a specific accreditor or grant maker would require. Keeping a letter and percentage at the end is the safeguard.

**To revisit:** how the end-of-module letter is calculated, and whether to use plus and minus grades.

Sources: [Kulik, Kulik & Bangert-Drowns 1990, mastery learning](https://www.uky.edu/~gmswan3/575/kulik_kulik_Bangert-Drowns_1990.pdf) · [Wisniewski, Zierer & Hattie 2020, feedback](https://www.frontiersin.org/articles/10.3389/fpsyg.2019.03087/full) · [Koenka et al. 2021, grades and comments](https://eric.ed.gov/?id=EJ1308363) · [Butler 1988, comments versus grades](https://bpspsychub.onlinelibrary.wiley.com/doi/abs/10.1111/j.2044-8279.1988.tb00874.x) · [Guskey on what Butler's study does and does not show](https://tguskey.com/grades-versus-comments-what-does-the-research-really-tell-us/) · [Alternative grading in STEM, 2024 scoping review](https://link.springer.com/article/10.1186/s43031-024-00106-8) · [Specifications grading, 2025 systematic review](https://www.mdpi.com/2227-7102/15/1/83) · [Carnegie Mellon specifications grading study](https://www.cmu.edu/teaching/teaching-as-research/atscale/specgrading/index.html) · [Standards-based grading evidence, IES](https://ies.ed.gov/ncee/edlabs/regions/midwest/askarel/2019/standards-based-grading.aspx)

## 7. Communication and student safety

**Two channels**

| Channel | Who | Notes |
| --- | --- | --- |
| **Discussion wall** | All students in the group, plus teachers | The only place students talk to each other. Teachers see everything and can remove posts. |
| **Teacher messages** | One student and their teacher | For feedback, questions, and reminders. |

There is **no private student-to-student messaging**.

**Minor-friendly by default**

There are no minors in the program today. The portal is built as if there could be, so that enrolling one later needs as little new paperwork and carries as little liability as possible.

- **Nothing private between students.** All student-to-student contact happens on the wall, in view of the teacher.
- **Teacher messages are on the record.** Conversations between a teacher and a student are kept and can be read by an admin. Nothing is deleted from the record.
- **Students can report** a post or message; teachers and admins can remove wall posts.
- **Personal details stay private.** Other students see a name, an optional picture, and areas of interest. Contact details are visible only to teachers and admins.
- **Nothing is public.** No profile, post, or piece of student work can be seen outside the portal unless the school chooses to publish it with permission.
- **Collect only what is needed.** Date of birth is recorded at enrollment so the portal knows if a student is a minor, and there is a place for a parent or guardian contact.
- **Outside links are chosen by the school.** The resources lists are curated; the portal does not pull in open feeds or comments from other sites.

**To revisit:** a full plan for enrolling minors (consent forms, parent access, supervision, photo and recording permissions, and the laws that apply). That plan needs review by a lawyer; the defaults above reduce risk but are not a substitute for it.

## 8. Teacher portal

### Decided

**Student roster**

- **Active students come first.** This is the default view.
- **Tabs for past students**, by status: Completed, Deferred, Withdrawn.
- Each past student shows their **final grade** and **passed or failed**.
- **Full contact information** for every student: phone, email, and the rest.

**Teacher directory**

- Every teacher's information in one place.
- Teachers can message each other from it.

**Annotated lessons**

The teacher's version of each chapter, modeled on a teacher's edition textbook. The student's lesson is shown with the teaching notes layered on top:

- Learning objectives highlighted where they are taught
- Where to focus discussion

### Suggested, not yet approved

Drawn from how established systems (Blackboard, Canvas) and course-quality standards (Quality Matters) handle the teacher's side. Sources are listed at the end of this section.

| # | Suggestion | Why |
| --- | --- | --- |
| 1 | **Needs-attention list** on the teacher's home page: held chapters waiting for a decision, work waiting to be graded, students who are behind or have gone quiet | Blackboard flags inactive students and falling grades so teachers act early. It is also where the pacing prompts from section 5 land. |
| 2 | **One page per student**: progress, grades, submissions, attendance, messages, and private teacher notes | Standard in Blackboard. Makes handing a student to another teacher simple. |
| 3 | **Grading screen** with the submission, rubric, grade, and feedback side by side, and an audio player built in | Canvas's SpeedGrader works this way. Teachers should not have to download a WAV to grade it. |
| 4 | **Comments pinned to a moment in the audio** ("the vocal is masked at 1:42") | Specific to an audio school, and the kind of feature that sets this portal apart. |
| 5 | **Gradebook**: every assignment for every student, with due dates and grading status | Standard everywhere. |
| 6 | **Objectives view**: which learning objectives each student has met | Canvas has this as a mastery gradebook. It is the direct evidence behind "measurable". |
| 7 | **Attendance** for each of the 48 classes | Standard in Blackboard, and commonly asked for by grant makers and accreditors. |
| 8 | **More in the annotated lessons**: common mistakes to watch for, a timing plan for the 4-hour class, gear and room setup, what to collect at the end, ways to support a student who is struggling or ahead | These are the usual contents of a teacher's edition. |
| 9 | **Preview as student** | Lets a teacher check what a student actually sees. |
| 10 | **Announcements** to all students | Posted to the discussion wall and sent as a notification. |
| 11 | **Graduate outcomes**: what each graduate went on to do | Vocational accreditors judge schools on graduation and employment rates, so this supports the ratings and grants goal. |

**Alignment check.** Quality Matters, the most widely used course-quality standard, centers on one idea: objectives, assessments, materials, and activities must line up with each other. The portal already requires every assignment and lab to tie to an objective (section 1). The teacher portal can show where that link is missing.

**Who sees what.** Teachers see their own students. Admins see everyone.

Sources: [Blackboard progress tracking (University of Reading)](https://sites.reading.ac.uk/TEL-Support-Staff/ultra-progress-tracking/) · [Blackboard attendance and progress tracking (Virginia Wesleyan)](https://malboncenter.vwu.edu/services/academic-affairs-documentation/blackboard/blackboard-learn-ultra-documentation/attendance-progress-tracking-in-learn-ultra) · [Blackboard Learn Ultra, top 10 new things (Anthology)](https://community.anthology.com/content/pdf/BlackboardLearn/Top10NewThingsLearnUltraApril2023.pdf) · [Canvas grading tools (Montana State)](https://wwwtest.montana.edu/ecat/help/instructors/tutorials-recommended/grading-tools/index.html) · [Canvas Mastery Paths (Texas A&M)](https://lms.tamu.edu/menu/ltis/mastery-paths) · [Quality Matters higher education rubric](https://qualitymatters.org/qa-resources/rubric-standards/higher-ed-rubric) · [ACCSC outcomes testimony (US Senate HELP Committee)](https://www.help.senate.gov/imo/media/doc/McComis.pdf)

## 9. Tools and resources

Students see these together on one page. Behind the scenes they are kept apart: tools are apps that get built, resources are lists that get updated.

**Tools** (`tools/`)

All three Checkmark tools exist today and are being rebuilt into newer versions.

| Tool | What it does | How it connects to the portal |
| --- | --- | --- |
| **Note-taker** | Notes during lessons. Always one click away, works in split screen beside a lesson or floats in its own window, and each note is tied to the lesson it was taken in. | Part of the portal |
| **Patch Lab** | Learn patch bays and Checkmark's studio setup. First candidate for sale to other schools. | Its own product, embedded so it feels built in. See below. |
| **Website Builder** | Helps students build a landing page for their engineering business. | Separate. The portal links to it. |
| **Checkmark Accountant** | The Checkmark accountant app. | A downloadable app. The portal links to the download. |

**Patch Lab: one product, two front doors** *(recommended, not yet approved)*

Build Patch Lab once, as its own product, and open it two ways:

- **Inside the portal**, it appears on a portal page in the school's colors, with no second login, so students experience it as part of the portal.
- **On its own**, the same product can be sold to other schools.

What makes that work:

1. **A defined handshake with the portal.** The portal tells Patch Lab who the student is; Patch Lab reports back what they completed and how they scored. That feeds chapter progress and the objectives view.
2. **The studio layout is loaded, not built in.** Checkmark's patch bay is one layout among many, so another school can load its own studio.
3. **The look is adjustable**, so it can wear Checkmark's brand here and another school's elsewhere.
4. **Room for the industry plug-in standard later.** Schools on Blackboard or Canvas add outside tools through a standard called LTI. Keeping the handshake in item 1 clean means LTI can be added when there is a first buyer, without rebuilding.

**Resources** (`resources/`)

| Resource | Contents |
| --- | --- |
| **Plugins** | Free plugins list with a link to each, plus optional plugins |
| **Gear** | Recommended gear list |
| **Video** | Checkmark's YouTube learning playlist, other playlists, important channels to follow |
| **LinkedIn Learning** | *Footnote idea, not planned work yet.* Gavin has used it and found it a great learning tool. If pursued, probably as a school license. |
| **Dictionary** | Keyword dictionary |

## 10. Brand

Checkmark's core colors in earth tones. Light mode first: warm paper, earthy gold and browns, dark brown text. **Green is the accent**, reserved for learning-forward moments such as key concepts, objectives met, progress, and completed lessons. Details in [../brand/README.md](../brand/README.md).

The 41 lab pages still use a green placeholder style and need restyling to match.

## 11. Folder structure

```
CMSA/
├── docs/                  this plan, and notes/
├── school/                the program on paper
│   ├── start-here/  governance/  curriculum/  teacher/  students/
│   ├── assessments/  studio/  operations/  templates/  archive/
│   └── modules/
│       ├── labs-index.html
│       └── module-01…03/
│           ├── module guide, assignments, rubric, workbook…
│           └── chapter-01…08/
│               ├── chapter-plan.md
│               ├── labs/      interactive pages
│               └── files/     templates and session files for students
├── brand/                 design system, logos, UI standards
├── school-website/        public site about the school program
├── portal/                student portal
│   ├── home/  lessons/  checklist/  workspace/
│   ├── tools-resources/  messages/  settings/
│   └── shared/
├── teacher-portal/        teacher and admin side
├── tools/
│   ├── note-taker/  patch-lab/  website-builder/  checkmark-accountant/
├── resources/
│   ├── plugins/  gear/  video/  linkedin-learning/  dictionary/
└── database/
```

`school-website/` is the school's own public site. It is separate from checkmarkaudio.com, the studio's website for recording and production services.

## 12. Where the labs were placed

Each of the 41 labs was placed in the chapter whose topic it fits best. This was a first pass by topic and should be reviewed.

**Module 1 — Music Production & Creative Sound Design**

| Chapter | Labs |
| --- | --- |
| 1. Hooks, Layers & Arrangement Planning | Sound-Alike Reference Mapper · Arrangement Map Builder · Layering Without Clutter Lab |
| 2. Drum Kit Creation & Sample Library Building | MIDI vs Audio Lesson |
| 3. Plugins, Synthesis & Sound Design Basics | Sound Palette Builder |
| 4. Drum Programming & Rhythm Theory | Drum Programming Grid Lab |
| 5. Harmony, Melody & Bass Writing | Bassline and Kick Relationship Lab · Chord Progression Builder · Melody Writing Lab |
| 6. Arrangement Execution & Session Polish | Section Energy Builder |
| 7. Transitions, Effects & Automation | Transition Builder |
| 8. Final Project Export & Template Creation | Beat / Production Template Builder |

**Module 2 — Studio Recording & Audio Engineering**

| Chapter | Labs |
| --- | --- |
| 1. Signal Flow & Tube Preamp Shootout | Mic / Instrument / Line / Speaker Level Lab · Cable Type Lab · Get It to Recordable Level Lab |
| 2. Microphone Shootout & Polar Pattern Testing | Microphone Type Comparison Lab · Polar Pattern Visualizer · Phantom Power Safety Lab |
| 3. Multi-Mic Setups & Acoustic Evaluation | Mic Positioning Lab · Phase and Multi-Mic Recording Lab |
| 4. Instrument Tracking & Hardware Integration | Interface and Input Selection Lab · Gain Staging While Recording · Guitar Recording Choice Lab |
| 5. Vocal Tracking With Analog Chains | Vocal Recording Setup Lab · Headphone Mix Builder |
| 6. Editing, Comping & Session Cleanup | Takes and Comping Lab |
| 7. FX & Automation For Tracked Audio | *none yet* |
| 8. Studio Workflow, Troubleshooting & Review | Recording Troubleshooting Simulator |

**Module 3 — Mixing, Mastering & Delivery**

| Chapter | Labs |
| --- | --- |
| 1. Critical Listening & Analyzing Pro Mixes | Frequency Spectrum Explorer · EQ Band Training Lab |
| 2. Session Setup, Basic Balance & Panning | Static Mix Builder |
| 3. Masking Solutions With EQ & Compression | Frequency Masking Lab · Compressor Controls Simulator · Vocal Compression Chain Builder |
| 4. Time-Based Effects & Creative Automation | Reverb and Delay Space Lab · Automation Lab |
| 5. Mix Planning Using Reference Tracks | Reference Track Matching Lab |
| 6. Full Personal Song Mix Using Top-Down Method | Mix Problem Diagnosis Game |
| 7. Mastering: Loudness, EQ & Stereo Imaging | LUFS and Loudness Meter Lesson · Mastering Chain Builder |
| 8. Final Review, Delivery & Class Presentation | Delivery Package Builder · Export Settings Lesson |

All 41 labs are placeholder pages; the interactive activities are not built yet.

## 13. What the portal stores

- **People:** users, roles, profiles, cohorts, enrollments
- **Curriculum:** modules, chapters, labs, objectives, assignments, shared files
- **Student activity:** chapter progress, submissions and their files, feedback, grades, objectives met, notes, personal to-dos
- **Communication:** message threads, notifications
- **Reference:** resource links, dictionary terms

## 14. Build order

| Phase | Delivers | Why here |
| --- | --- | --- |
| 0. Foundation | Sign-in, roles, cohorts, the portal frame with navigation and brand | Everything hangs off it |
| 1. Lessons | The 24-chapter path, 2-week unlocks, three states, progress % | The spine of the program |
| 2. Homework loop | Assignments, file sharing both ways, submissions, Checklist, teacher review and grading | Makes the program trackable |
| 3. Workspace and notes | The note-taker, split screen and floating | Daily-use quality |
| 4. Messages and notifications | Inbox, bell, homework reminders | Needs the above to notify about |
| 5. Tools and resources | Resource lists first, then Patch Lab, Website Builder, Accountant | The largest standalone builds |
| 6. Reporting and video | Outcome reports for grants and ratings; fill the video slot | Needs real data to report on |

## 15. How the portal is built *(recommended, not yet approved)*

Use the same technology as the existing Checkmark dashboard (`Dashboard-V3`), which is already built, hosted, and working.

| Job | Technology | What it handles |
| --- | --- | --- |
| What students and teachers see | React, TypeScript, Tailwind | Every page of the portal and teacher portal |
| Accounts, data, files, live updates | Supabase | Sign-in, the database, file uploads, messages and notifications arriving without a refresh |
| Hosting | Vercel | Puts the portal on the web |
| Email | An email sending service, to be chosen | Homework reminders and notifications |

Why this choice:

- **It is already in use.** The dashboard runs on exactly this, so there is one set of skills, one design system, and working code to borrow from.
- **Permissions are enforced in the database itself.** A student can only ever read their own records, a teacher only their own students'. That matters for privacy and for the minor-friendly goal.
- **Uploads can resume.** A large Ableton zip that is interrupted continues where it stopped.

Rules that go with it:

- **A separate Supabase project from the studio dashboard**, so student records are kept apart from studio business data.
- **Labs stay as standalone pages** and plug into the portal with the same handshake as Patch Lab: the portal says who the student is, the lab reports what they completed.
- **Submission size limit: 2 GB per file** to start, adjustable. This needs a paid Supabase plan; the free plan's per-file limit is too small for audio projects. Check current pricing before committing.

Alternative considered: adopting a ready-made system such as Canvas or Moodle. It would supply a gradebook and roster on day one, but it cannot do calendar pacing with teacher-reviewed holds, audio-specific grading, the embedded tools, or the Checkmark look, and it would not be something the school owns.

## 16. Content still to write

The portal can only track what has been defined. These documents exist in `school/` as a title and a one-line description, and need real content:

- **Learning objectives** for each chapter — `school/curriculum/learning-objectives-master-list.md` *(first draft written 2026-10-24: 83 objectives, 51 essential; needs Gavin's review)*
- **Assignments** for each module — `school/modules/*/assignments.md`
- **Rubrics** for each module — `school/modules/*/rubric.md`
- **Grading policy** — `school/governance/grading-and-assessment-policy.md`
- **Chapter plans** — all 24 share the same generic text for Class 1 and Class 2
- Attendance, late work, and conduct policies; teacher routines; student handbook

Already written and usable, or drafted: the scope and sequence, the Checkmark Production Method and its student booklet, the active syllabus, and the three module guides.

## 17. Decisions

**Made**

| Decision | Answer |
| --- | --- |
| School name | Checkmark School of Audio |
| Module 1 name | Music Production & Creative Sound Design |
| Brand | Light mode, earthy gold and browns, green as the learning accent |
| School website | Its own folder here, separate from checkmarkaudio.com |
| Unlocking | Calendar-based, every 2 weeks. Automatic when work is up to date; held and referred to the teacher when it is not. |
| Grading | Standard letter grades backed by percentages |
| Student messaging | Group discussion wall only; no private student-to-student messages |
| Minors | None today; portal is minor-friendly by default |
| Submission formats | Zip for full Ableton projects; stems, WAV, and MP3 also accepted |
| Teacher portal | Roster with active students first and tabs for past students; teacher directory; annotated lessons |
| Website Builder | Separate product; portal links to it |
| Checkmark Accountant | Downloadable app; portal links to the download |
| Landing page | Home, with Profile inside Settings |
| Messages and notifications | In the header |

**Open**

Each of these now has a draft answer in [open-questions.md](open-questions.md).


1. **Grading approach.** Approve "mastery during the program, a letter at the end" in section 6. If approved, the calculation of the end-of-module letter is still to be worked out.
2. **Minors plan (revisit).** A full plan for enrolling minors in the program, reviewed by a lawyer. See section 7.
3. **Submission size limit.** 2 GB per file is recommended in section 15. Approve with decision 8.
4. **Teacher portal suggestions.** Which of the 11 suggestions in section 8 to include.
5. **Patch Lab approach.** Approve "one product, two front doors" in section 9, or choose otherwise. Also: where the current versions of Patch Lab, Website Builder, and Accountant live.
6. **LinkedIn Learning (revisit).** A footnote idea for now. Decide later whether to get a school license.
7. **Labs.** Three questions: is each lab in the right chapter (section 12); should Module 2 Chapter 7 get a lab; and is the target 24 interactive lessons (one per chapter, as in the notes) or the 41 labs that exist as placeholders?
8. **How the portal is built.** Approve the recommendation in section 15.
9. **Passing mark.** What final percentage counts as passed. Decide with the grading breakdown.
10. **Deferred students.** What "deferred" means in practice: how long a place is held, and whether they resume where they stopped.
