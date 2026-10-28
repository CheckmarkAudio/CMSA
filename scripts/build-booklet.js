const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType,
  ShadingType, AlignmentType, HeadingLevel, BorderStyle, LevelFormat, PageBreak,
  Footer, Header, PageNumber, TableOfContents, VerticalAlign,
} = require("docx");

// ---------- Palette and type ----------
const C = {
  ink: "2F2B28", muted: "655B50", line: "DCCBB7", gold: "A8843A", brown: "7F573E",
  paper: "F7F4EE", green: "5F7F62",
};
const STATUS = {
  "Have":        { fill: "E0EADB", text: "3F5F42", box: "☑" },
  "Drafted":     { fill: "EFE2C4", text: "7A5E22", box: "☐" },
  "Missing":     { fill: "F0D8CE", text: "8A4532", box: "☐" },
  "Needs B/G":   { fill: "DAE4E7", text: "44596A", box: "☐" },
  "Later":       { fill: "EEEAE3", text: "655B50", box: "☐" },
};
const STATUS_LABEL = { "Needs B/G": "Needs Bridget/Gavin" };
const FONT = "Arial";
const DISPLAY = "Georgia";

// ---------- Content ----------
const SECTIONS = [
  {
    title: "Make It Official",
    summary: ["Find out from New Mexico whether Checkmark needs state authorization or an exemption", "Write a tuition, refund, and cancellation policy (none exists yet)", "Check the school website makes no accreditation claims", "Clarify the Recording Connection listing; optional attorney consult"],
    home: "docs/open-questions.md",
    intro: "Checkmark is not listed in New Mexico's Private Post-Secondary School Directory as authorized, accredited, or exempt. Settle this first: it decides whether pilot enrollment can go ahead and what the school can say publicly.",
    items: [
      ["Contact NMHED's Private Post-Secondary Schools Division", "Needs B/G", "hed.nm.gov", "Ask whether Checkmark needs state authorization or qualifies for an exemption."],
      ["Record the state's answer", "Needs B/G", "docs/open-questions.md", "Write down what NMHED says, who said it, and the date."],
      ["Application materials, if authorization is required", "Missing", "To be created", "Usually a curriculum, student policies, and financial statements. Confirm the list with NMHED."],
      ["Surety bond, if required", "Later", "To be confirmed", "The state sets the amount. Confirm with NMHED."],
      ["Tuition, refund, and cancellation policy", "Missing", "school/governance/ (new file)", "No policy exists yet. State applications typically require one."],
      ["Public wording check", "Needs B/G", "checkmarkaudioschool.com", "Make sure no page says \"accredited\" or \"state approved\". The BBB badge is fine as a business rating."],
      ["Recording Connection relationship", "Needs B/G", "recordingconnection.com", "Their Albuquerque page lists Checkmark's address. Confirm what that arrangement is."],
      ["Education attorney consult", "Needs B/G", "None", "Optional. Review authorization and student enrollment agreements."],
    ],
  },
  {
    title: "Program Foundations",
    summary: ["Program-wide documents: syllabus, scope and sequence, Production Method (done)", "83 learning objectives drafted, waiting for Gavin's review", "Still to write: standards and competencies, portfolio outcomes, assessment map"],
    home: "school/curriculum/, governance/syllabus/",
    intro: "The documents that define the program as a whole. Most of the structure is already written; the learning objectives are drafted and waiting for review.",
    items: [
      ["Scope and sequence: 24 chapters with weeks", "Have", "school/curriculum/scope-and-sequence.md", "None."],
      ["Active syllabus", "Have", "school/governance/syllabus/active-syllabus.md", "Update the grading section once the grading policy is approved."],
      ["Checkmark Production Method and student booklet", "Have", "school/curriculum/", "None."],
      ["Curriculum overview", "Have", "school/curriculum/curriculum-overview.md", "Short. Expand for the school website."],
      ["Program map, teacher onboarding, how to use the curriculum", "Have", "school/start-here/", "Review against the 12-month format."],
      ["Learning objectives: 83 objectives, 51 essential", "Drafted", "school/curriculum/learning-objectives-master-list.md", "Gavin reviews, Module 1 first."],
      ["Standards and competencies", "Missing", "school/curriculum/standards-and-competencies.md", "Can be drawn from the approved objectives."],
      ["Portfolio outcomes", "Missing", "school/curriculum/portfolio-outcomes.md", "Define what a graduate hands in: files, sessions, presentation."],
      ["Assessment map", "Missing", "school/curriculum/assessment-map.md", "Which assignment checks which objective. The portal can generate this later."],
    ],
  },
  {
    title: "Policies",
    summary: ["Grading, late work, and leave policies: decisions drafted, need writing up", "Attendance, academic calendar, code of conduct, studio safety, equipment use", "Communication, privacy and records, student handbook", "A plan for enrolling minors (later)"],
    home: "school/governance/",
    intro: "Every policy file exists as a title and one line. Several have decisions already drafted in the portal plan, so they only need writing up.",
    items: [
      ["Grading and assessment policy", "Drafted", "school/governance/grading-and-assessment-policy.md", "Write up the mastery approach (open questions 2A–2H) once approved."],
      ["Late work and makeup policy", "Drafted", "school/governance/late-work-and-makeup-policy.md", "Turn the pacing and resubmission rules into policy text."],
      ["Leave and deferral policy", "Drafted", "school/governance/ (new file)", "Draft: up to 180 days in 12 months (open question 5M)."],
      ["Attendance policy", "Missing", "school/governance/attendance-policy.md", "What counts as absent, and what happens next."],
      ["Academic calendar", "Missing", "school/governance/academic-calendar.md", "Cohort start dates and breaks. Drives lesson unlock dates."],
      ["Student code of conduct", "Missing", "school/governance/student-code-of-conduct.md", "Include discussion wall rules."],
      ["Studio safety policy", "Missing", "school/governance/studio-safety-policy.md", "Hearing protection, power, cables, phantom power."],
      ["Equipment use policy", "Missing", "school/governance/equipment-use-policy.md", "Booking, damage, what leaves the studio."],
      ["Parent and student communication policy", "Missing", "school/governance/parent-student-communication-policy.md", "Use the messaging and safety rules from the portal plan, section 7."],
      ["Privacy and student records policy", "Missing", "school/governance/ (new file)", "Who sees what, and how long records are kept."],
      ["Student handbook", "Missing", "school/students/student-handbook.md", "Assemble from the policies above."],
      ["Plan for enrolling minors", "Later", "None", "When a minor applies. Needs a lawyer's review."],
    ],
  },
  {
    title: "Labs",
    summary: ["Gavin confirms which lab belongs in which chapter", "Build the 24 core labs, Module 1 first, plus one new lab for Module 2, Chapter 7", "Restyle lab pages to the brand; 18 practice labs come later"],
    home: "school/modules/ (labs/ folders)",
    intro: "Draft plan: one required core lab per chapter (24), with the other 18 as optional practice labs. All 41 pages are placeholders today.",
    items: [
      ["Review lab placement and core lab choices", "Needs B/G", "docs/portal-structure.md, section 12", "Gavin flags any lab in the wrong chapter."],
      ["Module 1 core labs (8)", "Missing", "school/modules/module-01-production-sound-design/", "Build before the pilot."],
      ["Module 2 core labs (7 existing)", "Missing", "school/modules/module-02-recording-engineering/", "Build before students reach Module 2."],
      ["New lab: Tracked Audio FX & Automation", "Missing", "module-02 … chapter-07 …/labs/", "Module 2, Chapter 7 has no lab yet."],
      ["Module 3 core labs (8)", "Missing", "school/modules/module-03-mixing-mastering-delivery/", "Build before students reach Module 3."],
      ["Practice labs (18)", "Later", "Same chapter folders", "After the core set."],
      ["Restyle lab pages to the earth-tone brand", "Missing", "All lab pages", "They still use a green placeholder style."],
      ["Labs index page", "Have", "school/modules/labs-index.html", "Update once labs are built."],
    ],
  },
  {
    title: "Teacher Materials and Operations",
    summary: ["How classes run: playbook, routines, feedback framework, substitute guide", "Running the school: admissions, enrollment, starter pack, handoffs, end-of-module admin", "Studio: gear inventory and file standards; quizzes and skills checks"],
    home: "school/teacher/, operations/, studio/, assessments/",
    intro: "How the school runs day to day. Almost everything here is a placeholder. (Student progress tracking is left off: the portal replaces it.)",
    items: [
      ["Instructional playbook", "Missing", "school/teacher/instructional-playbook.md", "How a typical 4-hour class runs."],
      ["Classroom and studio session routines", "Missing", "school/teacher/", "Opening, studio time, critique, close."],
      ["Feedback and critique framework", "Missing", "school/teacher/feedback-and-critique-framework.md", "Tie to the Not yet / Meets / Exceeds levels."],
      ["Substitute teacher guide", "Missing", "school/teacher/substitute-teacher-guide.md", "What a substitute needs to run a class."],
      ["Troubleshooting guide", "Missing", "school/teacher/troubleshooting-guide.md", "Common studio problems and fixes."],
      ["Admissions process", "Missing", "school/operations/admissions-process.md", "From inquiry to first class."],
      ["Enrollment checklist", "Missing", "school/operations/enrollment-checklist.md", "Forms, payment, accounts, starter pack."],
      ["Starter pack options", "Missing", "school/operations/starter-pack-options.md", "Interface, headphones, mic, Ableton license: items and prices."],
      ["Instructor handoff checklist", "Missing", "school/operations/instructor-handoff-checklist.md", "When a student changes teacher."],
      ["End-of-module admin", "Missing", "school/operations/end-of-module-admin.md", "Grades, records, next-module setup."],
      ["Gear inventory", "Missing", "school/studio/gear-inventory.md", "List the studio gear students use."],
      ["Session file standards", "Missing", "school/studio/session-file-standards.md", "File naming; Collect All and Save before zipping."],
      ["Quizzes, skills checks, critiques, portfolio review", "Missing", "school/assessments/", "Written module by module."],
    ],
  },
  {
    title: "Decisions",
    summary: ["Accept or change the drafted answers to the open questions", "Two need you: the state authorization call, and where the current tools live"],
    home: "docs/open-questions.md",
    intro: "Every open question has a draft answer based on how established programs work. Accept the drafts or mark changes by number and letter.",
    items: [
      ["Unlocking and pacing (1A–1D)", "Drafted", "docs/open-questions.md", "Accept or change."],
      ["Grading (2A–2H)", "Drafted", "docs/open-questions.md", "Accept or change. Shapes the grading policy."],
      ["Messaging and student safety (3A–3E)", "Drafted", "docs/open-questions.md", "Accept or change."],
      ["Submissions (4A–4D)", "Drafted", "docs/open-questions.md", "Accept or change."],
      ["Teacher portal features (5A–5M)", "Drafted", "docs/open-questions.md", "Accept or change."],
      ["State authorization (5N)", "Needs B/G", "docs/open-questions.md", "See section 1."],
      ["Patch Lab approach (6A)", "Drafted", "docs/open-questions.md", "Accept or change."],
      ["Where the current tools live (6B–6D)", "Needs B/G", "docs/open-questions.md", "Patch Lab, Website Builder, Accountant."],
      ["Labs (8A–8C)", "Drafted", "docs/open-questions.md", "Accept or change."],
      ["Technology and costs (9A–9C)", "Drafted", "docs/open-questions.md", "Accept or change."],
      ["Other items (10A–10E)", "Drafted", "docs/open-questions.md", "Accept or change."],
      ["LinkedIn Learning (7A)", "Later", "docs/open-questions.md", "Parked as a footnote idea."],
    ],
  },
  {
    title: "Portal Setup",
    summary: ["Accounts needed before building: Supabase, Vercel, an email service", "Push the project to GitHub; choose the portal's web address", "Adjust the brand gold; build the clickable prototype"],
    home: "CMSA repository",
    intro: "Accounts and services the build needs before any portal code is written.",
    items: [
      ["Planning workspace and documents", "Have", "CMSA repository", "Saved in git on this computer."],
      ["Push the repository to GitHub", "Needs B/G", "github.com/CheckmarkAudio/CMSA", "The GitHub repository exists but is empty. Approve the first push."],
      ["Supabase project for student data", "Missing", "supabase.com", "Separate from the studio dashboard. Pro plan, about $25 a month."],
      ["Vercel project for hosting", "Missing", "vercel.com", "Pro plan, about $20 a month."],
      ["Email sending service", "Missing", "resend.com", "Free up to 3,000 emails a month."],
      ["Portal web address", "Needs B/G", "checkmarkaudioschool.com", "For example, portal.checkmarkaudioschool.com."],
      ["Brand gold adjustment", "Missing", "brand/design-guide-earth.html", "Pull the main color toward Checkmark gold."],
      ["Clickable prototype of Home, Lessons, and roster", "Missing", "portal/", "For Bridget and Gavin to try before the real build."],
    ],
  },
  {
    title: "Portal Release 1: The Pilot",
    summary: ["Students: sign-in, Home, lesson path with pacing, checklist, submissions, feedback", "Teachers: roster, needs-attention list, grading screen with audio player, gradebook, attendance"],
    home: "portal/ and teacher-portal/",
    intro: "Everything needed to run Module 1 on the portal. Target: about week 22.",
    items: [
      ["Sign-in and roles: student, teacher, admin", "Missing", "portal/", "Foundation for everything else."],
      ["Student Home page", "Missing", "portal/home/", "Where you are, what is due, what is new."],
      ["Lesson path and pacing", "Missing", "portal/lessons/", "24 chapters; unlock every 2 weeks; holds when work is missing."],
      ["Checklist and submissions", "Missing", "portal/checklist/", "Zip, WAV, MP3; up to 2 GB per file."],
      ["Mastery grading and feedback", "Missing", "portal/ and teacher-portal/", "Not yet / Meets / Exceeds; resubmission."],
      ["Teacher roster", "Missing", "teacher-portal/", "Active students first; Completed, Deferred, Withdrawn tabs; contact info."],
      ["Needs-attention list", "Missing", "teacher-portal/", "Held chapters, work to grade, students behind."],
      ["Grading screen with audio player", "Missing", "teacher-portal/", "Listen, mark the rubric, write feedback on one screen."],
      ["Gradebook and objectives view", "Missing", "teacher-portal/", "Every assignment and objective for every student."],
      ["Attendance", "Missing", "teacher-portal/", "Each of the 48 classes."],
      ["Shared files per chapter", "Missing", "portal/lessons/", "Templates and Ableton sessions."],
    ],
  },
  {
    title: "Portal Releases 2 and 3",
    summary: ["Release 2: note-taker, discussion wall and messages, reminders, comments pinned to the audio", "Release 3: Patch Lab inside the portal, resource page, reports, video lessons"],
    home: "portal/, teacher-portal/, tools/",
    intro: "After the pilot. Release 2 adds daily-use quality; Release 3 adds tools and reporting.",
    items: [
      ["Note-taker: split screen and floating", "Later", "tools/note-taker/", "Release 2."],
      ["Discussion wall, teacher messages, announcements", "Later", "portal/messages/", "Release 2."],
      ["Notifications and email reminders", "Later", "portal/", "Release 2."],
      ["Feedback pinned to a moment in the audio", "Later", "teacher-portal/", "Release 2."],
      ["Teacher directory and preview as student", "Later", "teacher-portal/", "Release 2."],
      ["Annotated lessons view", "Later", "teacher-portal/", "Release 2. Content comes from section 4."],
      ["Patch Lab inside the portal", "Later", "tools/patch-lab/", "Release 3."],
      ["Tools and resources page", "Later", "portal/tools-resources/", "Release 3."],
      ["Reports for the state and grant makers", "Later", "teacher-portal/", "Release 3."],
      ["Graduate outcomes", "Later", "teacher-portal/", "Release 3."],
      ["Video lessons", "Later", "portal/lessons/", "Release 3. Choose a video host then."],
    ],
  },
  {
    title: "Tools and Resources",
    summary: ["Tell us where Patch Lab, Website Builder, and the Accountant live", "Lists to write: free plugins, gear, YouTube channels, keyword dictionary", "LinkedIn Learning is parked as an idea"],
    home: "tools/ and resources/",
    intro: "The Checkmark tools already exist and are being rebuilt. The resource lists are content that can be written any time.",
    items: [
      ["Where the current Patch Lab lives", "Needs B/G", "tools/patch-lab/", "Link or folder location."],
      ["Where the current Website Builder lives", "Needs B/G", "tools/website-builder/", "Separate product; the portal links to it."],
      ["Where the Checkmark Accountant download lives", "Needs B/G", "tools/checkmark-accountant/", "The portal links to the download."],
      ["Free plugins list with links", "Missing", "resources/plugins/", "Every free plugin students should install."],
      ["Optional plugins list", "Missing", "resources/plugins/", "Nice-to-have extras."],
      ["Recommended gear list", "Missing", "resources/gear/", "By budget level."],
      ["Checkmark's YouTube learning playlist", "Needs B/G", "resources/video/", "The playlist link."],
      ["Other playlists and channels to follow", "Missing", "resources/video/", "Curated list."],
      ["Keyword dictionary", "Missing", "resources/dictionary/", "Can be drafted from the learning objectives."],
      ["LinkedIn Learning", "Later", "resources/linkedin-learning/", "Footnote idea; probably a school license."],
    ],
  },
  {
    title: "School Website",
    summary: ["checkmarkaudioschool.com is live but describes the old 6-month format", "Confirm the program length, update the course guide, and plan the site's pages"],
    home: "school-website/",
    intro: "The public site about the school, separate from checkmarkaudio.com. It is live, but it describes the older format.",
    items: [
      ["checkmarkaudioschool.com", "Have", "Live site", "Home, About, Programs, Curriculum, Admissions, Gallery."],
      ["Program length on the site", "Needs B/G", "checkmarkaudioschool.com", "The site says 2-month modules and a 6-month package, plus one mention of an \"8-Week Course\". The current plan is 12 months. Confirm which is right."],
      ["Course guide download", "Needs B/G", "checkmarkaudioschool.com", "Describes the 6-month format. Update if the program is now 12 months."],
      ["Page plan for the school website", "Missing", "school-website/", "Which pages, and what each must say. Same approach as the studio website booklet."],
      ["Log in link to the portal", "Later", "checkmarkaudioschool.com", "Once the portal is live."],
    ],
  },
  {
    title: "Grow",
    summary: ["Later: first outcome report, grant list, accreditation research, selling Patch Lab"],
    home: "docs/portal-game-plan.md",
    intro: "What the records make possible once the portal has run for a while.",
    items: [
      ["First outcome report", "Later", "teacher-portal/", "Completion, objectives met, attendance."],
      ["Grant opportunities list", "Later", "docs/ (new file)", "Local, state, and arts-education grants."],
      ["Accreditation research", "Later", "docs/ (new file)", "After state authorization and a track record of graduates."],
      ["Patch Lab for other schools", "Later", "tools/patch-lab/", "Year 3."],
    ],
  },
];

