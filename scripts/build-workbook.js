// Builds docs/Portal Completion Workbook.docx: the fill-in version of the completion booklet.
// Run: npm run workbook
const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType,
  ShadingType, AlignmentType, HeadingLevel, BorderStyle, LevelFormat, PageBreak,
  Footer, Header, PageNumber, VerticalAlign, HeightRule,
} = require("docx");

// ---------- Palette and type ----------
const C = { ink: "2F2B28", muted: "655B50", faint: "9A8F82", line: "DCCBB7", gold: "A8843A", brown: "7F573E", paper: "F7F4EE", answer: "FFFDF8" };
const STATUS = {
  "Have": { text: "3F5F42", fill: "E0EADB" }, "Drafted": { text: "7A5E22", fill: "EFE2C4" },
  "Missing": { text: "8A4532", fill: "F0D8CE" }, "Needs B/G": { text: "44596A", fill: "DAE4E7" },
  "Later": { text: "655B50", fill: "EEEAE3" },
};
const LABEL = { "Needs B/G": "Needs Bridget/Gavin" };
const FONT = "Arial", DISPLAY = "Georgia", W = 9360, BOX = "☐";

// ---------- Program facts ----------
const CH = {
  1: ["Hooks, Layers & Arrangement Planning", "Drum Kit Creation & Sample Library Building", "Plugins, Synthesis & Sound Design Basics", "Drum Programming & Rhythm Theory", "Harmony, Melody & Bass Writing", "Arrangement Execution & Session Polish", "Transitions, Effects & Automation", "Final Project Export & Template Creation"],
  2: ["Signal Flow & Tube Preamp Shootout", "Microphone Shootout & Polar Pattern Testing", "Multi-Mic Setups & Acoustic Evaluation", "Instrument Tracking & Hardware Integration", "Vocal Tracking With Analog Chains", "Editing, Comping & Session Cleanup", "FX & Automation For Tracked Audio", "Studio Workflow, Troubleshooting & Review"],
  3: ["Critical Listening & Analyzing Pro Mixes", "Session Setup, Basic Balance & Panning", "Masking Solutions With EQ & Compression", "Time-Based Effects & Creative Automation", "Mix Planning Using Reference Tracks", "Full Personal Song Mix Using Top-Down Method", "Mastering: Loudness, EQ & Stereo Imaging", "Final Review, Delivery & Class Presentation"],
};
const MOD = { 1: "Music Production & Creative Sound Design", 2: "Studio Recording & Audio Engineering", 3: "Mixing, Mastering & Delivery" };
const MODDIR = { 1: "module-01-production-sound-design", 2: "module-02-recording-engineering", 3: "module-03-mixing-mastering-delivery" };
const FINAL = {
  1: "A fully arranged track modeled after a professional reference, with a templated, premixed session ready for reuse.",
  2: "A fully tracked version of the Module 1 song, with professional mic placement, comped vocals, and clean edits.",
  3: "A fully mixed and mastered version of the Module 1 song.",
};
const CORE = {
  1: ["Sound-Alike Reference Mapper", "MIDI vs Audio Lesson", "Sound Palette Builder", "Drum Programming Grid Lab", "Bassline and Kick Relationship Lab", "Section Energy Builder", "Transition Builder", "Beat / Production Template Builder"],
  2: ["Get It to Recordable Level Lab", "Polar Pattern Visualizer", "Phase and Multi-Mic Recording Lab", "Gain Staging While Recording", "Vocal Recording Setup Lab", "Takes and Comping Lab", "New: Tracked Audio FX & Automation Lab", "Recording Troubleshooting Simulator"],
  3: ["EQ Band Training Lab", "Static Mix Builder", "Frequency Masking Lab", "Reverb and Delay Space Lab", "Reference Track Matching Lab", "Mix Problem Diagnosis Game", "LUFS and Loudness Meter Lesson", "Delivery Package Builder"],
};
const PRACTICE = [
  ["M1 · Ch 1", "Arrangement Map Builder"], ["M1 · Ch 1", "Layering Without Clutter Lab"], ["M1 · Ch 5", "Chord Progression Builder"], ["M1 · Ch 5", "Melody Writing Lab"],
  ["M2 · Ch 1", "Mic / Instrument / Line / Speaker Level Lab"], ["M2 · Ch 1", "Cable Type Lab"], ["M2 · Ch 2", "Microphone Type Comparison Lab"], ["M2 · Ch 2", "Phantom Power Safety Lab"],
  ["M2 · Ch 3", "Mic Positioning Lab"], ["M2 · Ch 4", "Interface and Input Selection Lab"], ["M2 · Ch 4", "Guitar Recording Choice Lab"], ["M2 · Ch 5", "Headphone Mix Builder"],
  ["M3 · Ch 1", "Frequency Spectrum Explorer"], ["M3 · Ch 3", "Compressor Controls Simulator"], ["M3 · Ch 3", "Vocal Compression Chain Builder"], ["M3 · Ch 4", "Automation Lab"],
  ["M3 · Ch 7", "Mastering Chain Builder"], ["M3 · Ch 8", "Export Settings Lesson"],
];
const chapterLabels = (m) => CH[m].map((t, i) => `Ch ${i + 1} · ${t}`);

