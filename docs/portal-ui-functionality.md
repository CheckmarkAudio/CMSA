# Portal UI Functionality

Draft 1 · 2026-10-24 · For Bridget and Gavin

How each screen of the portal works: what is on it, what you can do there, and what happens next. Built from research into the most-used and best-regarded learning platforms, then fitted to Checkmark's decisions in [portal-structure.md](portal-structure.md).

This is about **function**, not looks. Colors and type come from the brand guide; layout comes later, in the clickable prototype.

---

## Part 1 · What the leading portals teach us

The most-used platforms: Canvas and Blackboard lead US colleges almost exactly tied; Google Classroom, Canvas, and Schoology hold nearly three-quarters of US schools. Alongside them we looked at learning apps known for motivation (Duolingo, Khan Academy), a music school's own portal (Point Blank), music classroom tools (Soundtrap), and a professional media review tool (Frame.io).

| Platform | What it does well | What we take | What we avoid |
| --- | --- | --- | --- |
| **Google Classroom** | Simplicity. Google split the single class feed into a Stream and a separate Classwork page because one feed got too crowded to find work in. | Keep conversation and work apart: the discussion wall never holds assignments. | Assignments announced only in a feed, where students miss them. |
| **Canvas** | A To Do list on the dashboard; modules with a green check for done items and an empty circle for not done; Recent Feedback on the course home. | Checkmarks and circles for done and not done. A "Recent feedback" panel on Home. | Its own guides warn the To Do list is only a reminder and the modules are the real source. Ours is generated from the assignments, so it is never out of step. |
| **Blackboard Ultra** | Teachers see who has gone quiet (days since last visit) and whose grades are dropping, and can message them from there. A per-student progress page. Private teacher notes. | The teacher's Needs-attention list and one page per student, with private notes. | Progress tracking switched off by default; ours is always on. |
| **Brightspace Pulse** | A mobile view of everything due, with a chart of the busiest days ahead. | A small "this week" strip on Home showing which days have work due. | Nothing; it is a good pattern. |
| **Khan Academy** | Skills move through clear levels (Attempted, Familiar, Proficient, Mastered), each with its own icon, and a count such as "3 of 22 skills to Proficient". | Objectives shown as Not yet / Meets / Exceeds chips, with a count such as "5 of 8 essential objectives met". | Showing mastery only as a bare percentage. Their own users asked for a visual bar instead. |
| **Duolingo** | A single guided path. Duolingo reports better reading and listening scores after switching to it. | The lesson path: one clear next chapter, future chapters visible but locked. | Users hated losing choice. Our answer: completed chapters stay open, and practice labs are always available. |
| **Point Blank** | One place for course materials, submissions, and tutor feedback; historically, a recorded video of a pro producer analysing the student's track. | Feedback lives next to the work it is about. Teachers can attach a short video or voice note. | Nothing specific. |
| **Soundtrap for Education** | Each student gets their own copy of the assignment project, with the teacher included, so work in progress can be reviewed. | "Start from template": the chapter's Ableton template is downloaded per student, named for them. | Nothing specific. Their in-browser DAW is not our model; students work in Ableton. |
| **Frame.io** | Comments pinned to a moment in a video; clicking one jumps to that moment; comments can be marked resolved. | Feedback pinned to a moment in the audio, with jump-to and resolved. | Built for video; we build it around a waveform. |

**One finding from usability research:** how each course is laid out affects students more than which platform it runs on (OHSU). So every chapter in the portal uses the **same page layout**, in the same order, every time.

---

## Part 2 · Design rules

These come straight from the research and from Checkmark's own UI standard (`brand/ui-layout-standard.md`).

