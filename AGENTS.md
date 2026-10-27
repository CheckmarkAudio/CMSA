# AGENTS.md

Instructions for every AI assistant working on this repository: Claude, ChatGPT / Codex, Grok, and any other.

## Project

Build the Checkmark School of Audio student portal and the program behind it: curriculum, policies, labs, the student and teacher portal, and the school's public website. Checkmark School of Audio is the education branch of Checkmark Audio, a recording studio in Albuquerque, New Mexico. Owners: Bridget and Gavin (Gavin Hammond is the lead instructor).

This repository is separate from `CheckmarkAudio.com`, the studio's website. Do not mix the two.

## Read first, every session

At the start of every new chat, and when resuming after a gap, read these before advising or editing:

1. `START_HERE/PROJECT_STATE.md` — where things stand
2. `START_HERE/RULES.md` — what must not be broken
3. `START_HERE/TEAM_PLAN.md` — who owns what, and how work is handed off
4. `START_HERE/NEXT_STEPS.md` — what comes next
5. `START_HERE/DOCUMENT_MAP.md` — where everything lives
6. Recent entries in `START_HERE/CHANGE_LOG.md`

Then read the documents your task needs. The main plan is `docs/portal-structure.md`.

Verify the actual state of the files and git before relying on anything written here. Do not treat an old chat's memory as current.

## Assistant attribution

Bridget's standing instruction (originally September 23, 2026, for the studio website; applies here too). Applies to Claude, Codex, ChatGPT, Grok, and every human or assistant contributor:

- Every new or materially revised Markdown work entry names its author/assistant, provider and exact model when known, date, task, and scope.
- Use `Author: <assistant/provider; model if verified>` and `Task: <title or id>` on dated entries. State the files or behavior changed, the checks actually performed, the status (draft / implemented / approved / committed / pushed), and what remains.
- Preserve earlier authorship when updating an entry. Never guess a model or author from writing style or the shared git account. Mark unknown attribution as unknown.

## Handoff

- Before ending a session, update `START_HERE/PROJECT_STATE.md` and `START_HERE/NEXT_STEPS.md`, and add a `START_HERE/CHANGE_LOG.md` entry for meaningful changes.
- Work from an assistant without repository access (ChatGPT chat, Grok chat) goes into `docs/ai-team/inbox/` first. The repository owner for that area reviews and merges it. See `START_HERE/TEAM_PLAN.md`.
- Updating these records does not authorize committing, pushing, or publishing.

## Git

- Commit only when asked. Confirm the changed-file list matches the request.
- Never revert or overwrite someone else's uncommitted work.
- Before pushing, sync with `origin/main` and report the final commit hash.
