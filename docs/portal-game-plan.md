# Portal Game Plan

For Bridget and Gavin to discuss · Draft 2 · 2026-10-24

The six headings follow the PORTAL item in the planning checklist. Full detail lives in [portal-structure.md](portal-structure.md); draft answers to every open question are in [open-questions.md](open-questions.md).

---

## The pitch in four steps

1. **Make it official.** Checkmark is not in New Mexico's Private Post-Secondary School Directory as authorized, accredited, or exempt. Contact NMHED's Private Post-Secondary Schools Division first to settle whether authorization is required. Until then, don't describe the program as accredited or state approved; pilot enrollment may need to wait for the answer.
2. **Write the program.** Objectives are drafted; rubrics, assignments, and annotated lessons are written a module ahead of students.
3. **Build the portal.** Pilot with Module 1 in about 5 months; full portal in about 12.
4. **Grow.** Outcome data, grants, ratings, accreditation later, and Patch Lab for other schools.

---

## 1. Overall plan

Build the Checkmark School of Audio portal in stages, and put it in front of real students as early as possible.

- **First release, the pilot:** the parts needed to run Module 1 for real. Sign-in, the lesson path with pacing, homework and submissions, mastery grading, the teacher roster and grading screen, and attendance.
- **Then:** notes, messaging, the discussion wall, and the rest of the teacher portal.
- **Then:** Patch Lab inside the portal, reporting for grants and licensing, and video.

Content is written **just ahead of the students**: Module 1's rubrics and assignments before the pilot, Module 2's before students reach it, and so on. Nobody has to write the whole year before launch.

---

## 2. The frame

How the pieces fit together.

```
                    ┌──────────────────────────────┐
  Public  ────────► │  School website              │  about the program, admissions,
                    │  (school-website/)           │  "Log in" button
                    └──────────────┬───────────────┘
                                   │ log in
        ┌──────────────────────────┼──────────────────────────┐
        ▼                          ▼                          ▼
┌───────────────┐        ┌──────────────────┐        ┌───────────────┐
│ Student       │        │ Teacher portal   │        │ Admin         │
│ portal        │        │ roster, grading, │        │ enrollment,   │
│ Home, Lessons │        │ attendance,      │        │ reports       │
│ Checklist,    │        │ annotated lessons│        │               │
│ Workspace,    │        └────────┬─────────┘        └───────┬───────┘
│ Tools         │                 │                          │
└───────┬───────┘                 │                          │
        └─────────────────────────┼──────────────────────────┘
                                  ▼
                    ┌──────────────────────────────┐
                    │  One shared database         │  students, progress, work,
                    │  (Supabase)                  │  grades, messages, files
                    └──────────────┬───────────────┘
                                   │ same handshake
                    ┌──────────────┴───────────────┐
                    ▼                              ▼
             ┌─────────────┐                ┌─────────────┐
             │ Labs        │                │ Patch Lab   │   built in: feel like
             │ 24 core     │                │             │   part of the portal
             └─────────────┘                └─────────────┘

   Linked out, separate:  Website Builder  ·  Checkmark Accountant (download)
```

The rule that holds it together: **everything students do is tied to a learning objective**, so progress, grades, and reports all come from the same records.

---

## 3. Where we are going

| Horizon | Goal |
| --- | --- |
| **Next 3 months** | Decisions made, Module 1 content written, a clickable prototype Gavin and Bridget have tried, the foundation built |
| **About 6 months** | Pilot running: current students using the portal for Module 1 |
| **About 12 months** | Full portal running a whole year: all three modules, messaging, Patch Lab inside, attendance and outcomes on record |
| **Year 2** | State authorization in place, a year of outcome data, applying for grants and ratings |
| **Year 3** | Patch Lab offered to other schools |

---

## 4. What we are building

**The pilot (first release)**

| For students | For teachers |
| --- | --- |
| Sign-in and Home page | Sign-in and roster (active first; Completed, Deferred, Withdrawn tabs) |
| Lessons: 24 chapters, locked / current / completed | Needs-attention list: held chapters, work to grade, students behind |
| Pacing: automatic unlocks, holds when work is missing | Decide on held chapters |
| Checklist and submissions (zip, WAV, MP3) | Grading screen: submission, rubric, feedback, audio player |
| Feedback and objectives met | Gradebook and objectives view |
| Core labs for Module 1 | Attendance |
| | Shared files per chapter |

**Second release:** note-taker (split screen and floating), discussion wall, teacher messages, notifications and email reminders, comments pinned to a moment in the audio, teacher directory, preview as student, annotated lessons.

**Third release:** Patch Lab inside the portal, resource lists, reports for grants and licensing, graduate outcomes, video slot, practice labs.

**The 24 core labs** (one per chapter; the other 18 existing labs become optional practice labs)