1. **One clear next step.** Every student screen leads to one primary action. The first screen answers four questions: where am I, what do I do next, what am I making, and why does it matter.
2. **Work and conversation stay apart.** Assignments live in Lessons and the Checklist. The wall is for talk.
3. **One source of truth.** The Checklist, Home, the Lessons path, and the teacher's gradebook all read from the same assignments. Nothing is entered twice.
4. **Every chapter page looks the same.** Students learn the layout once.
5. **Progress is visible as levels, not just numbers.** Chips for Not yet / Meets / Exceeds; counts of objectives met; checkmarks for done.
6. **Feedback sits next to the work.** Never in a separate inbox only.
7. **Guided, not trapped.** The path is linear, but finished chapters and practice labs stay open.
8. **Works on a phone for checking, on a computer for working.** Students check what is due and read feedback on their phone; they submit Ableton projects from a computer.

---

## Part 3 · Student screens

### Header (every page)

- **Navigation:** Home · Lessons · Checklist · Workspace · Tools & Resources
- **Right side:** Notes button (opens the note-taker), bell (notifications), inbox (messages and wall), profile menu (Settings, Log out).
- **Program position** under the header on Home and Lessons: "Module 1 · Chapter 3 · Week 6 of 48".

### Home

The first screen after sign-in.

| Area | Shows | Does |
| --- | --- | --- |
| **Continue** (top, largest) | The current chapter: title, what you are making, and one button | "Continue Chapter 3" opens the chapter page where you left off |
| **Due next** | The next 3 checklist items, with due dates and status | Each opens its assignment. "See all" opens the Checklist |
| **This week** | Seven small day markers; days with work due are filled | Tapping a day lists what is due |
| **Recent feedback** | The latest teacher feedback, with its level chip | Opens the feedback on that submission |
| **Progress** | Module progress bar; "5 of 8 essential objectives met" | Opens the Lessons path |
| **Held chapter notice** (only when it applies) | "Chapter 4 is on hold until Chapter 3's mix plan is submitted" | Button: "Submit mix plan" |

### Lessons

The path through all 24 chapters, grouped by module.

- **Each chapter shows:** number, title, dates, and state.
  - **Completed:** check mark; opens normally.
  - **Current:** highlighted; "Continue" button.
  - **Locked:** greyed; title and one-line summary visible; shows "Opens Mar 14". Cannot be opened.
  - **Held:** shown like Current with a notice of what is missing.
- **Module headers** show the module's final project and its progress bar.
- **Practice labs** for any opened chapter are reachable from that chapter, so students always have something optional to explore.

### Chapter page

Every chapter uses this order:

1. **Header:** chapter number and title, dates, state.
2. **What you will learn:** the chapter's objectives as chips (Not yet / Meets / Exceeds), essential ones marked.
3. **What you are making:** the assignment in one sentence, its due date, and a **Submit** button.
4. **Core lab:** opens inside the page. Completion is recorded automatically.
5. **Files:** templates and session files from the teacher. "Download template" names the file for the student.
6. **Video:** empty slot until video lessons arrive. Hidden when empty.
7. **Practice labs:** optional.
8. **Your notes for this chapter:** notes taken while on this page, with "Open note-taker".

### Checklist

The master to-do list, generated from assignments.

- **Groups:** Overdue · Due this week · Coming up · Submitted (waiting for feedback) · Needs revision · Done.
- **Each item shows:** title, chapter, due date, status chip, and the objectives it covers.
- **Actions:** open, submit, resubmit.
- **Personal to-dos:** students can add their own items. They appear in the list with a different marker and never reach the teacher.

### Submitting work

The same flow from the Checklist, a chapter page, or Workspace.

1. Choose the assignment (already filled in when started from one).
2. Add files: drag and drop or browse. The page lists the formats this assignment accepts (for example ".zip project" or ".wav bounce") and rejects others with a plain message.
3. For a zipped Ableton project: a reminder to run **Collect All and Save** first.
4. Optional note to the teacher: "I wasn't sure about the low end in the chorus."
5. Upload shows progress and resumes if the connection drops. Large files continue in the background while the student moves on.
6. Confirmation: "Submitted. You'll get a notification when it has been reviewed." The checklist item moves to Submitted.

### Feedback and resubmission

What a student sees when work comes back.

