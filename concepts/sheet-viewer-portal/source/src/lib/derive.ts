import { ALL_ASSIGNMENTS, Assignment, CHAPTERS, Level, MODULES, assignmentById, chapterOf, moduleOf, objectiveById } from '../data/curriculum'
import { DB, Progress, Student } from '../data/students'
import { TODAY, addDays, diffDays, fmt, parse, toIso } from './dates'

export const openDate = (s: Student, k: number) => addDays(parse(s.start), (k - 1) * 14)
export const dueDate = (s: Student, a: Assignment) => addDays(openDate(s, a.k), a.dueOffset)

export type ChState = 'completed' | 'current' | 'held' | 'locked'
export const chapterState = (s: Student, k: number): ChState =>
  k < s.current ? 'completed' : k === s.current ? 'current' : k === s.held ? 'held' : 'locked'

export const weekOf = (s: Student) => Math.max(1, Math.min(48, Math.floor(diffDays(TODAY, parse(s.start)) / 7) + 1))
export const attendedCount = (s: Student) => Object.values(s.attendance).filter(v => v !== 'A').length
export const absences = (s: Student) => Object.values(s.attendance).filter(v => v === 'A').length
export const attendancePct = (s: Student) => (s.classesHeld === 0 ? 100 : Math.round((attendedCount(s) / s.classesHeld) * 100))
export const ATTENDANCE_MIN = 90

export const letter = (score: number) => (score >= 90 ? 'A' : score >= 80 ? 'B' : score >= 70 ? 'C' : score >= 60 ? 'D' : 'F')
export const bestScore = (p?: Progress) => (p?.attempts?.length ? Math.max(...p.attempts.map(a => a.score)) : undefined)
export const RETAKE_FLAG = 3 // retakes (attempts after the first) before the portal flags a student

export const retakes = (p?: Progress) => Math.max(0, (p?.attempts?.length ?? 0) - 1)

export const latestRound = (p?: Progress) => p?.rounds?.[p.rounds.length - 1]
/** latest assessed level for an objective, across rounds */
export function objectiveLevel(prog: Record<string, Progress>, objId: string): Level | undefined {
  let level: Level | undefined
  for (const a of ALL_ASSIGNMENTS) {
    if (a.kind !== 'project' || !a.objectiveIds.includes(objId)) continue
    const rounds = prog[a.id]?.rounds ?? []
    for (const r of rounds) if (r.levels?.[objId]) level = r.levels[objId]
  }
  return level
}
export const LEVEL_SCORE: Record<Level, number> = { 'Not yet': 0, Meets: 85, Exceeds: 100 }

export function moduleObjectives(mod: number) {
  const m = MODULES[mod - 1]
  return [...m.chapters.flatMap(c => c.objectives), m.care]
}
export function essentialProgress(prog: Record<string, Progress>, mod: number) {
  const ess = moduleObjectives(mod).filter(o => o.essential)
  const met = ess.filter(o => { const l = objectiveLevel(prog, o.id); return l === 'Meets' || l === 'Exceeds' }).length
  return { met, total: ess.length }
}
/** preview of the end-of-module grade (2D): average of final levels, assessed objectives only */
export function modulePreview(prog: Record<string, Progress>, mod: number) {
  const scores: number[] = []
  for (const o of moduleObjectives(mod)) { const l = objectiveLevel(prog, o.id); if (l) scores.push(LEVEL_SCORE[l]) }
  if (!scores.length) return undefined
  const pct = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
  return { pct, letter: letter(pct), n: scores.length }
}

export type Eff = 'done' | 'submitted' | 'overdue' | 'returned' | 'todo'
export function resubmitBy(p: Progress) { const r = latestRound(p); return r?.returnedOn ? addDays(parse(r.returnedOn), 14) : undefined }
export function effStatus(s: Student, a: Assignment, p: Progress): Eff {
  if (p.status === 'done') return 'done'
  if (p.status === 'submitted') return 'submitted'
  if (p.status === 'returned') return 'returned'
  return a.k <= s.current && diffDays(dueDate(s, a), TODAY) < 0 ? 'overdue' : 'todo'
}
export const itemDue = (s: Student, a: Assignment, p: Progress) => (p.status === 'returned' ? resubmitBy(p) ?? dueDate(s, a) : dueDate(s, a))

export interface DueItem { a: Assignment; due: Date; eff: Eff; p: Progress }
export function dueItems(s: Student, db: DB): DueItem[] {
  const prog = db.progress[s.id]
  const items: DueItem[] = []
  for (const a of ALL_ASSIGNMENTS) {
    if (a.k > s.current && !(s.heldDecision && false)) continue
    const p = prog[a.id]
    const eff = effStatus(s, a, p)
    if (eff === 'done' || eff === 'submitted') continue
    items.push({ a, due: itemDue(s, a, p), eff, p })
  }
  return items.sort((x, y) => x.due.getTime() - y.due.getTime())
}
export const missingWork = (s: Student, db: DB) =>
  chapterOf(s.current).assignments.filter(a => db.progress[s.id][a.id].status === 'todo')

