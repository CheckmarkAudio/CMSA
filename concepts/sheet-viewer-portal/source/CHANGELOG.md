# Changelog

Dated log of the CMSA sheet-viewer portal concept. Newest first. For the design write-up, see `CONCEPT.md`. For a walkthrough, see `README.md`. For the ChatGPT build handoff, see `HANDOFF.md`.

**Live (v5):** https://cmsa-viewer-portal-157027e1b057.deed.page/  
**GitHub:** `CheckmarkAudio/CMSA`, branch [`concepts/sheet-viewer-portal`](https://github.com/CheckmarkAudio/CMSA/tree/concepts/sheet-viewer-portal) (not merged to main)

---

## 28 November 2026 — consistency pass (docs, GitHub, redirect)

Bridget reviewed v5 and asked that everything be made consistent with this clickable draft, then logged, with a list of tasks for tomorrow.

- **v5 is the design source of truth.** The Nov 25 prototype is superseded.
- **GitHub.** The concept folder was pushed to branch `concepts/sheet-viewer-portal` (commit [`efabc6c`](https://github.com/CheckmarkAudio/CMSA/commit/efabc6ce9c86218d698cbc1773e0cb02f35a0f0a)). Docs were aligned in a follow-up commit ([`b875fdd`](https://github.com/CheckmarkAudio/CMSA/commit/b875fddb525881d6be55baafb752e337428fa188)). No merge to main, no pull request.
- **Old link.** https://cmsa-portal-d81461cfb88a1fcc.deed.page/ now shows a "moved" page and points to v5. The previous prototype is still at its archived v1 URL.
- **Handoff** (`HANDOFF.md`, also Bridget's Downloads copy) was updated: new section 0A describes the v5 design; the Nov 25 screens and prototype zip are marked superseded where they conflict.
- **Workbook** (`docs/Portal Completion Workbook.docx`): page 2 "What Changed" and the prototype link were refreshed; the Nov 28 decisions were added as provisional; eight new questions were added to Gavin's page 3 list; Patch Lab was moved to Release 1. Backup: `docs/Portal Completion Workbook.backup-2026-11-28b.docx`.
- **Open questions** (`docs/open-questions.md`): section [11] and updates to [6] and [10]. Backup: `docs/open-questions.backup-2026-11-28b.md`.
- **Tomorrow's list:** `docs/TOMORROW.md` (Sun 29 November 2026).
- **Curriculum source (not in the draft yet).** The real lesson content lives in **Gavin's Google Docs** on the `checkmarkaudio@gmail.com` account. Google Docs is **not connected** to this bot yet, so those files have not been pulled in. Intake is on tomorrow's list.

---

## 28 November 2026 — v5 (live)

https://cmsa-viewer-portal-157027e1b057.deed.page/ (deed.page version v5)

- **Art plates follow the theme,** instead of sitting on a black slab (which looked like dark mode dropped into light mode).
- Light presets use a sage or cream wash with a soft watercolor-hill tint; the clip art is recolored to olive or caramel ink. **Night gold** stays dark with champagne-gold ink.
- Plate and ink colors are CSS variables (`--art-plate`, `--art-ink`, and related). The same transparent PNGs work in every preset.
- Used on lesson covers, module covers, the Home Continue card, the Patch Lab card, and empty states.
- Two website images that had a baked-in black background (the Module 2 guitar amp and the Module 3 fader rack) were converted to gold line art on a transparent background.

---

## 28 November 2026 — v4

- **Phone layout,** copied from the Checkmark Workspace app: three horizontal scroll-snap panes (sidebar, library list, reader) with the next pane peeking in from the right.
- **Top bar:** logo, "Go to a page" search, palette, messages, notifications, avatar.
- **Bottom tab bar:** students get Library, Saved, Patch Lab, More; teachers get Attention, Grade, Roster, More.
- **Website clip art** (the illustrations made with ChatGPT for checkmarkaudio.com) added to covers, empty states and the Patch Lab card. (The plates were still black in this version; that was fixed in v5.)
- Status pills no longer wrap on a phone ("To do" staying on one line).

---

## 28 November 2026 — v3

- **Text diet:** outside lessons, a title, an icon and a one- or two-word label. Detail moves into hover, focus or long-press reveals (and a small (i) dot on touch). Lesson page bodies keep their full text.
- **Color presets,** switched by a `data-theme` attribute and remembered in the browser: **Workbook** (default light: cream, olive, caramel), **Soft sage**, **Warm paper**, **Night gold**. Light mode is the default and the priority.
- **Browse, zoom and save,** matching the Sheet Music Viewer: search, facet chips, sort, saved filters, zoom and focus, tabs.
- **Bookmarks of four kinds:** a whole lesson, a page, a video moment, and a highlighted passage. Students can group them into personal **collections**. A Saved area sits in the sidebar. Stored in the browser for now.
- **Patch Lab** is prominent: sidebar Tools, plus a large card on every lesson Cover and Lab page. The whole card opens a new tab; a side button shows it **embedded** in the reader (the site allows iframes; there is a new-tab fallback). This is a **Release 1 priority**.
- **Checkmark Accountant is out** of the portal (no link, no card).
- Published to a **new** deed.page slug. The Nov 25 prototype was left in place at that time.

---

## 28 November 2026 — v1 and v2

- **v1.** First clickable concept of the whole CMSA portal (student and teacher) in the **Checkmark Sheet Music Viewer** format: sidebar, library list, reader with pages, tabs, thumbnails, zoom and focus. A lesson is a "score" with six pages: Cover, Watch, Read, Test, Lab, Project. Sample data from the Nov 25 prototype (24 chapters, objectives, sample students). Classic IIFE bundle with HashRouter, so it opens from a file.
- **v2.** Small mobile footer fix on the first published site.

---

## 25 November 2026 — earlier prototype (superseded)

The first clickable student and teacher prototype (top navigation: Home, Lessons, Checklist, Workspace, Tools). Live link now redirects to v5. Source zip and data shapes are kept for the handoff. Nov 25 decisions on pacing, grading, submissions, messaging and the 12-month program are unchanged and still provisional.