- **Level per objective:** Not yet / Meets / Exceeds chips, with the teacher's comment on each.
- **Audio player** with the teacher's comments pinned along the waveform. Clicking a comment jumps to that moment.
- **Overall note** from the teacher, as text, voice, or a short video.
- **If anything is "Not yet":** a "Resubmit" button, the deadline for resubmitting, and how many resubmissions are left.
- Students can mark each pinned comment as **Fixed** before resubmitting, so the teacher sees what changed.
- **History:** every version stays visible, so progress over revisions is clear.

### Workspace

Where students keep their own work.

- **My submissions:** everything submitted, by chapter, with the latest feedback.
- **My notes:** all notes, filterable by chapter.
- **In progress:** files a student uploads for themselves without submitting, such as a draft to keep safe. Not visible to the teacher unless shared.

### Note-taker

Opened from the Notes button on any page.

- **Three ways to show it:** a panel beside the page (split screen), a floating window that can be moved, or full screen.
- **Notes are tied to where they were taken.** A note started on Chapter 3 is filed under Chapter 3 automatically.
- **Timestamps:** while a lab or video is playing, a button inserts the current time into the note.
- **Saves as you type.** Works on a phone in full-screen mode.

### Tools & Resources

- **Tools:** Patch Lab (opens inside the portal), Website Builder (opens in a new tab), Checkmark Accountant (download link).
- **Resources:** Plugins (free and optional), Gear, Video, Dictionary. Search across all of them.
- **Dictionary terms are linked** wherever they appear in lessons: hovering "proximity effect" shows its definition.

### Messages and the bell

- **Bell:** new feedback, upcoming and overdue work, chapter opened or held, replies. Each notification opens the thing it is about. Settings let students choose which also come by email.
- **Inbox, two tabs:** **Teacher** (private conversation with their teacher, on the record) and **Wall** (the group discussion, visible to teachers). Students can report a post.

### Settings

Profile (picture, name, about, areas of interest), contact details (visible only to teachers), notification choices, light or dark appearance.

---

## Part 4 · Teacher screens

### Teacher Home

Built like Blackboard's activity view: a list of what needs action, most urgent first.

| Group | Shows | Action |
| --- | --- | --- |
| **Decisions waiting** | Chapters on hold, with what is missing | Open anyway · Hold until submitted · Set catch-up date |
| **To review** | Submissions waiting, oldest first, with how long they have waited | Open the grading screen |
| **Students behind** | Overdue work, or no visit for 7 days | Message the student · Open their page |
| **Today's class** | Who is expected; attendance not yet taken | Take attendance |

### Roster

- **Tabs:** Active (default) · Completed · Deferred · Withdrawn.
- **Each row:** name, photo, current chapter, status (on track, behind, on hold), objectives met, last visit, phone, email.
- **Past students:** final grade and passed or failed.
- **Search and sort** by name, chapter, or status.

### Student page

One page per student: progress through the path, objectives met, every submission and its feedback, attendance, messages, contact details, and **private teacher notes** that the student never sees.

### Grading screen

Everything on one screen, like Canvas's SpeedGrader:

- **Left:** the submission. Audio files play on a waveform; zip projects show their contents and can be downloaded.
- **Right:** the rubric, one row per objective, with Not yet / Meets / Exceeds buttons and a comment box for each.
- **Pinned comments:** click the waveform to pin a comment at that moment.
- **Overall note:** typed, or recorded as voice or a short video.
- **Buttons:** Return to student · Save draft · Next submission.
- The student's earlier versions and comments are one click away.

### Gradebook and objectives view

- **Gradebook:** rows are students, columns are assignments; each cell shows status or level. Filter by module.
- **Objectives view:** rows are students, columns are objectives; each cell shows the level reached. Essential objectives are marked, so it is clear who is on track to pass.
- **End of module:** the letter and percentage are calculated here for the teacher to review and confirm.

### Attendance

One screen per class: the class list, each marked Present, Late, Absent, or Excused, with an optional note. Taken from Teacher Home in one tap.

### Annotated lessons