// Module content matrix (rendered separately as section 4)
const MODULE_ROWS = [
  ["Module guide", "Have", "Have", "Have", "module-guide.md"],
  ["Learning objectives", "Drafted", "Drafted", "Drafted", "curriculum/learning-objectives-master-list.md"],
  ["Final project brief", "Missing", "Missing", "Missing", "final-project-brief.md"],
  ["Assignments", "Missing", "Missing", "Missing", "assignments.md"],
  ["Rubric", "Missing", "Missing", "Missing", "rubric.md"],
  ["Chapter plans (8)", "Missing", "Missing", "Missing", "chapter-…/chapter-plan.md"],
  ["Annotated lessons (8)", "Missing", "Missing", "Missing", "teacher-notes.md"],
  ["Chapter files: templates, sessions", "Missing", "Missing", "Missing", "chapter-…/files/"],
  ["Student workbook", "Missing", "Missing", "Missing", "student-workbook.md"],
  ["Knowledge organizer", "Missing", "Missing", "Missing", "knowledge-organizer.md"],
  ["Interactive notebook", "Missing", "Missing", "Missing", "interactive-notebook.md"],
];
const MODULE_SECTION = {
  title: "Module Content",
  summary: ["What each module needs before students reach it: assignments, rubric, final project brief", "Chapter plans and annotated teacher notes for all 8 chapters", "Student workbook, templates, and session files", "Module guides are done; objectives are drafted"],
  home: "school/modules/module-01…03/",
  intro: "What each module needs before students reach it. Write one module at a time: Module 1 before the pilot, Module 2 about 4 months later, Module 3 about 4 months after that.",
};
// Insert module content as section 4
const ORDER = [...SECTIONS.slice(0, 3), "MODULES", ...SECTIONS.slice(3)];

