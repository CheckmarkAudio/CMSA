---
title: Team Plan
updated: 2026-10-27
---

# Team Plan: who tackles what

Author: Claude (Anthropic; Claude Opus 5.5)
Task: Divide portal work between Bridget, Gavin, Claude, ChatGPT/Codex, and Grok.
Status: Draft for Bridget and Gavin to approve.

## The team

| Who | Role | Best at | Works in |
| --- | --- | --- | --- |
| **Bridget** | Owner, project lead | Decisions, business information, calls (NMHED, attorney), approvals, running the AI handoffs | Everywhere |
| **Gavin** | Owner, lead instructor | Teaching content: objectives, rubrics, assignments, labs, studio gear | Reviews drafts; Word or Markdown |
| **Claude Code** | Repository owner and builder | Working across the whole repository: keeping documents consistent, integrating drafts, the completion booklet, the prototype and portal code | This repository, directly |
| **ChatGPT / Codex** | Content drafter | Long-form drafting from a clear brief: policies, rubrics, assignments, teaching notes, website copy | Chat with uploaded files, or Codex with repository access |
| **Grok** | Live researcher and second opinion | Current information from the web and X: plugins, channels, prices, grants, other schools; high-risk reviews | Chat |

## Who owns which area

One owner per area, so two assistants never edit the same file at once. Others may draft into the inbox.

| Area | Folder | Owner | Drafts from | Approves |
| --- | --- | --- | --- | --- |
| Plan, decisions, booklet | `docs/`, `START_HERE/` | Claude | Anyone | Bridget |
| Learning objectives | `school/curriculum/` | Claude | Claude (done) | Gavin |
| Rubrics and assignments | `school/modules/` | Claude | ChatGPT | Gavin |
| Policies and handbook | `school/governance/`, `school/students/` | Claude | ChatGPT | Bridget, Gavin; attorney for tuition and refunds |
| Teacher and operations material | `school/teacher/`, `school/operations/`, `school/studio/` | Claude | ChatGPT, Gavin | Gavin |
| Resource lists | `resources/` | Claude | Grok | Gavin |
| Grants and outside research | `docs/research/` | Claude | Grok | Bridget |
| Labs | `school/modules/…/labs/` | Claude | Claude, Codex | Gavin |
| Brand | `brand/` | Claude | Claude | Bridget |
| School website | `school-website/` | Claude | ChatGPT | Bridget |
| Portal code | `portal/`, `teacher-portal/`, `database/` | Claude | Codex for reviews | Bridget |
| Patch Lab, Website Builder, Accountant | `tools/` | Whoever builds them today | | Bridget |

If Codex works directly in the repository, it follows `AGENTS.md`, takes one task from the queue, and works on a branch. Claude reviews before merging.

## How a handoff works

1. **Pick a task** from `START_HERE/HANDOFF_QUEUE.md`. Each task has a brief in `docs/ai-team/briefs/`.
2. **Open a new chat** with the assigned assistant.
3. **Paste** `START_HERE/CONTEXT_PACK.md` first, then the task's brief. **Attach** the files the brief lists.
4. **Save the answer** as a Markdown file in `docs/ai-team/inbox/`, named `T-03-chatgpt-2026-10-28.md` (task, assistant, date). Keep the assistant's attribution line at the top.
5. **Tell Claude** the file is there. Claude checks it against the objectives, rules, and facts, merges it into the right file, updates the booklet status, and lists anything that needs Bridget or Gavin.
6. **Gavin or Bridget approves.** Only then does the status become Have.

## Ground rules for every assistant

- Never invent prices, policies, legal requirements, credentials, testimonials, or facts about Checkmark. Write "TBD" and flag it.
- Research must include working links and the date checked.
- Do not describe the school as accredited, licensed, or state approved.
- Policy text about tuition, refunds, records, or minors is a draft until an attorney or NMHED confirms it.
- Use the program's vocabulary: Module, Chapter, Class, Lab; Not yet / Meets / Exceeds.
- Write plainly, in Checkmark's voice: a working engineer mentoring a student. No hype, no emoji.