// ---------- Item kinds ----------
// box: open answer box · slots: numbered rows (labels, optional drafts) · fields: labeled blanks
// choice: tick one option, then a notes box · checks: checkbox list · grid: blank table · decide: decision table
const SECTIONS = [
  {
    title: "Make It Official",
    about: "Get a clear answer from New Mexico before the pilot, and make sure nothing public overstates the school's status.",
    items: [
      { title: "Contact NMHED's Private Post-Secondary Schools Division", status: "Needs B/G", need: "Ask whether Checkmark needs state authorization or qualifies for an exemption.", where: "docs/open-questions.md (5N); hed.nm.gov",
        kind: "fields", fields: ["Date contacted", "Person spoken with", "Their phone or email"], then: { kind: "choice", options: ["Authorization required", "Exempt", "Waiting for an answer"], box: "What they said, and next steps" } },
      { title: "Application materials, if authorization is required", status: "Missing", need: "List what NMHED asks for. Usually a curriculum, student policies, and financial statements.", where: "To be created",
        kind: "slots", count: 6, head: ["#", "Material NMHED asks for", "Have it?"], extraCol: BOX },
      { title: "Surety bond, if required", status: "Later", need: "The state sets the amount.", where: "To be confirmed with NMHED",
        kind: "fields", fields: ["Required amount", "Due by", "Bond company"] },
      { title: "Tuition, refund, and cancellation policy", status: "Missing", need: "No policy exists yet. State applications typically require one.", where: "school/governance/ (new file)",
        kind: "fields", fields: ["Tuition for the full program", "Price per module, if sold separately", "Payment schedule", "Deposit"], then: { kind: "box", label: "Refund and cancellation rules", lines: 4 } },
      { title: "Public wording check", status: "Needs B/G", need: "Make sure no page says \"accredited\" or \"state approved\". The BBB badge is fine as a business rating.", where: "checkmarkaudioschool.com",
        kind: "checks", labels: ["Home page", "About page", "Programs page", "Curriculum page", "Admissions page", "Gallery page", "Course guide PDF"], then: { kind: "box", label: "Wording that needs changing", lines: 2 } },
      { title: "Recording Connection relationship", status: "Needs B/G", need: "Their Albuquerque page lists Checkmark's address. What is the arrangement?", where: "recordingconnection.com",
        kind: "box", lines: 3 },
      { title: "Education attorney consult (optional)", status: "Needs B/G", need: "Review authorization and student enrollment agreements.", where: "None",
        kind: "fields", fields: ["Attorney", "Date", "Advice"] },
    ],
  },
  {
    title: "Program Foundations",
    about: "The documents that define the program as a whole. Most are done; the learning objectives need Gavin's review.",
    items: [
      { title: "Syllabus, scope and sequence, Production Method, program map", status: "Have", need: "Done. Note anything that needs updating for the 12-month format.", where: "school/governance/syllabus/; school/curriculum/; school/start-here/",
        kind: "box", lines: 2 },
      { title: "Review the Module 1 learning objectives, chapter by chapter", status: "Drafted", need: "Tick each chapter once its objectives are right, or write the changes.", where: "school/curriculum/learning-objectives-master-list.md",
        kind: "slots", labels: chapterLabels(1), head: ["Chapter", "Approved", "Changes"], extraCol: BOX, labelWidth: 3400, extraFirst: true },
      { title: "Review the Module 2 and Module 3 objectives", status: "Drafted", need: "Can wait until Module 1 is settled.", where: "school/curriculum/learning-objectives-master-list.md",
        kind: "checks", labels: ["Module 2 approved", "Module 3 approved"], then: { kind: "box", label: "Changes", lines: 3 } },
      { title: "Portfolio outcomes: what a graduate hands in", status: "Missing", need: "List what every graduate leaves with: files, sessions, presentation.", where: "school/curriculum/portfolio-outcomes.md",
        kind: "slots", count: 6, head: ["#", "Portfolio item"] },
      { title: "Standards and competencies", status: "Missing", need: "Claude can draw these from the approved objectives. Add anything Gavin wants included.", where: "school/curriculum/standards-and-competencies.md",
        kind: "box", lines: 3 },
    ],
  },
  {
    title: "Policies",
    about: "Every policy is a placeholder today. Write the key rules in your own words; ChatGPT and Claude will turn them into finished policy text.",
    items: [
      { title: "Academic calendar", status: "Missing", need: "Drives the lesson unlock dates.", where: "school/governance/academic-calendar.md",
        kind: "fields", fields: ["Next cohort start date", "Class day and time", "Breaks and holidays", "Graduation date"] },
      { title: "Grading and assessment policy", status: "Drafted", need: "Decisions are drafted in section 7 (questions 2A–2H). Note anything to add.", where: "school/governance/grading-and-assessment-policy.md", kind: "box", lines: 2 },
      { title: "Late work and makeup policy", status: "Drafted", need: "Pacing and resubmission rules are drafted. Note anything to add.", where: "school/governance/late-work-and-makeup-policy.md", kind: "box", lines: 2 },
      { title: "Leave and deferral policy", status: "Drafted", need: "Draft: up to 180 days in 12 months (question 5M).", where: "school/governance/ (new file)", kind: "box", lines: 2 },
      { title: "Attendance policy", status: "Missing", need: "What counts as absent or late, and what happens next.", where: "school/governance/attendance-policy.md", kind: "slots", count: 4, head: ["#", "Key rule"] },
      { title: "Student code of conduct", status: "Missing", need: "Studio professionalism, respect, discussion wall rules.", where: "school/governance/student-code-of-conduct.md", kind: "slots", count: 5, head: ["#", "Key rule"] },
      { title: "Studio safety policy", status: "Missing", need: "Hearing protection, power, cables, phantom power.", where: "school/governance/studio-safety-policy.md", kind: "slots", count: 5, head: ["#", "Key rule"] },
      { title: "Equipment use policy", status: "Missing", need: "Booking, damage, what may leave the studio.", where: "school/governance/equipment-use-policy.md", kind: "slots", count: 4, head: ["#", "Key rule"] },
      { title: "Parent and student communication policy", status: "Missing", need: "The messaging rules are in the plan, section 7. Note anything to add.", where: "school/governance/parent-student-communication-policy.md", kind: "box", lines: 2 },
      { title: "Privacy and student records policy", status: "Missing", need: "Who sees what, and how long records are kept.", where: "school/governance/ (new file)", kind: "fields", fields: ["Keep student records for", "Who can see them", "Other rules"] },
      { title: "Student handbook", status: "Missing", need: "Assembled from the policies above once they are approved.", where: "school/students/student-handbook.md", kind: "box", lines: 2 },
      { title: "Plan for enrolling minors", status: "Later", need: "When a minor applies. Needs a lawyer's review.", where: "None", kind: "box", lines: 2 },
    ],
  },
  ...[1, 2, 3].map((m) => ({
    title: `Module ${m} Content`,
    about: `Module ${m}: ${MOD[m]}. Everything this module needs before students reach it.${m === 1 ? " Module 1 comes first: it is needed for the pilot." : ""}`,
    items: [
      { title: "Assignments (8): one per chapter", status: "Missing", need: "In a sentence, what the student makes in each chapter.", where: `school/modules/${MODDIR[m]}/assignments.md`,
        kind: "slots", labels: chapterLabels(m), head: ["Chapter", "Assignment idea"], labelWidth: 3400 },
      { title: "Final project brief", status: "Missing", need: `Current goal: ${FINAL[m]}`, where: `school/modules/${MODDIR[m]}/final-project-brief.md`, kind: "box", label: "Changes or details to add", lines: 3 },
      { title: "Chapter files (8): templates and session files", status: "Missing", need: "What students download for each chapter: an Ableton template, a session, samples.", where: `school/modules/${MODDIR[m]}/chapter-…/files/`,
        kind: "slots", labels: chapterLabels(m), head: ["Chapter", "File(s) to provide"], labelWidth: 3400 },
      { title: "Chapter plans (8) and annotated lessons (8)", status: "Missing", need: "Tick each when written and approved.", where: `school/modules/${MODDIR[m]}/chapter-…/chapter-plan.md; teacher-notes.md`,
        kind: "grid", head: ["Chapter", "Plan", "Annotated"], widths: [5160, 2100, 2100], rows: chapterLabels(m).map((l) => [l, BOX, BOX]) },
      { title: "Rubric, student workbook, knowledge organizer, interactive notebook", status: "Missing", need: "Tick each when written and approved.", where: `school/modules/${MODDIR[m]}/`,
        kind: "choice", options: ["Rubric", "Student workbook", "Knowledge organizer", "Interactive notebook"] },
    ],
  })),
  {
    title: "Labs",
    about: "One required core lab per chapter (24), and 18 optional practice labs. Write your choice, or leave it blank to keep the draft.",
    items: [
      ...[1, 2, 3].map((m) => ({
        title: `Module ${m} core labs (8)`, status: "Missing", need: m === 2 ? "Chapter 7 needs a new lab." : "Build order: Module 1 before the pilot.", where: `school/modules/${MODDIR[m]}/chapter-…/labs/`,
        kind: "slots", labels: chapterLabels(m), drafts: CORE[m], head: ["Chapter", "Draft core lab", "Your choice"], labelWidth: 2900, draftWidth: 2900,
      })),
      { title: "Practice labs (18)", status: "Later", need: "Keep, cut, or move each. Built after the core set.", where: "Same chapter folders",
        kind: "grid", head: ["Where", "Practice lab", "Keep", "Notes"], widths: [1300, 3600, 800, 3660], rows: PRACTICE.map(([w, n]) => [w, n, BOX, ""]) },
      { title: "Restyle lab pages to the earth-tone brand", status: "Missing", need: "Claude does this. Note any preferences.", where: "All lab pages", kind: "box", lines: 2 },
    ],
  },
  {
    title: "Teacher Materials and Operations",
    about: "How classes run and how the school runs. Jot the key points; the drafts get written from your notes.",
    items: [
      { title: "How a typical 4-hour class runs", status: "Missing", need: "For the instructional playbook and class routines.", where: "school/teacher/instructional-playbook.md",
        kind: "grid", head: ["Part of class", "About how long", "What happens"], widths: [2600, 1600, 5160], rows: [["Opening", "", ""], ["Teaching and demo", "", ""], ["Studio time", "", ""], ["Critique", "", ""], ["Wrap-up", "", ""]] },
      { title: "Feedback and critique framework", status: "Missing", need: "Tied to Not yet / Meets / Exceeds.", where: "school/teacher/feedback-and-critique-framework.md", kind: "box", lines: 2 },
      { title: "Substitute teacher guide and troubleshooting guide", status: "Missing", need: "What a substitute must know; common studio problems and fixes.", where: "school/teacher/", kind: "box", lines: 3 },
      { title: "Admissions process: from inquiry to first class", status: "Missing", need: "The steps, in order.", where: "school/operations/admissions-process.md", kind: "slots", count: 6, head: ["Step", "What happens"] },
      { title: "Enrollment checklist", status: "Missing", need: "Everything a new student completes before class 1.", where: "school/operations/enrollment-checklist.md", kind: "slots", count: 6, head: ["#", "Item", "Done"], extraCol: BOX },
      { title: "Starter pack contents and prices", status: "Missing", need: "What the optional starter pack includes.", where: "school/operations/starter-pack-options.md",
        kind: "grid", head: ["Item", "Product", "Price"], widths: [2400, 4960, 2000], rows: [["Audio interface", "", ""], ["Headphones", "", ""], ["Microphone", "", ""], ["Ableton Live license", "", ""], ["Cables", "", ""], ["Other", "", ""]] },
      { title: "Studio gear inventory", status: "Missing", need: "The gear students use in class.", where: "school/studio/gear-inventory.md",
        kind: "grid", head: ["Item", "Make and model", "Qty", "Notes"], widths: [2200, 3600, 800, 2760], rows: Array.from({ length: 8 }, () => ["", "", "", ""]) },
      { title: "Session file standards", status: "Missing", need: "File naming; Collect All and Save before zipping.", where: "school/studio/session-file-standards.md", kind: "box", lines: 2 },
      { title: "Instructor handoff and end-of-module admin", status: "Missing", need: "What happens when a student changes teacher, and at the end of each module.", where: "school/operations/", kind: "box", lines: 3 },
      { title: "Quizzes, skills checks, critiques, portfolio review", status: "Missing", need: "Written module by module.", where: "school/assessments/", kind: "box", lines: 2 },
    ],
  },
  {
    title: "Decisions",
    about: "Every open question has a draft answer. Tick Accept, or write your change. Full wording is in docs/open-questions.md.",
    items: [
      { title: "Unlocking and pacing", status: "Drafted", need: "", where: "docs/open-questions.md [1]", kind: "decide", rows: [
        ["1A", "Pacing tracked per student, not per class", "Yes"], ["1B", "A missed class doesn't move the calendar", "Yes"],
        ["1C", "\"Up to date\" means submitted, even if not graded", "Yes"], ["1D", "Held chapter: open anyway, hold until submitted, or set a catch-up date", "Yes"]] },
      { title: "Grading", status: "Drafted", need: "", where: "docs/open-questions.md [2]", kind: "decide", rows: [
        ["2A", "Scale: A 90+, B 80+, C 70+, D 60+, F below 60", "Yes"], ["2B", "Plus and minus grades", "No"],
        ["2D", "Module letter: Not yet 0, Meets 85, Exceeds 100, averaged", "As drafted"], ["2E", "Mastery during the program, letter at the end", "Yes"],
        ["2F", "Three levels: Not yet, Meets, Exceeds", "Yes"], ["2G", "Passing means every essential objective met", "Yes"],
        ["2H", "Resubmissions: 2 within 2 weeks; finals 1", "As drafted"]] },
      { title: "Messaging and student safety", status: "Drafted", need: "", where: "docs/open-questions.md [3]", kind: "decide", rows: [
        ["3A", "No private student-to-student messages; wall only", "Yes"], ["3B", "One wall for all students", "One wall"],
        ["3C", "Teacher messages on record, readable by admin", "Yes"], ["3D", "Other students see name, picture, interests only", "Yes"],
        ["3E", "Record date of birth and a guardian contact", "Yes"]] },
      { title: "Submissions", status: "Drafted", need: "", where: "docs/open-questions.md [4]", kind: "decide", rows: [
        ["4A", "Require Collect All and Save before zipping", "Yes"], ["4B", "Each assignment states its file type", "Yes"],
        ["4C", "Reject other file types", "Yes"], ["4D", "2 GB per file to start", "Yes"]] },
      { title: "Teacher portal", status: "Drafted", need: "", where: "docs/open-questions.md [5]", kind: "decide", rows: [
        ["5A", "Needs-attention list", "Release 1"], ["5B", "Student page with private notes", "Release 1"], ["5C", "Grading screen with audio player", "Release 1"],
        ["5D", "Comments pinned to the audio", "Release 2"], ["5E", "Gradebook", "Release 1"], ["5F", "Objectives view", "Release 1"], ["5G", "Attendance", "Release 1"],
        ["5H", "Fuller annotated lessons", "Over time"], ["5I", "Preview as student", "Release 2"], ["5J", "Announcements", "With the wall"],
        ["5K", "Graduate outcomes", "Later"], ["5L", "Teachers see own students; admins see all", "Yes"], ["5M", "Deferral: up to 180 days in 12 months", "As drafted"]] },
      { title: "Tools, labs, technology, other", status: "Drafted", need: "", where: "docs/open-questions.md [6], [8], [9], [10]", kind: "decide", rows: [
        ["6A", "Patch Lab: its own product, built into the portal", "Yes"], ["8A", "24 core labs plus 18 practice labs", "Yes"],
        ["8B", "Keep the current lab placement", "Yes"], ["8C", "New core lab for Module 2, Chapter 7", "Yes"],
        ["9A", "Same technology as Dashboard-V3", "Yes"], ["9B", "Student data in its own Supabase project", "Yes"],
        ["9C", "Paid Supabase plan (about $25/month)", "Yes"], ["10A", "Home replaces Profile as the landing page", "Yes"],
        ["10B", "Messages and notifications in the header", "Yes"], ["10C", "Move studio website planning out of CHECKMARK_SCHOOL", "Yes"],
        ["10D", "Archive the original CHECKMARK_SCHOOL folder", "Yes, after review"], ["10E", "Adjust the brand gold", "Yes"]] },
    ],
  },
  {
    title: "Portal Setup",
    about: "Accounts and choices needed before building starts.",
    items: [
      { title: "Push the project to GitHub", status: "Needs B/G", need: "The GitHub repository exists but is empty.", where: "github.com/CheckmarkAudio/CMSA", kind: "choice", options: ["Yes, push it", "Not yet"] },
      { title: "Portal web address", status: "Needs B/G", need: "For example, portal.checkmarkaudioschool.com.", where: "checkmarkaudioschool.com", kind: "fields", fields: ["Address"] },
      { title: "Accounts", status: "Missing", need: "Who owns each account, and whether it is set up.", where: "supabase.com; vercel.com; resend.com",
        kind: "grid", head: ["Service", "Account owner", "Plan", "Set up"], widths: [2400, 3200, 2400, 1360], rows: [["Supabase (database, files)", "", "Pro", BOX], ["Vercel (hosting)", "", "Pro", BOX], ["Resend (email)", "", "Free", BOX]] },
      { title: "Clickable prototype feedback", status: "Missing", need: "After trying the prototype: what works, what doesn't.", where: "portal/", kind: "box", lines: 4 },
    ],
  },
  {
    title: "Portal Features",
    about: "What gets built, and when. Tick a different release if you want something sooner or later.",
    items: [
      { title: "Release 1: the pilot", status: "Missing", need: "Everything needed to run Module 1.", where: "portal/; teacher-portal/",
        kind: "grid", head: ["Feature", "Release 1", "Later", "Notes"], widths: [4200, 1100, 1100, 2960], rows: [
          "Sign-in and roles", "Student Home page", "Lesson path and pacing", "Checklist and submissions", "Mastery grading and feedback", "Teacher roster",
          "Needs-attention list", "Grading screen with audio player", "Gradebook and objectives view", "Attendance", "Shared files per chapter"].map((f) => [f, "☒", BOX, ""]) },
      { title: "Releases 2 and 3", status: "Later", need: "After the pilot.", where: "portal/; teacher-portal/; tools/",
        kind: "grid", head: ["Feature", "Release", "Sooner", "Notes"], widths: [4200, 1100, 1100, 2960], rows: [
          ["Note-taker", "2"], ["Discussion wall, teacher messages, announcements", "2"], ["Notifications and email reminders", "2"], ["Comments pinned to the audio", "2"],
          ["Teacher directory and preview as student", "2"], ["Annotated lessons view", "2"], ["Patch Lab inside the portal", "3"], ["Tools and resources page", "3"],
          ["Reports for the state and grant makers", "3"], ["Graduate outcomes", "3"], ["Video lessons", "3"]].map(([f, r]) => [f, r, BOX, ""]) },
    ],
  },
  {
    title: "Tools and Resources",
    about: "Where the existing tools live, and the lists students will use. Grok can research the lists; add your own picks here.",
    items: [
      { title: "Where the existing tools live", status: "Needs B/G", need: "A link or folder for each.", where: "tools/",
        kind: "fields", fields: ["Patch Lab", "Website Builder", "Checkmark Accountant (download)", "Checkmark YouTube learning playlist"] },
      { title: "Free plugins: your picks by category", status: "Missing", need: "Leave blank to let Grok research it (task T-01).", where: "resources/plugins/",
        kind: "slots", labels: ["EQ", "Compression", "Saturation", "Reverb", "Delay", "Modulation", "Metering and loudness", "Synthesizers", "Samplers and drums", "Utility"], head: ["Category", "Plugins"], labelWidth: 2600 },
      { title: "YouTube channels to recommend", status: "Missing", need: "Leave blank to let Grok research it (task T-02).", where: "resources/video/",
        kind: "slots", labels: ["Module 1 · Production", "Module 1 · Production", "Module 2 · Recording", "Module 2 · Recording", "Module 3 · Mixing and mastering", "Module 3 · Mixing and mastering"], head: ["Module", "Channel or playlist"], labelWidth: 3000 },
      { title: "Recommended gear by budget", status: "Missing", need: "Leave blank to let Grok research it (task T-11).", where: "resources/gear/",
        kind: "slots", labels: ["Starter (about $300)", "Solid (about $800)", "Serious (about $2,000)"], head: ["Budget", "What to buy"], labelWidth: 2600 },
      { title: "Keyword dictionary: terms that must be in it", status: "Missing", need: "ChatGPT drafts it from the objectives (task T-09).", where: "resources/dictionary/", kind: "box", lines: 3 },
      { title: "LinkedIn Learning", status: "Later", need: "Parked as an idea; probably a school license.", where: "resources/linkedin-learning/", kind: "box", lines: 1 },
    ],
  },
  {
    title: "School Website",
    about: "checkmarkaudioschool.com is live, but describes the older format.",
    items: [
      { title: "Program length", status: "Needs B/G", need: "The site says 2-month modules and a 6-month package. The plan is 12 months.", where: "checkmarkaudioschool.com",
        kind: "choice", options: ["12 months (the plan)", "6 months (the website)", "Other"], box: "Notes", boxLines: 1 },
      { title: "Pages the school website needs", status: "Missing", need: "What each page must say. ChatGPT can draft this (task T-12).", where: "school-website/",
        kind: "slots", labels: ["Home", "Program", "Curriculum", "Admissions", "Tuition", "FAQ", "About", "Contact", "Student log in"], head: ["Page", "Must say"], labelWidth: 2200 },
      { title: "Course guide download", status: "Needs B/G", need: "Describes the 6-month format.", where: "checkmarkaudioschool.com", kind: "choice", options: ["Update it", "Remove it", "Keep as is"] },
    ],
  },
  {
    title: "Grow",
    about: "For later, once the portal has run for a while. Jot ideas any time.",
    items: [
      { title: "Grants to look into", status: "Later", need: "Grok can research these (task T-07).", where: "docs/research/grants.md", kind: "slots", count: 4, head: ["#", "Grant or funder"] },
      { title: "Outcome report, accreditation, Patch Lab sales", status: "Later", need: "", where: "docs/portal-game-plan.md", kind: "box", lines: 3 },
    ],
  },
];