// ---------- Counting ----------
const counts = { "Have": 0, "Drafted": 0, "Missing": 0, "Needs B/G": 0, "Later": 0 };
const sectionCounts = [];
ORDER.forEach((s) => {
  const c = { "Have": 0, "Drafted": 0, "Missing": 0, "Needs B/G": 0, "Later": 0 };
  if (s === "MODULES") MODULE_ROWS.forEach((r) => [r[1], r[2], r[3]].forEach((v) => c[v]++));
  else s.items.forEach((i) => c[i[1]]++);
  Object.keys(c).forEach((k) => (counts[k] += c[k]));
  sectionCounts.push(c);
});
const total = Object.values(counts).reduce((a, b) => a + b, 0);

// ---------- Helpers ----------
const W = 9360; // content width, US Letter with 1" margins
const border = { style: BorderStyle.SINGLE, size: 4, color: C.line };
const borders = { top: border, bottom: border, left: border, right: border };
const cellMargins = { top: 90, bottom: 90, left: 120, right: 120 };

function run(text, o = {}) { return new TextRun({ text, font: o.font || FONT, size: o.size || 20, bold: o.bold, italics: o.italics, color: o.color || C.ink, characterSpacing: o.spacing }); }
function para(children, o = {}) { return new Paragraph({ children: Array.isArray(children) ? children : [children], spacing: { after: o.after ?? 120, before: o.before ?? 0, line: o.line }, alignment: o.align, keepNext: o.keepNext, border: o.border, indent: o.indent }); }
function cell(children, width, o = {}) {
  return new TableCell({
    borders, width: { size: width, type: WidthType.DXA }, margins: cellMargins,
    shading: o.fill ? { fill: o.fill, type: ShadingType.CLEAR, color: "auto" } : undefined,
    verticalAlign: o.vAlign || VerticalAlign.TOP, columnSpan: o.span,
    children: Array.isArray(children) ? children : [children],
  });
}
function headCell(text, width) { return cell(para(run(text.toUpperCase(), { size: 15, bold: true, color: C.muted, spacing: 20 }), { after: 0 }), width, { fill: C.paper }); }
function statusCell(st, width) {
  const s = STATUS[st];
  const lines = st === "Needs B/G" ? ["Needs", "Bridget/Gavin"] : [st];
  return cell(lines.map((l) => para(run(l, { size: 17, bold: true, color: s.text }), { after: 0 })), width, { fill: s.fill });
}
function pathRun(text) { return run(text, { size: 17, color: C.muted, font: "Courier New" }); }

