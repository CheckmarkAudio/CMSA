import { useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import { AudioWaveform, Bell, BookOpen, Bookmark, Inbox, Menu, Palette, Search, ClipboardCheck, CircleAlert, Users } from 'lucide-react'
import { CHAPTERS, MODULES } from '../data/curriculum'
import { Avatar } from '../components/ui'
import { useApp } from '../store'
import { dueItems } from '../lib/derive'
import { dispatchPane } from './pane'
import { useUI } from './ui-state'
import logoBlack from '../assets/logo-school-black.png'

/* Phone only (CSS hides these on wider screens): a top icon bar with "Go to a page", and a fixed bottom tab bar. */
interface Hit { label: string; hint?: string; to: string }

function GoTo() {
  const { role, db } = useApp()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLLabelElement>(null)
  const hits = useMemo<Hit[]>(() => {
    const pages: Hit[] = role === 'student'
      ? [{ label: 'Lessons', to: '/learn/all' }, { label: 'Due', to: '/learn/due' }, { label: 'Videos', to: '/learn/videos' }, { label: 'Tests', to: '/learn/tests' }, { label: 'Saved', to: '/learn/saved' }, { label: 'Recent', to: '/learn/recent' }, { label: 'Patch Lab', to: '/learn/tools/patch-lab' }]
      : [{ label: 'Attention', to: '/teacher/attention' }, { label: 'Grade', to: '/teacher/grade' }, { label: 'Roster', to: '/teacher/roster' }]
    const lessons: Hit[] = CHAPTERS.map(c => ({ label: c.title, hint: `${c.m}.${c.c}`, to: role === 'student' ? `/learn/all/${c.k}/cover` : `/teacher/m${c.m}/${c.k}/cover` }))
    const people: Hit[] = role === 'teacher' ? db.students.map(s => ({ label: s.name, hint: 'Student', to: `/teacher/roster/${s.id}/overview` })) : []
    const all = [...pages, ...people, ...lessons]
    const n = q.trim().toLowerCase()
    return (n ? all.filter(h => (h.label + ' ' + (h.hint ?? '')).toLowerCase().includes(n)) : pages).slice(0, 8)
  }, [q, role, db])
  const pick = (h: Hit) => { setQ(''); setOpen(false); nav(h.to); setTimeout(() => dispatchPane('auto'), 80) }
  const r = open ? box.current?.getBoundingClientRect() : undefined
  return (
    <>
      <label ref={box} className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-line bg-paper px-3 py-2 focus-within:border-moss-500 focus-within:ring-2 focus-within:ring-moss-500/25">
        <Search size={15} className="shrink-0 text-quiet" />
        <input value={q} onChange={e => { setQ(e.target.value); setOpen(true) }} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={e => { if (e.key === 'Enter' && hits[0]) pick(hits[0]); if (e.key === 'Escape') setOpen(false) }}
          placeholder="Go to a page" aria-label="Go to a page" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-quiet" />
      </label>
      {open && r && createPortal(
        <div role="listbox" aria-label="Pages" className="pop !p-1.5" style={{ left: 8, right: 8, top: r.bottom + 6, maxHeight: '55vh' }}>
          {hits.map(h => <button key={h.to} role="option" aria-selected={false} className="pop-item" onPointerDown={e => e.preventDefault()} onClick={() => pick(h)}>{h.hint && <span className="mono w-9 shrink-0 text-quiet">{h.hint}</span>}<span className="min-w-0 flex-1 truncate">{h.label}</span></button>)}
          {!hits.length && <div className="px-3 py-3 text-center text-sm text-quiet">No match</div>}
        </div>, document.body)}
    </>
  )
}

export function PhoneTop() {
  const { role, db, viewAs } = useApp()
  const { setModal } = useUI()
  const nav = useNavigate()
  const s = db.students.find(x => x.id === viewAs)
  const dueN = role === 'student' && s ? dueItems(s, db).length : 0
  return (
    <div className="phone-top" role="banner">
      <img src={logoBlack} alt="Checkmark" width={30} height={30} className="h-[30px] w-[30px] shrink-0 object-contain" />
      <GoTo />
      <button className="icon-btn" aria-label="Theme and colors" onClick={() => setModal('settings')}><Palette size={17} /></button>
      <button className="icon-btn" aria-label="Messages" onClick={() => setModal('inbox')}><Inbox size={17} /></button>
      <button className="icon-btn relative" aria-label="Notifications" onClick={() => { nav(role === 'student' ? '/learn/due' : '/teacher/attention'); setTimeout(() => dispatchPane('library'), 80) }}><Bell size={17} />{dueN > 0 && <span className="absolute right-0.5 top-0.5 h-2 w-2 rounded-full bg-clay-500" />}</button>
      {role === 'student' && s && <button className="shrink-0" aria-label="Settings" onClick={() => setModal('settings')}><Avatar s={s} size={30} /></button>}
    </div>
  )
}

export function PhoneTabs({ pane }: { pane: string }) {
  const { role } = useApp()
  const loc = useLocation()
  const nav = useNavigate()
  const p = loc.pathname
  const tab = (id: string, label: string, icon: React.ReactNode, active: boolean, run: () => void) => (
    <button key={id} className={`tabbar-btn ${active ? 'is-on' : ''}`} aria-current={active ? 'page' : undefined} onClick={run}>{icon}<span>{label}</span></button>
  )
  const to = (path: string, pane: 'library' | 'reader') => () => { nav(path); setTimeout(() => dispatchPane(pane), 60) }
  const more = pane === 'sidebar'
  return (
    <nav className="tabbar" aria-label="Main">
      {role === 'student' ? <>
        {tab('lib', 'Library', <BookOpen size={20} />, !more && !p.includes('/saved') && !p.includes('/col-') && !p.includes('/tools/'), to('/learn/all', 'library'))}
        {tab('saved', 'Saved', <Bookmark size={20} />, !more && (p.includes('/saved') || p.includes('/col-')), to('/learn/saved', 'library'))}
        {tab('patch', 'Patch Lab', <AudioWaveform size={20} />, !more && p.includes('/tools/patch-lab'), to('/learn/tools/patch-lab', 'reader'))}
      </> : <>
        {tab('att', 'Attention', <CircleAlert size={20} />, !more && p.includes('/attention'), to('/teacher/attention', 'library'))}
        {tab('grade', 'Grade', <ClipboardCheck size={20} />, !more && p.includes('/grade') && !p.includes('/m'), to('/teacher/grade', 'library'))}
        {tab('roster', 'Roster', <Users size={20} />, !more && p.includes('/roster'), to('/teacher/roster', 'library'))}
      </>}
      {tab('more', 'More', <Menu size={20} />, more, () => dispatchPane('sidebar'))}
    </nav>
  )
}