// ---------- Helpers ----------
const thin = { style: BorderStyle.SINGLE, size: 4, color: C.line };
const borders = { top: thin, bottom: thin, left: thin, right: thin };
const none = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const run = (text, o = {}) => new TextRun({ text, font: o.font || FONT, size: o.size || 20, bold: o.bold, italics: o.italics, color: o.color || C.ink, characterSpacing: o.spacing });
const para = (children, o = {}) => new Paragraph({ children: Array.isArray(children) ? children : [children], spacing: { after: o.after ?? 100, before: o.before ?? 0 }, alignment: o.align, indent: o.indent, border: o.border });
function cell(children, width, o = {}) {
  return new TableCell({ borders: o.borders || borders, width: { size: width, type: WidthType.DXA }, margins: { top: 70, bottom: 70, left: 110, right: 110 },
    shading: o.fill ? { fill: o.fill, type: ShadingType.CLEAR, color: "auto" } : undefined, verticalAlign: o.v || VerticalAlign.TOP,
    children: Array.isArray(children) ? children : [children] });
}
const headCell = (t, w) => cell(para(run(t.toUpperCase(), { size: 15, bold: true, color: C.muted, spacing: 20 }), { after: 0 }), w, { fill: C.paper });
const answerCell = (w, text = "") => cell(para(run(text, { size: 19 }), { after: 0 }), w, { fill: C.answer });
const row = (cells, h = 440) => new TableRow({ height: { value: h, rule: HeightRule.ATLEAST }, cantSplit: true, children: cells });
const table = (widths, rows) => new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: widths, rows });
const gap = (n = 120) => new Paragraph({ spacing: { after: n }, children: [run("", { size: 8 })] });
const boxRun = () => run(BOX + " ", { size: 22, color: C.gold });