function itemTable(items) {
  const cols = [3000, 1350, 2160, 2850];
  const header = new TableRow({ tableHeader: true, children: [headCell("Item", cols[0]), headCell("Status", cols[1]), headCell("Where it lives", cols[2]), headCell("What's needed", cols[3])] });
  const rows = items.map(([item, st, where, next]) => new TableRow({
    cantSplit: true,
    children: [
      cell(para([run(STATUS[st].box + "  ", { size: 20, color: STATUS[st].text }), run(item, { size: 19, bold: true })], { after: 0 }), cols[0]),
      statusCell(st, cols[1]),
      cell(para(pathRun(where.replace(/^school\//, "")), { after: 0 }), cols[2]),
      cell(para(run(next, { size: 18 }), { after: 0 }), cols[3]),
    ],
  }));
  return new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: cols, rows: [header, ...rows] });
}

function moduleTable() {
  const cols = [2700, 1350, 1350, 1350, 2610];
  const header = new TableRow({ tableHeader: true, children: [headCell("Item", cols[0]), headCell("Module 1", cols[1]), headCell("Module 2", cols[2]), headCell("Module 3", cols[3]), headCell("File in each module", cols[4])] });
  const rows = MODULE_ROWS.map(([item, a, b, c, file]) => new TableRow({
    cantSplit: true,
    children: [
      cell(para(run(item, { size: 19, bold: true }), { after: 0 }), cols[0]),
      statusCell(a, cols[1]), statusCell(b, cols[2]), statusCell(c, cols[3]),
      cell(para(pathRun(file), { after: 0 }), cols[4]),
    ],
  }));
  return new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: cols, rows: [header, ...rows] });
}

