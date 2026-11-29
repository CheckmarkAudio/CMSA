# CMSA portal in the Sheet Music Viewer format (concept)

**Status:** Concept for review, and the **design source of truth** as of Nov 28, 2026 (it supersedes the Nov 25 prototype). The ChatGPT build handoff is `HANDOFF.md` in this folder. Sample data. Nothing goes live until Gavin approves it. Bookmarks, collections, saved filters, view settings and the theme are kept in this browser (`localStorage`).
**Try it:** see the live link in `README.md`, or open `site/index.html` on your computer. It works offline.
**Log:** `CHANGELOG.md` (everything shipped on 28 November 2026, v1 through v5 and the consistency pass).

## The idea in one line
The whole portal works like the **Checkmark Sheet Music Viewer**. A sidebar picks a shelf, a library list shows what's on that shelf, and a reader opens one item and turns its pages.

## What we took from the Sheet Music Viewer
These details come from reading the private repo `CheckmarkAudio/Checkmark-Sheet-Music-Viewer`. It's a local macOS app built with Tauri, SQLite and PDF.js.

| Viewer | Portal concept |
|---|---|
| Sidebar: Library, Teaching Library groups, Collections, Saved filters | Sidebar: Library (Lessons · Due · Videos · Tests), Tools, Modules 1–3, **Saved** (All saved · Recent · your collections · saved filters) |
| Search, filter chips with counts, sort | Search, facet chips (Status · Module · To do · Saved) with counts, sort, select several |
| Collections and favorites | Personal **collections**, favorite lessons (star) |
| Zoom in / out / fit, single or continuous pages | Zoom − / Fit / + (keys `+` `-` `0`), Fit page / width / custom, Single or Continuous reading, thumbnails on/off |
| Click a score and it opens in the reader | Click a lesson and it opens in the reader |
| Tabs for open scores | Tabs for open lessons (or students, on the teacher side) |
| Page turning (← →), page number, thumbnails | Lesson **pages** (← →), "2 / 6", page thumbnails |
| Focus mode hides the library | Focus mode (F) for watching or reading full screen |
| Previous / next score footer | Previous / next lesson footer |
| Score details inspector | Lesson cover with objectives and status |

## A lesson is a "score" with six pages
1. **Cover**: the chapter title, weeks, what you'll be able to do (objectives and the care objective), and the two classes. Each card opens its page.
2. **Watch**: a LinkedIn Learning–style player with a video, a contents list of parts and lengths, a clickable transcript, captions and speed. **Checkpoints** (♦ on the timeline) pause the video and ask a quick question.
3. **Read**: lesson notes laid out as a paper page. Select any passage to save it as a highlight. There is room for sheets, diagrams and screenshots from the Sheet Music Viewer library. Each section has a "▶ Watch this part" link.
4. **Test**: a **follow-along test**. Each question links to its timestamp in the video, and answers given at checkpoints carry over. It's graded right away; retakes are allowed and the best score counts.
5. **Lab**: the core lab, step by step. It's graded when every step is done.
6. **Project**: the creative project. Students submit a file and a reflection (with a file type check, a 2 GB limit, and a Collect All and Save tick). They get feedback by objective (Not yet / Meets / Exceeds) and then resubmit.

Locked chapters show only the cover, with the date the chapter opens. A held chapter shows a short note.

## The text diet (layout first)
The portal chrome is quiet so the lesson content can carry the detail.
- **Outside lessons** (sidebar, lists, headers, cards, dashboards, teacher screens): a title, an icon and a one or two word label. No helper sentences or meta lines.
- **The detail moves into hover reveals.** Hover or keyboard focus shows a small card. On touch, press and hold, or tap the small (i) dot. Esc closes it. Screen readers get the same text.
- **Inside lessons** (Cover, Watch, Read, Test, Lab and Project pages, and assignment and test bodies) all the detail text stays. Only the chrome around it is trimmed.
- Rule of thumb for building more screens: if a sentence explains the screen rather than being the lesson, it becomes a tooltip.

## Color presets
Light mode is the default and the priority. Colors are CSS variables switched by a `data-theme` attribute, so a new preset is one block in `src/index.css` plus one line in `src/shell/ui-state.tsx`.
- **Workbook** (default): cream, olive, caramel, from the Production Method workbook.
- **Soft sage**: a quieter green-gray light theme.
- **Warm paper**: sepia light theme.
- **Night gold**: the Sheet Music Viewer's dark and gold, as an optional preset.
Switch in **Settings** (sidebar, bottom). The choice is saved in `localStorage`.