function render(it) {
  const out = [];
  if (it.kind === "box") {
    if (it.label) out.push(para(run(it.label, { size: 17, bold: true, color: C.muted }), { after: 40 }));
    out.push(table([W], [row([answerCell(W)], 380 * (it.lines || 2))]));
  } else if (it.kind === "fields") {
    out.push(table([3000, W - 3000], it.fields.map((f) => row([cell(para(run(f, { size: 18, bold: true, color: C.muted }), { after: 0 }), 3000, { fill: C.paper }), answerCell(W - 3000)]))));
  } else if (it.kind === "choice") {
    out.push(para(it.options.flatMap((o) => [boxRun(), run(o + "      ", { size: 19 })]), { after: 80 }));
    if (it.box) out.push(...render({ kind: "box", label: it.box, lines: it.boxLines || 2 }));
  } else if (it.kind === "checks") {
    it.labels.forEach((l) => out.push(para([boxRun(), run(l, { size: 19 })], { after: 40 })));
  } else if (it.kind === "slots") {
    const labels = it.labels || Array.from({ length: it.count }, (_, i) => String(i + 1));
    if (it.drafts) {
      const lw = it.labelWidth, dw = it.draftWidth, aw = W - lw - dw;
      out.push(table([lw, dw, aw], [row([headCell(it.head[0], lw), headCell(it.head[1], dw), headCell(it.head[2], aw)], 300),
        ...labels.map((l, i) => row([cell(para(run(l, { size: 17 }), { after: 0 }), lw), cell(para(run(it.drafts[i], { size: 17, color: C.faint, italics: true }), { after: 0 }), dw), answerCell(aw)]))]));
    } else if (it.extraCol) {
      const lw = it.labelWidth || (it.labels ? 3400 : 700), xw = 1000, aw = W - lw - xw;
      const hdr = it.extraFirst ? [headCell(it.head[0], lw), headCell(it.head[1], xw), headCell(it.head[2], aw)] : [headCell(it.head[0], lw), headCell(it.head[1], aw), headCell(it.head[2], xw)];
      out.push(table(it.extraFirst ? [lw, xw, aw] : [lw, aw, xw], [row(hdr, 300), ...labels.map((l) => {
        const lc = cell(para(run(l, { size: 17 }), { after: 0 }), lw), xc = cell(para(run(it.extraCol, { size: 22, color: C.gold }), { after: 0, align: AlignmentType.CENTER }), xw);
        return row(it.extraFirst ? [lc, xc, answerCell(aw)] : [lc, answerCell(aw), xc]);
      })]));
    } else {
      const lw = it.labelWidth || 700, aw = W - lw;
      out.push(table([lw, aw], [row([headCell(it.head[0], lw), headCell(it.head[1], aw)], 300),
        ...labels.map((l) => row([cell(para(run(l, { size: 17, bold: !it.labels, color: it.labels ? C.ink : C.gold }), { after: 0 }), lw), answerCell(aw)]))]));
    }
  } else if (it.kind === "grid") {
    const ws = it.widths;
    out.push(table(ws, [row(it.head.map((h, i) => headCell(h, ws[i])), 300),
      ...it.rows.map((r) => row(r.map((v, i) => (v === BOX || v === "☒")
        ? cell(para(run(v, { size: 22, color: C.gold }), { after: 0, align: AlignmentType.CENTER }), ws[i])
        : (v === "" ? answerCell(ws[i]) : cell(para(run(v, { size: 17 }), { after: 0 }), ws[i])))))]));
  } else if (it.kind === "decide") {
    const ws = [700, 3300, 1500, 900, 2960];
    out.push(table(ws, [row(["ID", "Question", "Draft answer", "Accept", "Your change"].map((h, i) => headCell(h, ws[i])), 300),
      ...it.rows.map(([id, q, d]) => row([
        cell(para(run(id, { size: 17, bold: true, color: C.gold }), { after: 0 }), ws[0]),
        cell(para(run(q, { size: 17 }), { after: 0 }), ws[1]),
        cell(para(run(d, { size: 17, color: C.muted, italics: true }), { after: 0 }), ws[2]),
        cell(para(run(BOX, { size: 22, color: C.gold }), { after: 0, align: AlignmentType.CENTER }), ws[3]),
        answerCell(ws[4])]))]));
  }
  if (it.then) out.push(gap(60), ...render(it.then));
  return out;
}