| Ch | Module 1 | Module 2 | Module 3 |
| --- | --- | --- | --- |
| 1 | Sound-Alike Reference Mapper | Get It to Recordable Level Lab | EQ Band Training Lab |
| 2 | MIDI vs Audio Lesson | Polar Pattern Visualizer | Static Mix Builder |
| 3 | Sound Palette Builder | Phase and Multi-Mic Recording Lab | Frequency Masking Lab |
| 4 | Drum Programming Grid Lab | Gain Staging While Recording | Reverb and Delay Space Lab |
| 5 | Bassline and Kick Relationship Lab | Vocal Recording Setup Lab | Reference Track Matching Lab |
| 6 | Section Energy Builder | Takes and Comping Lab | Mix Problem Diagnosis Game |
| 7 | Transition Builder | *New:* Tracked Audio FX & Automation Lab | LUFS and Loudness Meter Lesson |
| 8 | Beat / Production Template Builder | Recording Troubleshooting Simulator | Delivery Package Builder |

---

## 5. What programs we need

| Program | What for | Cost |
| --- | --- | --- |
| **GitHub** | Stores the code and its history | Free (account exists) |
| **Supabase Pro** | Accounts, database, file uploads | $25/month, includes 100 GB of files, then about 2¢ per GB. If the studio dashboard is already on Pro in the same account, a second project may cost less. |
| **Vercel Pro** | Puts the portal and school website online | $20/month per builder. The free tier is for non-commercial use only. |
| **Resend** | Reminder and notification emails | Free up to 3,000 emails a month; $20/month for 50,000 |
| **Domain name** | The school website and portal address | Roughly $15–20 a year |
| **Ableton Live** | Students' DAW | Students' own, or the Starter Pack |
| **Video hosting** | Video lessons, later | Decide in the third release |

**Estimated running cost: about $45–65 a month** to start.

Storage grows with student uploads. If each student uploads around 10 GB a year, ten students fill the included 100 GB. A simple rule keeps that in check: keep every final project, and remove drafts a year after graduation.

Prices are from public pricing pages and guides in October 2026; confirm before signing up.

---

## 6. Estimated master timeline

Assumes one person building part-time, about 10–15 hours a week with AI help, and Gavin writing and reviewing content alongside teaching. Weeks count from when building starts.

| Weeks | Building | Content (Gavin, Bridget) | Decisions and admin |
| --- | --- | --- | --- |
| **1–3** | Adjust the brand gold; clickable prototype of Home, Lessons, and the teacher roster with sample data | Edit the Module 1 objectives | Contact NMHED about state authorization; go through the open questions |
| **4–6** | Foundation: Supabase project, sign-in, roles, portal frame | Module 1 rubrics and assignments | Review the prototype together |
| **7–10** | Lessons and pacing: chapters, unlocks, holds | Module 1 annotated lessons; finish Module 1 objectives | |
| **11–18** | Homework loop: uploads, grading screen, gradebook, objectives view, attendance, teacher roster | Edit Module 2 objectives | Grading policy written into `school/governance/` |
| **15–20** | Module 1 core labs (8) | Module 2 rubrics and assignments | |
| **20–22** | Testing with Gavin; fixes | | Enroll pilot students |
| **≈ Week 22** | **Pilot starts: Module 1** | | Depends on NMHED's answer if authorization is required |
| **22–30** | Second release: notes, wall, messages, notifications, audio-pinned comments | Module 3 objectives, rubrics, and assignments | |
| **26–36** | Module 2 core labs (8); third release begins: Patch Lab handshake, resource lists | Annotated lessons for Module 2 | |
| **36–48** | Module 3 core labs (8); reports; video slot | Annotated lessons for Module 3 | First outcome report |

**Pilot in about 5 months. Full portal in about 12 months**, finishing as the first cohort finishes Module 3.

What would move the dates:

- **Faster:** more building hours a week, or a second builder.
- **Slower:** content not ready before students reach it. Content is the real critical path, more than the code.
- **Slower:** adding features mid-stream. New ideas go on a list for the next release.

---

## For the conversation

1. Does the pilot list in section 4 cover what you need to run Module 1? Anything to add or drop?
2. Is a pilot about 5 months out realistic for your enrollment calendar?
3. Who writes what? The timeline assumes Gavin edits objectives and rubrics, and Bridget runs the build.
4. Go through [open-questions.md](open-questions.md): accept the drafts, or mark the ones to change. Four need you: 5N (call NMHED) and 6B–6D (where the current tools live).
5. Read the Module 1 objectives in [../school/curriculum/learning-objectives-master-list.md](../school/curriculum/learning-objectives-master-list.md). They are the foundation everything else hangs on.

Sources for prices and rules: [Supabase pricing](https://supabase.com/pricing) · [Supabase upload limits](https://supabase.com/docs/guides/storage/uploads/file-limits) · [Vercel cost guide (MakerKit)](https://makerkit.dev/blog/saas/vercel-cost) · [Resend pricing](https://resend.com/pricing.md) · [NMHED Private Post-Secondary Schools](https://hed.nm.gov/resources-for-schools/private-post-secondary-schools) · [5.100.7 NMAC](https://www.srca.nm.gov/parts/title05/05.100.0007.html) · [Leave of absence limits (Northwest Career College)](https://www.northwestcareercollege.edu/school-catalog/leave-of-absence/) · [Resubmission policy (University of Washington CSE 121)](https://courses.cs.washington.edu/courses/cse121/23au/resubs/)