function h1(text, breakBefore) { return new Paragraph({ heading: HeadingLevel.HEADING_1, children: breakBefore ? [new PageBreak(), new TextRun({ text })] : [new TextRun({ text })], spacing: { before: 0, after: 160 } }); }
function pageBreak() { return new Paragraph({ children: [new PageBreak()], spacing: { after: 0 } }); }
function h2(text) { return new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text })], spacing: { before: 280, after: 120 } }); }
function bullet(children) { return new Paragraph({ numbering: { reference: "bullets", level: 0 }, children: Array.isArray(children) ? children : [children], spacing: { after: 80 } }); }
function numbered(children, ref = "numbers") { return new Paragraph({ numbering: { reference: ref, level: 0 }, children: Array.isArray(children) ? children : [children], spacing: { after: 80 } }); }
function rule() { return new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: C.gold, space: 1 } }, spacing: { after: 200 } }); }
function countLine(c) {
  const parts = Object.keys(c).filter((k) => c[k] > 0).map((k) => `${c[k]} ${(STATUS_LABEL[k] || k).toLowerCase()}`);
  return parts.join(" · ");
}

// ---------- Cover ----------
function blank(n, size = 24) { return Array.from({ length: n }, () => new Paragraph({ spacing: { after: 0 }, children: [run(" ", { size })] })); }
const cover = [
  ...blank(9),
  new Paragraph({ spacing: { after: 0 }, children: [run("CHECKMARK", { size: 44, bold: true, spacing: 120 })] }),
  new Paragraph({ spacing: { after: 0 }, children: [run("S C H O O L   O F   A U D I O", { size: 22, color: C.gold, spacing: 60 })] }),
  ...blank(3),
  new Paragraph({ spacing: { after: 0 }, children: [run("Portal Completion Booklet", { font: DISPLAY, size: 60, bold: true })] }),
  new Paragraph({ spacing: { after: 0 }, children: [run("What we have, what is missing, and what to fill out", { font: DISPLAY, size: 28, italics: true, color: C.muted })] }),
  ...blank(2),
  new Paragraph({ spacing: { after: 0 }, border: { left: { style: BorderStyle.SINGLE, size: 18, color: C.gold, space: 10 } }, indent: { left: 200 }, children: [run("A step-by-step checklist for building the Checkmark School of Audio student portal, from state authorization to the finished program.", { size: 22, color: C.muted })] }),
  ...blank(10),
  new Paragraph({ spacing: { after: 0 }, children: [run("PREPARED FOR BRIDGET AND GAVIN", { size: 18, bold: true, color: C.brown, spacing: 40 })] }),
  new Paragraph({ spacing: { after: 0 }, children: [run("October 24, 2026 · Draft 2", { size: 18, color: C.muted })] }),
];