// ---------- Content ----------
const counts = { "Have": 0, "Drafted": 0, "Missing": 0, "Needs B/G": 0, "Later": 0 };
SECTIONS.forEach((s) => s.items.forEach((i) => counts[i.status]++));
const total = Object.values(counts).reduce((a, b) => a + b, 0);

const h1 = (text) => new Paragraph({ heading: HeadingLevel.HEADING_1, spacing: { after: 120 }, children: [new PageBreak(), new TextRun({ text })] });
const blank = (n) => Array.from({ length: n }, () => new Paragraph({ spacing: { after: 0 }, children: [run(" ", { size: 24 })] }));

const cover = [
  ...blank(8),
  para(run("CHECKMARK", { size: 44, bold: true, spacing: 120 }), { after: 0 }),
  para(run("S C H O O L   O F   A U D I O", { size: 22, color: C.gold, spacing: 60 }), { after: 0 }),
  ...blank(3),
  para(run("Portal Completion Workbook", { font: DISPLAY, size: 60, bold: true }), { after: 0 }),
  para(run("Fill it in, tick it off, send it back", { font: DISPLAY, size: 28, italics: true, color: C.muted }), { after: 0 }),
  ...blank(2),
  para(run("The fill-in companion to the Portal Completion Booklet. Every item has space for your answers, so Claude knows exactly what to do next.", { size: 21, color: C.muted }), { after: 0 }),
  ...blank(5),
  table([2600, W - 2600], ["Filled in by", "Date", "Version sent to Claude"].map((f) => row([cell(para(run(f, { size: 18, bold: true, color: C.muted }), { after: 0 }), 2600, { fill: C.paper }), answerCell(W - 2600)]))),
];

