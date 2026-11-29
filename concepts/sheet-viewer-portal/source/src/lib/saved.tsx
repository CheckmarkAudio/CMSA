import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { chapterOf } from '../data/curriculum'
import { FState } from './filter'
import { lsGet, lsSet } from './ls'

/* Everything a student keeps: bookmarks (lesson / page / video moment / passage), personal collections,
   saved filters, recent lessons and view preferences. Stored in localStorage on this device. */
export type BKind = 'lesson' | 'page' | 'moment' | 'passage'
export interface Bookmark { id: string; sid: string; kind: BKind; k: number; page?: string; t?: number; hl?: { id: string; start: number; end: number; text: string }; at: number }
export interface Collection { id: string; sid: string; name: string; ids: string[] }
export interface SavedFilter { id: string; sid: string; name: string; scope: string; st: FState }
export interface Prefs { zoom: number; fit: 'page' | 'width' | 'manual'; mode: 'single' | 'scroll'; thumbs: boolean }
interface Data { v: 1; bookmarks: Bookmark[]; collections: Collection[]; filters: SavedFilter[]; recent: Record<string, { k: number; at: number }[]>; prefs: Prefs }
const KEY = 'cmsa.saved.v1'
const uid = () => Math.random().toString(36).slice(2, 8)
export const PAGE_LABEL: Record<string, string> = { cover: 'Cover', watch: 'Watch', read: 'Read', test: 'Test', lab: 'Lab', project: 'Project' }
export const KIND_LABEL: Record<BKind, string> = { lesson: 'Lesson', page: 'Page', moment: 'Moment', passage: 'Passage' }
export const fmtClock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

function seed(): Data {
  const ch4 = chapterOf(4)
  const o = ch4.objectives[1].text
  const phrase = 'subdivisions (quarter, eighth, sixteenth, triplet)'
  const start = Math.max(0, o.indexOf(phrase))
  const now = Date.now()
  const b = (id: string, p: Partial<Bookmark> & Pick<Bookmark, 'kind' | 'k'>, ago: number): Bookmark => ({ id, sid: 'jamie', at: now - ago * 3600e3, ...p })
  const bookmarks: Bookmark[] = [
    b('s1', { kind: 'lesson', k: 3 }, 90), b('s2', { kind: 'lesson', k: 4 }, 30),
    b('s3', { kind: 'page', k: 4, page: 'read' }, 20),
    b('s4', { kind: 'moment', k: 4, page: 'watch', t: 163 }, 8),
    b('s5', { kind: 'passage', k: 4, page: 'read', hl: { id: `o-${ch4.objectives[1].id}`, start, end: start + phrase.length, text: phrase } }, 5),
  ]
  return {
    v: 1, bookmarks,
    collections: [{ id: 'c-sample1', sid: 'jamie', name: 'Before the project', ids: ['s4', 's5'] }, { id: 'c-sample2', sid: 'jamie', name: 'Rhythm', ids: ['s2', 's3'] }],
    filters: [{ id: 'f-sample1', sid: 'jamie', name: 'Open tests', scope: 'all', st: { q: '', filters: { todo: ['Test'] }, sort: 'order' } }],
    recent: { jamie: [{ k: 4, at: now - 3600e3 }, { k: 3, at: now - 26 * 3600e3 }] },
    prefs: { zoom: 1, fit: 'page', mode: 'single', thumbs: true },
  }
}
const load = (): Data => { const d = lsGet<Data | null>(KEY, null); return d && d.v === 1 ? { ...d, prefs: { ...seed().prefs, ...d.prefs } } : seed() }

interface Ctx {
  data: Data
  bookmarksOf: (sid: string) => Bookmark[]
  collectionsOf: (sid: string) => Collection[]
  filtersOf: (sid: string) => SavedFilter[]
  recentOf: (sid: string) => { k: number; at: number }[]
  lessonSaved: (sid: string, k: number) => Bookmark | undefined
  toggleLesson: (sid: string, k: number) => boolean
  toggleMark: (sid: string, spec: Omit<Bookmark, 'id' | 'at' | 'sid'>) => boolean
  findMark: (sid: string, spec: Omit<Bookmark, 'id' | 'at' | 'sid'>) => Bookmark | undefined
  addPassage: (sid: string, k: number, hl: NonNullable<Bookmark['hl']>) => void
  removeMark: (id: string) => void
  createCollection: (sid: string, name: string, ids?: string[]) => string
  renameCollection: (id: string, name: string) => void
  deleteCollection: (id: string) => void
  setInCollection: (cid: string, bid: string, on: boolean) => void
  moveInCollection: (cid: string, bid: string, dir: -1 | 1) => void
  collectLessons: (sid: string, ks: number[], cid: string) => void
  saveFilter: (sid: string, name: string, scope: string, st: FState) => void
  deleteFilter: (id: string) => void
  touchRecent: (sid: string, k: number) => void
  setPrefs: (p: Partial<Prefs>) => void
  resetSaved: () => void
}
const C = createContext<Ctx>(null as unknown as Ctx)
export const useSaved = () => useContext(C)