// ---------- Front matter ----------
const front = [
  h1("How to Use This Booklet", true),
  para(run("Each section below is one area of work. Every line is a checklist item with a status, the file or place it lives, and what is needed to finish it. Work through it the same way as the studio website booklet: one item at a time.")),
  h2("Status Key"),
  (() => {
    const cols = [2400, 6960];
    const rows = [
      ["Have", "Done and usable now."],
      ["Drafted", "A proposed answer exists. Needs Bridget and Gavin's approval."],
      ["Missing", "Needs to be written or built."],
      ["Needs B/G", "Only Bridget or Gavin can answer: a decision, a link, a phone call, or business information."],
      ["Later", "Belongs after the pilot. Logged so it is not forgotten."],
    ].map(([st, desc]) => new TableRow({ children: [statusCell(st, cols[0]), cell(para(run(desc, { size: 19 }), { after: 0 }), cols[1])] }));
    return new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: cols, rows });
  })(),
  h2("Workflow"),
  numbered(run("Pick the next item that is Drafted, Missing, or Needs Bridget/Gavin.")),
  numbered(run("Claude drafts what it can from the existing files and the live site.")),
  numbered(run("Bridget and Gavin fill the gaps and correct the draft.")),
  numbered(run("The answer goes into the file listed under \"Where it lives\".")),
  numbered(run("Change the status, and tick the box when it reaches Have.")),
  h2("Definition of Done"),
  para(run("The portal is ready for the pilot when:")),
  numbered(run("Checkmark has a clear answer from New Mexico about state authorization."), "done"),
  numbered(run("Module 1 has approved objectives, assignments, and rubrics."), "done"),
  numbered(run("A student can sign in, see where they are, open the current chapter, and submit work."), "done"),
  numbered(run("A teacher can see who needs attention, grade work with feedback, and take attendance."), "done"),
  numbered(run("Chapters unlock on schedule, and hold when work is missing."), "done"),
  numbered(run("Every assignment ties to a learning objective, so progress is measured, not guessed."), "done"),
  numbered(run("The school website describes the program accurately and links to the portal."), "done"),
  h1("Where Things Stand", true),
  (() => {
    const order = ["Have", "Drafted", "Missing", "Needs B/G", "Later"];
    const cw = Math.floor(W / order.length);
    const cols = order.map((_, i) => (i === order.length - 1 ? W - cw * (order.length - 1) : cw));
    return new Table({
      width: { size: W, type: WidthType.DXA }, columnWidths: cols,
      rows: [
        new TableRow({ children: order.map((k, i) => cell(para(run(String(counts[k]), { font: DISPLAY, size: 44, bold: true, color: STATUS[k].text }), { after: 0, align: AlignmentType.CENTER }), cols[i], { fill: STATUS[k].fill })) }),
        new TableRow({ children: order.map((k, i) => cell(para(run(STATUS_LABEL[k] || k, { size: 17, bold: true, color: STATUS[k].text }), { after: 0, align: AlignmentType.CENTER }), cols[i], { fill: STATUS[k].fill })) }),
      ],
    });
  })(),
  h2("Start Here"),
  para(run("The five items that unblock the most:")),
  numbered(run("Contact NMHED about state authorization (section 1)."), "start"),
  numbered(run("Go through the open questions and accept or change the drafts (section 7)."), "start"),
  numbered(run("Gavin reviews the Module 1 learning objectives (section 2)."), "start"),
  numbered(run("Share where Patch Lab, Website Builder, and the Accountant live (section 11)."), "start"),
  numbered(run("Confirm the program length for the school website: 6 or 12 months (section 12)."), "start"),
  h2(`Section Map: ${total} items in all`),
  para(run("What each section covers. The detailed checklist for each is on its own page.", { color: C.muted })),
  ...ORDER.flatMap((s, i) => {
    const meta = s === "MODULES" ? MODULE_SECTION : s;
    return [
      new Paragraph({ spacing: { before: 200, after: 60 }, border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: C.line, space: 2 } }, children: [
        run(`${i + 1}   `, { size: 22, bold: true, color: C.gold }),
        run(meta.title, { size: 22, bold: true }),
        run(`     ${countLine(sectionCounts[i])}`, { size: 17, color: C.muted }),
      ] }),
      ...meta.summary.map((line) => new Paragraph({ numbering: { reference: "checks", level: 0 }, spacing: { after: 40 }, children: [run(line, { size: 19 })] })),
    ];
  }),
];