## Browse, zoom and save (mirrors the viewer)
- **Search + filters:** Status, Module, To do (Test/Lab/Project) and Saved facets with counts; active filters show as removable chips. **Save filter** keeps a combination in the sidebar.
- **Sort:** Curriculum, A to Z, Recent, Saved first. Select several lessons to save them or add them to a collection together.
- **Zoom and focus:** zoom out / fit / in, fit width, single or continuous pages, thumbnails on or off. **Focus mode** (F) hides the sidebar and library.
- **Tabs:** open lessons stay as tabs. Pin a tab to keep it; Close others / Close all.
- **Bookmarks, four kinds:** a whole **lesson** (star), a **page** (Cover, Read, Lab…), a **video moment** (the playhead time, shown as a marker on the timeline), and a **highlighted passage** in Read (select text, then Save passage).
- **Collections:** students group bookmarks into their own collections, rename, reorder and delete them. Clicking a saved item jumps to that exact page, time or passage.
- **Saved area:** All saved, Recent, and each collection, in the sidebar, with filters by type, module and collection.
- Everything is stored on the device. A real portal would store it per student in the database.

## Tools: Patch Lab (a Release 1 priority)
Patch Lab is an integral learning tool, so it is in the portal from the start.
- **Sidebar > Tools > Patch Lab**, on both the student and teacher sides. The row opens the live tool in a new tab.
- **Every lesson Cover and Lab page** has a large Patch Lab card. The whole card opens it in a new tab; the side button shows it **embedded** inside the reader (with an Open in new tab fallback).
- Live link: https://patch-lab.checkmarkaudio.chatgpt.site/ (hosted on ChatGPT Sites).
- Embedding check (Nov 28, 2026): the Patch Lab site sends no `X-Frame-Options` or `Content-Security-Policy: frame-ancestors` header, and it loaded inside the prototype in a test browser, so it can be embedded. If the host ever adds those headers, the new-tab card still works.
- **Release 1 priority:** Patch Lab integration. Next steps: the Lab page launches Patch Lab with the lesson's patch task, and Patch Lab reports completion back so the lab is graded. The handshake is still to design (kept clean for a later LTI-style hookup).
- Checkmark Accountant is **not** in this portal for now.
- Open question: confirm with Gavin that this ChatGPT Sites copy is the source of truth, not the repo copy at `tools/patch-lab` (workbook item 6B).

## Phone layout (copies the Checkmark Workspace app)
On a phone the three columns stay side by side as **horizontal panes** that snap into place: sidebar (78% wide), library list (88%), reader (full width). The next pane always **peeks** in from the right edge, so people see there is more and swipe to it.
- **Top bar:** logo, a "Go to a page" search (lessons, pages and, for teachers, students), theme/palette, messages, notifications, avatar.
- **Fixed bottom tab bar:** students get Library, Saved, Patch Lab, More. Teachers get Attention, Grade, Roster, More. More slides back to the sidebar pane.
- Opening a lesson slides to the reader; the thumbnail strip and the sidebar toggle slide back. Screenshots `p1` to `p11` show the peek, the mid-swipe and each tab. The swipe is tested with real touch events.

## Art (clip art in the checkmarkaudio.com style)
The portal keeps the clip-art look, but uses the same illustrations Bridget made with ChatGPT for the website, not new line drawings.
**Where they come from** (copied read-only; the website repo was not changed). Repo: `CheckmarkAudio.com`.
- `MEDIA/ARTWORK/`: `team-headphones-black.png` (black-ink headphones on transparent), `not-found-patchbay-cable-gold.png`, `mastering-compact-disc-gold.png`, `live-recording-guitar-amplifier.png`, `live-recording-microphone-stand-gold.png`, `mixing-fader-rack-black-gold.png`, plus `ASSET_PROVENANCE.json`. Copies are in `assets-art/website-artwork/`.
- `ARCHIVE/ignored-local/paused-uncommitted-2026-09-29/DRAFTS/active/shared-or-uncertain/audio-clip-art-2026-09-09/`: eight sheets of nine icons (speakers, rack units, headsets, compact discs, synthesizers, piano keyboards, guitars, microphones). `scripts/extract-clip-art.py` cuts each sheet into single transparent PNGs, dropping the printed numbers. All 72 are in `assets-art/clip-art-library/` for future use (only the ones below ship in the bundle).