export const retakeFlags = (s: Student, db: DB) =>
  ALL_ASSIGNMENTS.filter(a => a.kind === 'quiz' && retakes(db.progress[s.id][a.id]) >= RETAKE_FLAG).map(a => ({ a, n: retakes(db.progress[s.id][a.id]) }))

export const STEPS = [
  { step: 0, label: 'On pace', short: 'On pace', rule: 'Attending and submitting on time.' },
  { step: 1, label: 'Step 1 · Nudge', short: 'Nudge', rule: 'After 1 missed class or 1 late submission: automatic reminder to the student, flag for the teacher.' },
  { step: 2, label: 'Step 2 · Check-in', short: 'Check-in', rule: 'After 2 misses or 2 weeks behind: meet with the teacher and agree a written catch-up plan.' },
  { step: 3, label: 'Step 3 · Probation', short: 'Probation', rule: 'After 3 misses in a module or 4 weeks behind: cannot move to the next chapter until the plan is done. Admin is notified.' },
  { step: 4, label: 'Step 4 · Decision', short: 'Decision', rule: 'If that still does not work: a formal deferral (up to 180 days) or withdrawal.' },
] as const

export interface Attention {
  id: string; kind: 'held' | 'missed' | 'behind' | 'retakes' | 'submission'
  student: Student; title: string; detail: string; urgency: number; link: string; linkLabel: string
}
export function attentionItems(db: DB): Attention[] {
  const out: Attention[] = []
  for (const s of db.students) {
    if (s.status !== 'active') continue
    const prog = db.progress[s.id]
    if (s.held && !s.heldDecision) {
      const miss = missingWork(s, db).map(a => a.title)
      out.push({ id: `held-${s.id}`, kind: 'held', student: s, urgency: 100, title: `Ch ${s.held} held`,
        detail: `Waiting on: ${miss.join(', ') || 'Chapter ' + s.current + ' work'}.`, link: `/teacher/student/${s.id}`, linkLabel: 'Decide' })
    }
    for (const a of ALL_ASSIGNMENTS) {
      const p = prog[a.id]
      if (p.status === 'submitted' && a.k <= s.current) {
        const r = latestRound(p)!
        const waited = diffDays(TODAY, parse(r.date))
        out.push({ id: `sub-${s.id}-${a.id}`, kind: 'submission', student: s, urgency: 60 + waited, title: a.title,
          detail: `Round ${r.round}${r.round > 1 ? ' · resubmission' : ''} · ${waited}d`, link: `/teacher/grade/${s.id}~${a.id}`, linkLabel: 'Grade' })
      }
    }
    const misses = absences(s)
    if (misses >= 1 || attendancePct(s) < ATTENDANCE_MIN) {
      out.push({ id: `miss-${s.id}`, kind: 'missed', student: s, urgency: 40 + misses * 10 + s.step * 8,
        title: `${misses} missed`, detail: `Attendance ${attendancePct(s)}% (min ${ATTENDANCE_MIN}%). ${STEPS[s.step].short}${s.checkIn ? ' · Nov 30' : ''}.`,
        link: `/teacher/student/${s.id}`, linkLabel: 'Open' })
    }
    const overdue = dueItems(s, db).filter(i => i.eff === 'overdue')
    if (overdue.length || s.catchUp) {
      const catchTxt = s.catchUp ? ` Open catch-up due ${fmt(parse(s.catchUp.due))}.` : ''
      out.push({ id: `behind-${s.id}`, kind: 'behind', student: s, urgency: 50 + overdue.length * 6 + s.step * 8,
        title: overdue.length ? `${overdue.length} overdue` : 'Catch-up', detail: overdue.length ? overdue.map(o => o.a.title).slice(0, 2).join(', ') + '.' + catchTxt : `Catch-up underway.${catchTxt}`, link: `/teacher/student/${s.id}`, linkLabel: 'Open' })
    }
    for (const f of retakeFlags(s, db)) {
      out.push({ id: `retake-${s.id}-${f.a.id}`, kind: 'retakes', student: s, urgency: 45, title: `“${f.a.title}” × ${f.n}`,
        detail: `Best ${bestScore(prog[f.a.id])}%. A walkthrough may help more than another attempt.`, link: `/teacher/student/${s.id}#attempts`, linkLabel: 'Attempts' })
    }
  }
  return out.sort((a, b) => b.urgency - a.urgency)
}
export { CHAPTERS, MODULES, assignmentById, chapterOf, moduleOf, objectiveById, toIso }