The chapter page as the student sees it, with the teacher's layer on top: objectives highlighted, discussion points, common mistakes, timing for the 4-hour class, gear setup, and what to collect. A toggle switches to the plain student view ("Preview as student").

---

## Part 5 · Key flows end to end

**A normal week, student:** Home shows "Continue Chapter 3" → opens the chapter → plays the core lab → downloads the template → works in Ableton → submits a zip from the chapter page → Home shows it under Submitted.

**Feedback loop:** teacher grades → student gets a bell notification and an email → opens feedback → plays the pinned comments → fixes the mix → marks comments Fixed → resubmits → teacher sees the changes and the new version side by side.

**Unlock day:** Chapter 4's date arrives. If all of Chapter 3's work is submitted, Chapter 4 opens and the student is notified. If not, Chapter 4 is held, the student sees what is missing on Home, and the teacher sees a decision waiting.

**Falling behind:** a student has overdue work and has not signed in for 7 days → they appear under Students behind → the teacher messages them from there.

---

## Part 6 · Open design questions

1. **Who sees the wall:** all students together, or one wall per group? Draft: everyone (question 3B).
2. **Teacher reply time:** should the portal show students how long feedback usually takes? Draft: yes, as a typical time, not a promise.
3. **Personal to-dos:** keep them in the Checklist, or only in Workspace? Draft: the Checklist, marked as personal.
4. **"Students behind" threshold:** 7 days without a visit, or a different number?
5. **Voice and video feedback:** in the first release, or the second? Draft: second; text and pinned comments first.
6. **Dark mode:** offer it from the start? The brand guide is light-first; dark could come later.

---

## Sources

- Market share: [ListEdTech, K-12 LMS market May 2026](https://listedtech.com/blog/k-12-lms-market-update-insights-may-2026/) · [EdScoop, Canvas edges out Blackboard](https://edscoop.com/canvas-edges-out-blackboard-in-lms-market-share)
- Google Classroom: [Google, "Meet the new Google Classroom"](https://blog.google/outreach-initiatives/education/time-refresh-meet-new-google-classroom)
- Canvas: [St. Johns River State College student guide](https://learningresources.sjrstate.edu/StudentsGuidetoCanvas/Navigating) · [Montana State grading tools](https://wwwtest.montana.edu/ecat/help/instructors/tutorials-recommended/grading-tools/index.html)
- Blackboard: [Anthology, Learn Ultra top 10](https://community.anthology.com/content/pdf/BlackboardLearn/Top10NewThingsLearnUltraApril2023.pdf) · [University of Reading progress tracking](https://sites.reading.ac.uk/TEL-Support-Staff/ultra-progress-tracking/)
- Brightspace Pulse: [DePaul Teaching Commons](https://resources.depaul.edu/teaching-commons/teaching-guides/technology/desire2learn/Pages/Pulse.aspx)
- Khan Academy: [Skill progress help article](https://support.khanacademy.org/hc/articles/47078681852045-Where-can-I-view-my-skill-progress-in-Khan-Academy-Reimagined)
- Duolingo: [Duolingo blog, new home screen](https://blog.duolingo.com/new-duolingo-home-screen-design/) · [UX Collective critique](https://uxdesign.cc/down-the-wrong-path-the-disaster-of-the-latest-duolingo-ui-update-a4cdd1e6ea1c)
- Point Blank: [Point Blank rebrand and VLE](https://www.pointblankmusicschool.com/blog/pointblank-has-officially-launched-its-new-branding/) · [DJ Mag, Point Blank Online](https://direct.djmag.com/pointblank/see-how-point-blank-online-works-student%E2%80%99s-perspective)
- Soundtrap: [Tech & Learning, Soundtrap](https://techlearning.com/how-to/soundtrap-how-to-use-it-to-teach)
- Frame.io: [Adobe, team review with Frame.io](https://www.adobe.com/learn/premiere-pro/web/team-review-with-frame-io)
- Course design over platform: [OHSU poster (Quality Matters)](https://ftp.qualitymatters.org/sites/default/files/presentations/Poster_PDF_Bailey.pdf)