**Where they are used**
- **Lesson covers:** one icon per lesson, on a theme-colored plate across the top of the Cover page and on the Home "Continue" card:

| Lesson | Icon | Source |
|---|---|---|
| 1.1 | `headset-1.png` | sheet 03-headsets, cell 1 |
| 1.2 | `synth-9.png` | sheet 05-synthesizers, cell 9 |
| 1.3 | `synth-4.png` | sheet 05-synthesizers, cell 4 |
| 1.4 | `synth-3.png` | sheet 05-synthesizers, cell 3 |
| 1.5 | `piano-3.png` | sheet 06-piano-keyboards, cell 3 |
| 1.6 | `rack-4.png` | sheet 02-rack-units, cell 4 |
| 1.7 | `synth-2.png` | sheet 05-synthesizers, cell 2 |
| 1.8 | `disc-4.png` | sheet 04-compact-discs, cell 4 |
| 2.1 | `rack-1.png` | sheet 02-rack-units, cell 1 |
| 2.2 | `mic-2.png` | sheet 08-microphones, cell 2 |
| 2.3 | `mic-9.png` | sheet 08-microphones, cell 9 |
| 2.4 | `guitar-8.png` | sheet 07-guitars, cell 8 |
| 2.5 | `mic-1.png` | sheet 08-microphones, cell 1 |
| 2.6 | `headset-8.png` | sheet 03-headsets, cell 8 |
| 2.7 | `rack-3.png` | sheet 02-rack-units, cell 3 |
| 2.8 | `rack-6.png` | sheet 02-rack-units, cell 6 |
| 3.1 | `headset-7.png` | sheet 03-headsets, cell 7 |
| 3.2 | `rack-5.png` | sheet 02-rack-units, cell 5 |
| 3.3 | `rack-2.png` | sheet 02-rack-units, cell 2 |
| 3.4 | `rack-7.png` | sheet 02-rack-units, cell 7 |
| 3.5 | `speakers-2.png` | sheet 01-speakers, cell 2 |
| 3.6 | `speakers-9.png` | sheet 01-speakers, cell 9 |
| 3.7 | `disc-1.png` | sheet 04-compact-discs, cell 1 |
| 3.8 | `speakers-5.png` | sheet 01-speakers, cell 5 |