const howTo = [
  h1("How to Use This Workbook"),
  para(run("This is the working copy of the plan. The Portal Completion Booklet stays as the clean reference; this one is for writing in.")),
  new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Filling it in")] }),
  ...[
    "Type in the cream boxes. They grow as you write.",
    "Tick a box by replacing ☐ with ☒, or type an X next to it.",
    "Where there are numbered slots (8 chapters, 6 steps), fill one slot per answer. Add rows if you need more.",
    "Grey italic text is the current draft. Leave the box blank to keep it, or write your own.",
    "Add bullets, notes, and extra lines anywhere. Nothing will break.",
    "Skip anything you can't answer yet. Blank means \"still open\".",
  ].map((t) => new Paragraph({ numbering: { reference: "bullets", level: 0 }, spacing: { after: 60 }, children: [run(t)] })),
  new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Sending it back")] }),
  ...[
    "Save the file and send it to Claude in chat, or tell Claude it has been updated.",
    "Claude reads every filled-in box, updates the plan and the booklet, and lists what it did and anything still open.",
    "Item numbers (such as 4.2) match the reference table at the back, which tells Claude and other assistants where each answer belongs.",
  ].map((t) => new Paragraph({ numbering: { reference: "steps", level: 0 }, spacing: { after: 60 }, children: [run(t)] })),
  new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Where to start")] }),
  ...[
    ["1.1", "Contact NMHED about state authorization"],
    ["9.1–9.6", "Decisions: tick Accept or write changes"],
    ["2.2", "Gavin reviews the Module 1 objectives"],
    ["12.1", "Where the existing tools live"],
    ["13.1", "Confirm the program length"],
  ].map(([n, t]) => para([run(n + "   ", { bold: true, color: C.gold }), run(t)], { after: 60 })),
  new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(`${total} items`)] }),
  table(Object.keys(counts).map(() => W / 5), [row(Object.keys(counts).map((k) => cell([
    para(run(String(counts[k]), { font: DISPLAY, size: 36, bold: true, color: STATUS[k].text }), { after: 0 }),
    para(run(LABEL[k] || k, { size: 16, bold: true, color: STATUS[k].text }), { after: 0 })], W / 5, { fill: STATUS[k].fill })), 600)]),
];

