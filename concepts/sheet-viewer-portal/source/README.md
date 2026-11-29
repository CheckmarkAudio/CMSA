# Sheet-viewer portal concept

This is the CMSA portal redrawn in the format of the Checkmark Sheet Music Viewer. It's a concept with sample data; Gavin approves before anything goes live.

- **Live link (phone or computer):** https://cmsa-viewer-portal-157027e1b057.deed.page/
- **Offline:** open `site/index.html`.
- **The idea:** read `CONCEPT.md`.
- **Build handoff for ChatGPT:** `HANDOFF.md` (describes this v5 design; the Nov 25 prototype is superseded).
- **Screenshots:** `screenshots/`.
- **Art:** `assets-art/` holds the website clip art (copied read-only) and the 72 extracted icons; see `CONCEPT.md` > Art.
- **Phones:** swipeable panes with a peek and a bottom tab bar, like the Workspace app.
- **Source:** `source/` (React + TypeScript + Tailwind + Vite). Run `npm ci && npm run build`; the output goes to `source/prototype-site/`.

Quick tour:
0. **Settings** (sidebar, bottom) switches the color preset. **Saved** has bookmarks and your collections. **Tools > Patch Lab** is the live tool. Hover anything for detail.
1. Pick a lesson in the list. It opens in the reader.
2. Turn its pages (Cover · Watch · Read · Test · Lab · Project) with ← → or the thumbnails. Press F to focus.
3. Switch to **Teacher** at the top left for Needs attention, To grade, Roster and lesson previews.

The existing Nov 25 prototype (https://cmsa-portal-d81461cfb88a1fcc.deed.page/) is unchanged.
Made Nov 28, 2026. Pushed to GitHub on branch `concepts/sheet-viewer-portal` (concept only; not merged to main). GitHub isn't needed to view it: the folder is a static site that ChatGPT or Codex can publish to ChatGPT Sites later (not done here).
Bookmarks, collections, filters and the theme are saved in your browser only.
