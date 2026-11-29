import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from 'react'
import { DB, Progress, Round, buildDB } from './data/students'
import { Level, assignmentById, chapterOf } from './data/curriculum'
import { Msg, Post, THREADS, WALL } from './data/sample'
import { TODAY, toIso } from './lib/dates'
import { missingWork } from './lib/derive'

export type Role = 'student' | 'teacher'
export interface Todo { id: string; text: string; done: boolean }

interface Ctx {
  db: DB; role: Role; setRole: (r: Role) => void
  viewAs: string; setViewAs: (id: string) => void
  toast: string | null; say: (m: string) => void
  threads: Record<string, Msg[]>; sendMsg: (studentId: string, from: 'student' | 'teacher', text: string) => void
  wall: Post[]; postWall: (author: string, text: string, teacher?: boolean) => void; reportPost: (id: string) => void
  todos: Record<string, Todo[]>; addTodo: (sid: string, text: string) => void; toggleTodo: (sid: string, id: string) => void
  submitWork: (sid: string, aid: string, file: string, reflection: string, note: string) => void
  recordAttempt: (sid: string, aid: string, score: number) => void
  completeLab: (sid: string, aid: string) => void
  decideHeld: (sid: string, d: 'open' | 'hold' | 'catchup', date?: string) => void
  addNote: (sid: string, text: string) => void
  returnGrade: (sid: string, aid: string, levels: Record<string, Level>, comments: Record<string, string>, feedback: string) => void
  notifRead: boolean; setNotifRead: (b: boolean) => void
  reset: () => void
}
const C = createContext<Ctx>(null as unknown as Ctx)
export const useApp = () => useContext(C)

export function AppProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DB>(buildDB)
  const [role, setRole] = useState<Role>('student')
  const [viewAs, setViewAs] = useState('jamie')
  const [toast, setToast] = useState<string | null>(null)
  const [threads, setThreads] = useState(THREADS)
  const [wall, setWall] = useState(WALL)
  const [todos, setTodos] = useState<Record<string, Todo[]>>({ jamie: [{ id: 't1', text: 'Re-listen to my reference track on studio monitors', done: false }, { id: 't2', text: 'Clean up my sample folder names', done: true }] })
  const [notifRead, setNotifRead] = useState(false)

  const say = useCallback((m: string) => { setToast(m); window.setTimeout(() => setToast(t => (t === m ? null : t)), 3200) }, [])
  const mutate = (fn: (d: DB) => void) => setDb(prev => { const n = structuredClone(prev); fn(n); return n })

  const releaseHold = (d: DB, sid: string) => {
    const s = d.students.find(x => x.id === sid)!
    if (s.held && s.step < 3 && missingWork(s, d).length === 0) { s.current = s.held; s.held = undefined; s.heldDecision = undefined; s.catchUp = undefined }
  }

  const value: Ctx = {
    db, role, setRole, viewAs, setViewAs, toast, say, threads, wall, todos, notifRead, setNotifRead,
    sendMsg: (sid, from, text) => setThreads(t => ({ ...t, [sid]: [...(t[sid] ?? []), { id: 'm' + Math.random(), from, text, at: 'Just now' }] })),
    postWall: (author, text, teacher) => setWall(w => [{ id: 'w' + Math.random(), author, text, at: 'Just now', teacher, replies: 0 }, ...w]),
    reportPost: id => { setWall(w => w.map(p => (p.id === id ? { ...p, reported: true } : p))); say('Post reported to your teacher.') },
    addTodo: (sid, text) => setTodos(t => ({ ...t, [sid]: [...(t[sid] ?? []), { id: 't' + Math.random(), text, done: false }] })),
    toggleTodo: (sid, id) => setTodos(t => ({ ...t, [sid]: (t[sid] ?? []).map(x => (x.id === id ? { ...x, done: !x.done } : x)) })),
    submitWork: (sid, aid, file, reflection, note) => mutate(d => {
      const p = d.progress[sid][aid]
      const rounds = p.rounds ?? []
      const r: Round = { round: rounds.length + 1, date: toIso(TODAY), file, reflection, teacherNote: note || undefined }
      p.rounds = [...rounds, r]; p.status = 'submitted'
      if (p.resubsLeft === undefined) p.resubsLeft = 2
      else if (rounds.length) p.resubsLeft = Math.max(0, p.resubsLeft - 1)
      releaseHold(d, sid)
    }),
    recordAttempt: (sid, aid, score) => mutate(d => {
      const p = d.progress[sid][aid]; const n = (p.attempts?.length ?? 0) + 1
      p.attempts = [...(p.attempts ?? []), { n, score, date: toIso(TODAY) }]; p.status = 'done'
      releaseHold(d, sid)
    }),
    completeLab: (sid, aid) => mutate(d => { const p = d.progress[sid][aid]; p.status = 'done'; p.labSteps = 6; releaseHold(d, sid) }),
    decideHeld: (sid, dec, date) => mutate(d => {
      const s = d.students.find(x => x.id === sid)!
      if (dec === 'open' && s.held) { s.current = s.held; s.held = undefined; s.heldDecision = undefined }
      if (dec === 'hold') s.heldDecision = 'hold'
      if (dec === 'catchup' && date) { s.heldDecision = 'catchup'; s.catchUp = { chapter: s.current, due: date, setOn: toIso(TODAY), for: missingWork(s, d).map(a => a.title).join(', ') || chapterOf(s.current).title } }
    }),
    addNote: (sid, text) => mutate(d => { d.students.find(x => x.id === sid)!.notes.unshift({ id: 'n' + Math.random(), date: toIso(TODAY), text, author: 'Gavin Hammond' }) }),
    returnGrade: (sid, aid, levels, comments, feedback) => mutate(d => {
      const p = d.progress[sid][aid]; const r = p.rounds![p.rounds!.length - 1]
      r.levels = levels; r.comments = comments; r.feedback = feedback; r.returnedOn = toIso(TODAY)
      const allMeet = Object.values(levels).every(l => l !== 'Not yet')
      p.status = allMeet ? 'done' : 'returned'
      void assignmentById
    }),
    reset: () => { setDb(buildDB()); setThreads(THREADS); setWall(WALL); say('Sample data reset.') },
  }
  const v = useMemo(() => value, [db, role, viewAs, toast, threads, wall, todos, notifRead]) // eslint-disable-line
  return <C.Provider value={v}>{children}</C.Provider>
}
export const useStudent = () => { const { db, viewAs } = useApp(); const s = db.students.find(x => x.id === viewAs)!; return { s, prog: db.progress[s.id] as Record<string, Progress> } }