// ---------- Body sections ----------
const body = [];
ORDER.forEach((s, i) => {
  const meta = s === "MODULES" ? MODULE_SECTION : s;
  body.push(h1(`${i + 1}. ${meta.title}`, true));
  body.push(para([run("Folder home: ", { size: 18, bold: true, color: C.muted }), pathRun(meta.home)], { after: 80 }));
  body.push(para(run(countLine(sectionCounts[i]), { size: 18, color: C.muted }), { after: 160 }));
  body.push(para(run(meta.intro)));
  body.push(s === "MODULES" ? moduleTable() : itemTable(s.items));
});

// ---------- Appendix ----------
const appendix = [
  h1("Appendix: Where Everything Lives", true),
  para(run("All paths are inside the CMSA folder (GITHUB/CMSA). In the section tables, paths that start with governance/, curriculum/, modules/, teacher/, operations/, studio/, students/, or assessments/ are inside the school/ folder.")),
  (() => {
    const cols = [3600, 5760];
    const rows = [
      ["docs/portal-structure.md", "The full portal plan: navigation, lessons, pacing, grading, safety, teacher portal, tools, technology."],
      ["docs/portal-game-plan.md", "Releases, programs and costs, and the master timeline."],
      ["docs/open-questions.md", "Every open question with its draft answer."],
      ["docs/notes/total-revamp-checklist.md", "The original planning notes from Bridget and Gavin."],
      ["school/", "The program on paper: curriculum, policies, modules, teacher and operations material."],
      ["school/curriculum/learning-objectives-master-list.md", "The 83 draft learning objectives."],
      ["school/modules/", "Three modules, 24 chapters, each with labs/ and files/."],
      ["brand/", "Design system, earth-tone guide, logos, UI standards."],
      ["school-website/", "Planning for checkmarkaudioschool.com."],
      ["portal/, teacher-portal/", "Where the portal will be built."],
      ["tools/, resources/", "Note-taker, Patch Lab, Website Builder, Accountant; plugin, gear, video, and dictionary lists."],
    ].map(([p, d]) => new TableRow({ cantSplit: true, children: [cell(para(pathRun(p), { after: 0 }), cols[0]), cell(para(run(d, { size: 18 }), { after: 0 }), cols[1])] }));
    return new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: cols, rows: [new TableRow({ tableHeader: true, children: [headCell("Path", cols[0]), headCell("What it holds", cols[1])] }), ...rows] });
  })(),
];