const body = [];
SECTIONS.forEach((s, si) => {
  body.push(h1(`${si + 1}. ${s.title}`));
  body.push(para(run(s.about, { color: C.muted }), { after: 120 }));
  body.push(para(run("Section notes", { size: 17, bold: true, color: C.muted }), { after: 40 }));
  body.push(table([W], [row([answerCell(W)], 600)]));
  body.push(gap(80));
  s.items.forEach((it, ii) => {
    const id = `${si + 1}.${ii + 1}`;
    const st = STATUS[it.status];
    body.push(new Paragraph({ spacing: { before: 160, after: 40 }, border: { top: { style: BorderStyle.SINGLE, size: 4, color: C.line, space: 6 } }, children: [
      boxRun(), run(id + "  ", { size: 20, bold: true, color: C.gold }), run(it.title, { size: 21, bold: true }), run("   " + (LABEL[it.status] || it.status).toUpperCase(), { size: 14, bold: true, color: st.text, spacing: 20 }),
    ] }));
    if (it.need) body.push(para(run(it.need, { size: 18, color: C.muted }), { after: 80, indent: { left: 340 } }));
    body.push(...render(it));
  });
});

const refRows = [];
SECTIONS.forEach((s, si) => s.items.forEach((it, ii) => refRows.push([`${si + 1}.${ii + 1}`, it.title, it.where])));
const appendix = [
  h1("Reference for Claude and Other Assistants"),
  para(run("Where each item's answers belong in the CMSA repository. Paths starting with governance/, curriculum/, modules/, teacher/, operations/, studio/, students/, or assessments/ are inside school/. Humans can skip this page.", { color: C.muted })),
  table([700, 4300, 4360], [row([headCell("Item", 700), headCell("Title", 4300), headCell("Where it lives", 4360)], 300),
    ...refRows.map(([id, t, w]) => row([cell(para(run(id, { size: 15, bold: true, color: C.gold }), { after: 0 }), 700), cell(para(run(t, { size: 15 }), { after: 0 }), 4300), cell(para(run(w, { size: 14, color: C.muted, font: "Courier New" }), { after: 0 }), 4360)], 260))]),
];