- **Module covers** (Module 1/2/3 in the sidebar open a cover with a plate and a grid of the lessons' icons): Module 1 `synth-8`, Module 2 `live-recording-guitar-amplifier` (gold strokes extracted from the original black plate, saved as `live-recording-guitar-amplifier-line.png`), Module 3 `mixing-fader-rack-black-gold` (same, `mixing-fader-rack-black-gold-line.png`).
- **Patch Lab card:** `rack-8` (the patchbay with patch cables), which fits patching.
- **Empty states:** "No match" uses `not-found-patchbay-cable-gold`; "Nothing saved yet / Nothing here" and the Home greeting use `team-headphones-black`.
- Screenshots: `50` to `55`.

**Style traits, so future ChatGPT art matches**
1. Flat **monoline** drawing in champagne gold (#DDC18D) on near-black (#080909). One stroke weight, no gradients, no shading, no perspective.
2. **Gear, not cartoons:** front-on studio hardware with simple geometry: rounded rectangles, circles for knobs, tiny screws in the corners, a few fine details (meters, sliders, keys).
3. Each object sits alone with generous empty space around it, centered.
4. Solid gold fills only for small accents (piano black keys, a pad).
5. A second variant: the same drawing in black ink on cream, transparent background (the headphones).
6. Avoid crude, thin, wobbly line drawings, emoji and stock icons.
In the app each image sits on a **theme-colored plate**, not a black one (a black plate in Workbook Light read as "dark mode dropped into light mode"). The plate and the ink are driven by CSS variables (`--art-plate`, `--art-plate-2`, `--art-hill`, `--art-ink`, `--art-rim`, `--art-screw`), so every preset gets a matching wash:
- **Workbook (default):** light sage #E4E8DC fading to cream #F7F3EE, with a soft watercolor-hill wash at the bottom; olive ink #3E4C32.
- **Soft sage:** a greener sage wash and darker forest ink.
- **Warm paper:** a warm cream / sand wash and caramel ink #80500E.
- **Night gold:** near-black plate and champagne-gold ink #DDC18D, like the website.

The glyphs are recolored with an inline SVG filter (`feFlood` + `feComposite`) that fills the PNG's alpha with `rgb(var(--art-ink))`, so the same transparent PNG works in every theme. (CSS `mask-image` would also recolor them, but a `file://` page cannot fetch those images as a mask because the origin is null; the SVG filter applies to the existing `<img>` and still opens offline.) Contrast is kept readable (dark olive or caramel on a light wash; gold on near-black at night). Tiny screws stay, tinted to the theme, so the hardware-frame feel remains without the dark slab. The black-ink headphones sit directly on the page, recolored to the same `--art-ink`.

## Teacher side, same format
- **Sidebar:** Attention · Grade · Roster, Tools, then Lessons by module.
- **List:** attention items, the grading queue (oldest first), students, or chapters.
- **Reader, for a student:** five pages. Overview (pace steps, attendance, held decision, module grade preview), Work, Grade (objective levels, feedback, pinned audio comments), Classes, and Notes.
- **Reader, for a lesson:** a preview of what a student sees, plus a teacher-only **Class** page showing who has done what.

## Placeholders (clearly labeled in the prototype)
- Videos, transcripts, checkpoint questions and test questions are generated from the objectives. Gavin records and writes the real ones.
- Lesson notes text and sheet images.
- Interactive labs, which aren't built yet (Patch Lab is the live exception).
- Pinned audio comments, take attendance, and audio playback.

## Provisional, to decide with Gavin
- Should Watch, Read, Test, Lab and Project be the six pages, or should some merge?
- How should checkpoint answers count: practice only, or part of the test score?
- Where do videos live (for example YouTube unlisted, Vimeo, or Cloudflare Stream or R2), and who records them?
- Should Read embed real sheet music from the Sheet Music Viewer (PDF.js), or link out to it?
- Mobile: the phone layout now copies the Workspace app (swipe panes, bottom tabs). Does the tab set (Library, Saved, Patch Lab, More) feel right?
- Art: use only the existing website clip art, or commission more matching sheets (more lesson subjects, empty states)? Three lessons share the same kind of rack-unit art today.
- Which color preset should ship as the default, and should students be able to switch?
- Should bookmarks and collections be private to each student, or shareable with the teacher?
- Everything from the Nov 25 decisions (grading tracks, pacing, 12-month program) is unchanged and still provisional.

## Build notes
- Built with React, TypeScript, Tailwind and Vite. It reuses the Nov 25 prototype's data (24 chapters, objectives, sample students) and light palette (cream #FCF8F3, olive #5A6847, sage #E4E8DC, caramel, black logo, serif headings).
- It's a classic IIFE bundle with a HashRouter, so `site/index.html` opens from file://.
- **GitHub isn't required to view or publish it.** This folder is a plain static site plus its source. It can be handed to ChatGPT or Codex to publish on ChatGPT Sites later: upload `site/` as-is, or point it at `source/` and run `npm ci && npm run build`. The folder is on GitHub (`CheckmarkAudio/CMSA`, branch `concepts/sheet-viewer-portal`, concept only, not merged to main). Nothing here has been published to ChatGPT Sites.
- Source is in `source/`. Run `npm ci && npm run build`; the output goes to `prototype-site/`.

## Log — 28 November 2026
A full dated list is in `CHANGELOG.md`. In short, on this day:

- The portal was redrawn in the **Sheet Music Viewer** format (sidebar, list, reader; six lesson pages). That clickable draft (v5) is now the **design source of truth**.
- **Text diet** and hover / long-press reveals; **four color presets** (Workbook light is the default); **filters, zoom, bookmarks and collections**.
- **Patch Lab** is embedded and a **Release 1 priority**; **Accountant is out**.
- **Website clip art** on **theme-colored plates** (v5); **phone swipe panes** and a bottom tab bar (v4).
- Published at https://cmsa-viewer-portal-157027e1b057.deed.page/. The old Nov 25 link now **redirects** here.
- Pushed to GitHub on branch `concepts/sheet-viewer-portal` (not merged to main). The handoff, workbook and open questions were updated to match.
- **Curriculum source:** the real lesson content is in **Gavin's Google Docs** on `checkmarkaudio@gmail.com`. Google Docs is **not connected** yet, so those files have not been pulled in.
- Open questions are in this file (above) and in `docs/open-questions.md`. Tasks for 29 November: `docs/TOMORROW.md`.