const same = (b: Bookmark, s: Omit<Bookmark, 'id' | 'at' | 'sid'>) =>
  b.kind === s.kind && b.k === s.k && (s.kind === 'lesson' || (s.kind === 'page' && b.page === s.page) ||
    (s.kind === 'moment' && Math.abs((b.t ?? 0) - (s.t ?? 0)) < 3) || (s.kind === 'passage' && b.hl?.id === s.hl?.id && b.hl?.start === s.hl?.start && b.hl?.end === s.hl?.end))

export function SavedProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Data>(load)
  useEffect(() => { lsSet(KEY, data) }, [data])
  const upd = useCallback((fn: (d: Data) => Data) => setData(fn), [])

  const value = useMemo<Ctx>(() => ({
    data,
    bookmarksOf: sid => data.bookmarks.filter(b => b.sid === sid),
    collectionsOf: sid => data.collections.filter(c => c.sid === sid),
    filtersOf: sid => data.filters.filter(f => f.sid === sid),
    recentOf: sid => data.recent[sid] ?? [],
    lessonSaved: (sid, k) => data.bookmarks.find(b => b.sid === sid && b.kind === 'lesson' && b.k === k),
    findMark: (sid, spec) => data.bookmarks.find(b => b.sid === sid && same(b, spec)),
    toggleLesson: (sid, k) => {
      const ex = data.bookmarks.find(b => b.sid === sid && b.kind === 'lesson' && b.k === k)
      upd(d => ex ? { ...d, bookmarks: d.bookmarks.filter(b => b.id !== ex.id), collections: d.collections.map(c => ({ ...c, ids: c.ids.filter(i => i !== ex.id) })) }
        : { ...d, bookmarks: [...d.bookmarks, { id: uid(), sid, kind: 'lesson', k, at: Date.now() }] })
      return !ex
    },
    toggleMark: (sid, spec) => {
      const ex = data.bookmarks.find(b => b.sid === sid && same(b, spec))
      upd(d => ex ? { ...d, bookmarks: d.bookmarks.filter(b => b.id !== ex.id), collections: d.collections.map(c => ({ ...c, ids: c.ids.filter(i => i !== ex.id) })) }
        : { ...d, bookmarks: [...d.bookmarks, { ...spec, id: uid(), sid, at: Date.now() }] })
      return !ex
    },
    addPassage: (sid, k, hl) => upd(d => d.bookmarks.some(b => b.sid === sid && same(b, { kind: 'passage', k, hl })) ? d : { ...d, bookmarks: [...d.bookmarks, { id: uid(), sid, kind: 'passage', k, page: 'read', hl, at: Date.now() }] }),
    removeMark: id => upd(d => ({ ...d, bookmarks: d.bookmarks.filter(b => b.id !== id), collections: d.collections.map(c => ({ ...c, ids: c.ids.filter(i => i !== id) })) })),
    createCollection: (sid, name, ids = []) => { const id = 'c-' + uid(); upd(d => ({ ...d, collections: [...d.collections, { id, sid, name: name.trim() || 'Collection', ids }] })); return id },
    renameCollection: (id, name) => upd(d => ({ ...d, collections: d.collections.map(c => c.id === id ? { ...c, name: name.trim() || c.name } : c) })),
    deleteCollection: id => upd(d => ({ ...d, collections: d.collections.filter(c => c.id !== id) })),
    setInCollection: (cid, bid, on) => upd(d => ({ ...d, collections: d.collections.map(c => c.id !== cid ? c : { ...c, ids: on ? (c.ids.includes(bid) ? c.ids : [...c.ids, bid]) : c.ids.filter(i => i !== bid) }) })),
    moveInCollection: (cid, bid, dir) => upd(d => ({ ...d, collections: d.collections.map(c => { if (c.id !== cid) return c; const i = c.ids.indexOf(bid), j = i + dir; if (i < 0 || j < 0 || j >= c.ids.length) return c; const ids = [...c.ids]; [ids[i], ids[j]] = [ids[j], ids[i]]; return { ...c, ids } }) })),
    collectLessons: (sid, ks, cid) => upd(d => {
      let bms = d.bookmarks; const add: string[] = []
      for (const k of ks) { let b = bms.find(x => x.sid === sid && x.kind === 'lesson' && x.k === k); if (!b) { b = { id: uid(), sid, kind: 'lesson', k, at: Date.now() }; bms = [...bms, b] } add.push(b.id) }
      return { ...d, bookmarks: bms, collections: d.collections.map(c => c.id !== cid ? c : { ...c, ids: [...c.ids, ...add.filter(i => !c.ids.includes(i))] }) }
    }),
    saveFilter: (sid, name, scope, st) => upd(d => ({ ...d, filters: [...d.filters, { id: 'f-' + uid(), sid, name: name.trim() || 'Filter', scope, st: JSON.parse(JSON.stringify(st)) }] })),
    deleteFilter: id => upd(d => ({ ...d, filters: d.filters.filter(f => f.id !== id) })),
    touchRecent: (sid, k) => upd(d => { const cur = d.recent[sid] ?? []; if (cur[0]?.k === k) return d; return { ...d, recent: { ...d.recent, [sid]: [{ k, at: Date.now() }, ...cur.filter(x => x.k !== k)].slice(0, 12) } } }),
    setPrefs: p => upd(d => ({ ...d, prefs: { ...d.prefs, ...p } })),
    resetSaved: () => setData(prev => ({ ...seed(), prefs: prev.prefs })),
  }), [data, upd])
  return <C.Provider value={value}>{children}</C.Provider>
}