const doc = new Document({
  creator: "Checkmark School of Audio", title: "Portal Completion Workbook",
  styles: {
    default: { document: { run: { font: FONT, size: 20, color: C.ink } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: DISPLAY, size: 40, bold: true, color: C.ink }, paragraph: { spacing: { after: 120 }, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 24, bold: true, color: C.brown }, paragraph: { spacing: { before: 240, after: 100 }, outlineLevel: 1 } },
    ],
  },
  numbering: { config: [
    { reference: "bullets", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 300 } } } }] },
    { reference: "steps", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 360 } }, run: { bold: true, color: C.gold } } }] },
  ] },
  sections: [{
    properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } }, titlePage: true },
    headers: {
      default: new Header({ children: [para(run("CHECKMARK SCHOOL OF AUDIO  ·  PORTAL COMPLETION WORKBOOK", { size: 15, color: C.muted, spacing: 20 }), { after: 0, border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: C.line, space: 4 } } })] }),
      first: new Header({ children: [para(run(""), { after: 0 })] }),
    },
    footers: {
      default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ children: ["Page ", PageNumber.CURRENT], font: FONT, size: 16, color: C.muted })] })] }),
      first: new Footer({ children: [para(run(""), { after: 0 })] }),
    },
    children: [...cover, ...howTo, ...body, ...appendix],
  }],
});

const out = process.argv[2] || "docs/Portal Completion Workbook.docx";
Packer.toBuffer(doc).then((buf) => { fs.writeFileSync(out, buf); console.log("wrote", out, "items", total, JSON.stringify(counts)); });