// ---------- Document ----------
const numCfg = (ref) => ({ reference: ref, levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 360 } }, run: { font: FONT, bold: true, color: C.gold } } }] });

const doc = new Document({
  creator: "Checkmark School of Audio",
  title: "Portal Completion Booklet",
  styles: {
    default: { document: { run: { font: FONT, size: 20, color: C.ink } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: DISPLAY, size: 40, bold: true, color: C.ink }, paragraph: { spacing: { before: 0, after: 160 }, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 24, bold: true, color: C.brown }, paragraph: { spacing: { before: 280, after: 120 }, outlineLevel: 1 } },
    ],
  },
  numbering: {
    config: [
      { reference: "checks", levels: [{ level: 0, format: LevelFormat.BULLET, text: "☐", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 760, hanging: 320 } }, run: { color: C.gold } } }] },
      { reference: "bullets", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 300 } } } }] },
      numCfg("numbers"), numCfg("done"), numCfg("start"),
    ],
  },
  sections: [
    {
      properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } }, titlePage: true },
      headers: {
        default: new Header({ children: [para([run("CHECKMARK SCHOOL OF AUDIO  ·  PORTAL COMPLETION BOOKLET", { size: 15, color: C.muted, spacing: 20 })], { after: 0, border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: C.line, space: 4 } } })] }),
        first: new Header({ children: [para(run(""), { after: 0 })] }),
      },
      footers: {
        default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ children: ["Page ", PageNumber.CURRENT], font: FONT, size: 16, color: C.muted })] })] }),
        first: new Footer({ children: [para(run(""), { after: 0 })] }),
      },
      children: [...cover, ...front, ...body, ...appendix],
    },
  ],
});

const out = process.argv[2];
Packer.toBuffer(doc).then((buf) => { fs.writeFileSync(out, buf); console.log("wrote", out, "items", total, JSON.stringify(counts)); });
