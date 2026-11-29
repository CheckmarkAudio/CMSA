import { ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { BookMarked, BookOpen, Bookmark as BookmarkIcon, CalendarClock, ChevronDown, ChevronUp, CircleHelp, Clock, FileText, FlaskConical, Folder, FolderMinus, FolderPlus, Inbox, Info, Library, Lock, Pencil, Play, PlayCircle, Plus, Quote, Settings, SlidersHorizontal, Star, Trash2, Upload } from 'lucide-react'
import { CHAPTERS, Chapter, MODULES, chapterOf } from '../data/curriculum'
import { useApp, useStudent } from '../store'
import { attendancePct, bestScore, chapterState, dueItems, openDate } from '../lib/derive'
import { fmt, rel } from '../lib/dates'
import { ProgressBar } from '../components/ui'
import { FState, Spec, emptyF, facetCounts, filterRows, hasActive, norm } from '../lib/filter'
import { Bookmark, KIND_LABEL, PAGE_LABEL, fmtClock, useSaved } from '../lib/saved'
import { ArtInk, ArtPlate, EmptyArt } from '../shell/Art'
import { ART, chapterArt, moduleArt } from '../art'
import { Brand, EmptyReader, ListCount, LibraryHeader, PageDef, Reader, RoleSwitch, Row, Shell, SideHeading, SideLink, ToolCard, ToolFrame, ToolsNav } from '../shell/Shell'
import { FilterBar } from '../shell/Facets'
import { CollectionPicker } from '../shell/Collect'
import { BookmarkMenu } from '../shell/BookmarkMenu'
import { PopMenu } from '../shell/Pop'
import { InfoDot, Tip } from '../shell/Tip'
import { useUI } from '../shell/ui-state'
import { TOOLS, TOOLS as TOOL_LIST } from '../tools'
import { Cover, Lab, LockedNote, PageProps, Project, Read, Test, Watch } from './pages'
import { fmtT, mediaFor } from './media'

const PAGE_FOR = { quiz: 'test', walkthrough: 'lab', project: 'project' } as const
const KIND_ICON = { lesson: Star, page: FileText, moment: Play, passage: Quote } as const
const TITLES: Record<string, string> = { all: 'Lessons', due: 'Due', videos: 'Videos', tests: 'Tests', saved: 'Saved', recent: 'Recent' }
const SORTS = [{ id: 'order', label: 'Curriculum' }, { id: 'title', label: 'A to Z' }, { id: 'recent', label: 'Recent' }, { id: 'saved', label: 'Saved first' }]
const SAVED_SORTS = [{ id: 'new', label: 'Newest' }, { id: 'old', label: 'Oldest' }, { id: 'lesson', label: 'Lesson order' }]

export default function StudentApp() {
  const loc = useLocation()
  const nav = useNavigate()
  const { db, setModal, say } = { ...useApp(), ...useUI() }
  const { tabs, openTab, closeTab, keepTab, closeOthers, closeAll } = useUI()
  const { s, prog } = useStudent()
  const sv = useSaved()
  const parts = loc.pathname.split('/').filter(Boolean) // learn, scope, k, page
  const colId = parts[1]?.startsWith('col-') ? parts[1].slice(4) : undefined
  const col = colId ? sv.collectionsOf(s.id).find(c => c.id === colId) : undefined
  const toolView = parts[1] === 'tools' ? TOOL_LIST.find(x => x.id === parts[2]) : undefined
  const scope = TITLES[parts[1]] || /^m[123]$/.test(parts[1] ?? '') || col ? parts[1] : 'all'
  const isMod = /^m[123]$/.test(scope)
  const k = parts[2] ? Number(parts[2]) : undefined
  const ch = k && k >= 1 && k <= 24 ? chapterOf(k) : undefined
  const page = parts[3] ?? 'cover'
  const qp = new URLSearchParams(loc.search)
  const t0 = qp.get('t'); const hl = qp.get('hl')
  const [fs, setFs] = useState<Record<string, FState>>({})
  const [sel, setSel] = useState<number[] | null>(null)
  const [answers, setAnswers] = useState<Record<number, Record<string, number>>>({})
  const playhead = useRef(0)
  const due = dueItems(s, db)
  const overdue = due.filter(d => d.eff === 'overdue').length
  const marks = sv.bookmarksOf(s.id)
  const cols = sv.collectionsOf(s.id)
  const myFilters = sv.filtersOf(s.id)
  const recent = sv.recentOf(s.id)

  const lessonUrl = (kk: number, pg = 'cover', sc = scope) => `/learn/${sc}/${kk}/${pg}`
  const bmUrl = (b: Bookmark) => b.kind === 'moment' ? `${lessonUrl(b.k, 'watch')}?t=${b.t ?? 0}` : b.kind === 'passage' ? `${lessonUrl(b.k, 'read')}?hl=${b.id}` : lessonUrl(b.k, b.kind === 'page' ? b.page ?? 'cover' : 'cover')
  useEffect(() => { if (ch) openTab('student', { key: `ch-${ch.k}`, label: `${ch.m}.${ch.c} ${ch.title}`, to: loc.pathname + loc.search }) }, [loc.pathname, loc.search]) // eslint-disable-line
  useEffect(() => { if (ch) sv.touchRecent(s.id, ch.k) }, [ch?.k, s.id]) // eslint-disable-line
  useEffect(() => { setSel(null) }, [scope])

  const defSort = scope === 'saved' || col ? (col ? 'manual' : 'new') : 'order'
  const F = fs[scope] ?? emptyF(defSort)
  const setF = (st: FState) => setFs(x => ({ ...x, [scope]: st }))
  const applySaved = (f: { scope: string; st: FState }) => { setFs(x => ({ ...x, [f.scope]: f.st })); nav(`/learn/${f.scope}`) }

  /* ---------------- sidebar ---------------- */
  const [newName, setNewName] = useState('')
  const cur = chapterOf(s.current)
  const sidebar = (
    <div className="flex h-full flex-col gap-3 p-3">
      <Brand />
      <RoleSwitch />
      <Tip text={`${cur.m}.${cur.c} ${cur.title}`} block><button className="btn-primary w-full justify-start" onClick={() => nav(lessonUrl(s.current, 'cover', 'all'))}><PlayCircle size={16} />Continue</button></Tip>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <SideHeading>Library</SideHeading>
        <SideLink icon={<Library size={16} />} label="Lessons" to="/learn/all" active={scope === 'all'} tip="All 24 lessons" />
        <SideLink icon={<CalendarClock size={16} />} label="Due" to="/learn/due" active={scope === 'due'} count={overdue || due.length} tone={overdue ? 'clay' : undefined} tip={overdue ? `${overdue} late` : `${due.length} to do`} />
        <SideLink icon={<PlayCircle size={16} />} label="Videos" to="/learn/videos" active={scope === 'videos'} tip="Watch with checkpoints" />
        <SideLink icon={<CircleHelp size={16} />} label="Tests" to="/learn/tests" active={scope === 'tests'} tip="Follow-along tests" />
        <SideHeading>Tools</SideHeading>
        <ToolsNav />
        <SideHeading>Modules</SideHeading>
        {MODULES.map(m => {
          const done = m.chapters.filter(c => c.k < s.current).length
          return <SideLink key={m.n} icon={<BookMarked size={16} />} label={`Module ${m.n}`} to={`/learn/m${m.n}`} active={scope === `m${m.n}`} count={`${done}/8`} tip={m.title} />
        })}
        <SideHeading right={
          <PopMenu label="New collection" width={230} button={b => <Tip text="New collection"><button ref={b.ref} onClick={b.onClick} aria-label="New collection" className="rounded p-0.5 text-quiet hover:bg-soft hover:text-ink"><Plus size={14} /></button></Tip>}>
            {close => (
              <form onSubmit={e => { e.preventDefault(); if (!newName.trim()) return; const id = sv.createCollection(s.id, newName); setNewName(''); close(); nav(`/learn/col-${id}`) }}>
                <div className="pop-title">New collection</div>
                <input autoFocus className="input" placeholder="Name" aria-label="Collection name" value={newName} onChange={e => setNewName(e.target.value)} />
                <div className="mt-2 flex justify-end"><button className="btn-primary !px-3 !py-1 text-xs" type="submit" disabled={!newName.trim()}>Create</button></div>
              </form>
            )}
          </PopMenu>}>Saved</SideHeading>
        <SideLink icon={<BookmarkIcon size={16} />} label="All saved" to="/learn/saved" active={scope === 'saved'} count={marks.length} tip="Lessons, pages, moments, passages" />
        <SideLink icon={<Clock size={16} />} label="Recent" to="/learn/recent" active={scope === 'recent'} tip="Lessons you opened lately" />
        {cols.map(c => <SideLink key={c.id} icon={<Folder size={16} />} label={c.name} to={`/learn/col-${c.id}`} active={colId === c.id} count={c.ids.length} tip="Collection" />)}
        {myFilters.length > 0 && <>
          <SideHeading>Filters</SideHeading>
          {myFilters.map(f => <SideLink key={f.id} icon={<SlidersHorizontal size={16} />} label={f.name} onClick={() => applySaved(f)} tip="Saved filter" actions={<Tip text="Delete"><button className="icon-btn !h-7 !w-7" aria-label={`Delete filter ${f.name}`} onClick={() => sv.deleteFilter(f.id)}><Trash2 size={13} /></button></Tip>} />)}
        </>}
      </div>
      <div className="border-t border-line pt-2">
        <SideLink icon={<Inbox size={16} />} label="Inbox" onClick={() => setModal('inbox')} count={1} tone="ochre" tip="Messages with Gavin" />
        <SideLink icon={<Settings size={16} />} label="Settings" onClick={() => setModal('settings')} tip="Theme and sample students" />
        <SideLink icon={<Info size={16} />} label="About" onClick={() => setModal('about')} tip="About this concept" />
      </div>
    </div>
  )

  /* ---------------- library: lessons ---------------- */
  const chStatus = (kk: number) => ({ completed: 'Done', current: 'Now', held: 'Held', locked: 'Locked' }[chapterState(s, kk)])
  const kinds = (c: Chapter) => c.assignments.filter(a => prog[a.id].status !== 'done').map(a => ({ quiz: 'Test', walkthrough: 'Lab', project: 'Project' }[a.kind]))
  const chSpec: Spec<Chapter> = {
    vals: (c, key) => key === 'status' ? [chStatus(c.k)] : key === 'module' ? [`Module ${c.m}`] : key === 'todo' ? kinds(c) : key === 'saved' ? [sv.lessonSaved(s.id, c.k) ? 'Saved' : 'Not saved'] : [],
    text: c => `${c.m}.${c.c} ${c.title} ${c.objectives.map(o => o.text).join(' ')} ${c.assignments.map(a => a.title).join(' ')}`,
  }
  const chFacets = [
    { key: 'status', label: 'Status', order: ['Now', 'Done', 'Held', 'Locked'] },
    ...(isMod ? [] : [{ key: 'module', label: 'Module' }]),
    { key: 'todo', label: 'To do', order: ['Test', 'Lab', 'Project'] },
    { key: 'saved', label: 'Saved', order: ['Saved', 'Not saved'] },
  ]
  const ChRow = ({ kk, pg = 'cover', tip }: { kk: number; pg?: string; tip?: string }) => {
    const c = chapterOf(kk); const st = chapterState(s, kk)
    const doneN = c.assignments.filter(a => prog[a.id].status === 'done').length
    const isSaved = !!sv.lessonSaved(s.id, kk)
    const pill = st === 'completed' ? <span className="pill-done">Done</span> : st === 'current' ? <span className="pill-now">Now</span> : st === 'held' ? <span className="pill-held">Held</span> : <span className="pill-locked"><Lock size={10} />{fmt(openDate(s, kk))}</span>
    return <Row to={lessonUrl(kk, pg)} active={k === kk} dim={st === 'locked'} tip={tip ?? `${c.m}.${c.c} · ${c.weeks} · ${doneN}/3 done`} lines={1}
      select={sel ? { on: sel.includes(kk), toggle: () => setSel(v => (v ?? []).includes(kk) ? (v ?? []).filter(x => x !== kk) : [...(v ?? []), kk]) } : null}
      lead={<span className={`mono flex h-9 w-11 shrink-0 items-center justify-center rounded-md border text-[12px] ${st === 'current' ? 'border-moss-500 bg-moss-100 text-ink' : st === 'completed' ? 'border-moss-200 bg-moss-50 text-moss-800' : 'border-line bg-paper text-quiet'}`}>{c.m}.{c.c}</span>}
      title={c.title} right={<>{isSaved && <Star size={13} className="text-ochre-600" fill="currentColor" />}{pill}</>}
      actions={sel ? undefined : <Tip text={isSaved ? 'Unsave' : 'Save'}><button className="icon-btn !h-8 !w-8" aria-label={isSaved ? 'Unsave lesson' : 'Save lesson'} aria-pressed={isSaved} onClick={() => { const on = sv.toggleLesson(s.id, kk); say(on ? 'Saved.' : 'Removed.') }}><Star size={15} className={isSaved ? 'text-ochre-600' : ''} fill={isSaved ? 'currentColor' : 'none'} /></button></Tip>} />
  }
  const sortChapters = (cs: Chapter[]) => {
    const rec = new Map(recent.map((r, i) => [r.k, i]))
    const sc = [...cs]
    if (F.sort === 'title') sc.sort((a, b) => a.title.localeCompare(b.title))
    else if (F.sort === 'recent') sc.sort((a, b) => (rec.get(a.k) ?? 99) - (rec.get(b.k) ?? 99) || a.k - b.k)
    else if (F.sort === 'saved') sc.sort((a, b) => Number(!!sv.lessonSaved(s.id, b.k)) - Number(!!sv.lessonSaved(s.id, a.k)) || a.k - b.k)
    return sc
  }

  /* ---------------- library: bookmarks ---------------- */
  const bmTitle = (b: Bookmark) => { const c = chapterOf(b.k); return `${c.m}.${c.c} ${c.title}` }
  const bmSpec: Spec<Bookmark> = {
    vals: (b, key) => key === 'kind' ? [KIND_LABEL[b.kind]] : key === 'module' ? [`Module ${chapterOf(b.k).m}`] : key === 'collection' ? cols.filter(c => c.ids.includes(b.id)).map(c => c.name) : [],
    text: b => `${bmTitle(b)} ${b.hl?.text ?? ''} ${b.page ?? ''}`,
  }
  const BmRow = ({ b, ci }: { b: Bookmark; ci?: number }) => {
    const Icon = KIND_ICON[b.kind]
    const detail = b.kind === 'lesson' ? 'Lesson' : b.kind === 'page' ? PAGE_LABEL[b.page ?? 'cover'] : b.kind === 'moment' ? `Video ${fmtClock(b.t ?? 0)}` : `“${b.hl?.text}”`
    const ids = col?.ids ?? []
    const i = ids.indexOf(b.id)
    return <Row to={bmUrl(b)} active={k === b.k && ((b.kind === 'lesson' && page === 'cover') || b.page === page)} lines={2} always
      tip={bmTitle(b)} lead={<span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-ochre-50 text-ochre-700"><Icon size={16} /></span>}
      title={<><span className="block">{b.kind === 'passage' ? <span className="font-serif font-normal italic">{detail}</span> : detail}</span><span className="block truncate text-[11.5px] font-medium text-quiet">{bmTitle(b)}</span></>}
      actions={<>
        {col && <><Tip text="Move up"><button className="icon-btn !h-7 !w-7" disabled={i <= 0} aria-label="Move up" onClick={() => sv.moveInCollection(col.id, b.id, -1)}><ChevronUp size={14} /></button></Tip>
          <Tip text="Move down"><button className="icon-btn !h-7 !w-7" disabled={i < 0 || i >= ids.length - 1} aria-label="Move down" onClick={() => sv.moveInCollection(col.id, b.id, 1)}><ChevronDown size={14} /></button></Tip>
          <Tip text="Take out"><button className="icon-btn !h-7 !w-7" aria-label="Remove from collection" onClick={() => sv.setInCollection(col.id, b.id, false)}><FolderMinus size={14} /></button></Tip></>}
        <PopMenu label="Collections" width={240} align="right" button={bt => <Tip text="Collections"><button ref={bt.ref} onClick={bt.onClick} aria-label="Collections" className="icon-btn !h-7 !w-7"><Folder size={14} /></button></Tip>}>{() => <CollectionPicker sid={s.id} bid={b.id} />}</PopMenu>
        <Tip text="Delete"><button className="icon-btn !h-7 !w-7" aria-label="Delete bookmark" onClick={() => sv.removeMark(b.id)}><Trash2 size={14} /></button></Tip>
      </>} />
  }

  let list: ReactNode
  let header: { title: string; tip: ReactNode; actions?: ReactNode; placeholder?: string } = { title: TITLES[scope] ?? 'Lessons', tip: `${s.first} · ${chapterOf(s.current).m}.${chapterOf(s.current).c} · ${attendancePct(s)}% attendance` }
  const [q, setQ] = useState('')
  const FF: FState = { ...F, q }
  const match = (text: string) => !q || norm(text).includes(norm(q))
  const chMatchQ = (c: Chapter) => match(chSpec.text(c))
  let bar: ReactNode = null

  if (scope === 'due') {
    const items = due.filter(d => match(d.a.title))
    list = <><ListCount>{items.length}</ListCount>{items.map(d => {
      const c = chapterOf(d.a.k)
      return <Row key={d.a.id} to={lessonUrl(d.a.k, PAGE_FOR[d.a.kind])} active={k === d.a.k && page === PAGE_FOR[d.a.kind]} lines={1}
        tip={`${c.m}.${c.c} ${c.title} · ${d.eff === 'returned' ? 'Revise by' : 'Due'} ${fmt(d.due)} · ${rel(d.due)}`}
        lead={<span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-moss-50 text-moss-700">{d.a.kind === 'quiz' ? <CircleHelp size={16} /> : d.a.kind === 'walkthrough' ? <FlaskConical size={16} /> : <Upload size={16} />}</span>}
        title={d.a.title} right={d.eff === 'overdue' ? <span className="pill-held">Late</span> : d.eff === 'returned' ? <span className="pill-revise">Revise</span> : <span className="mono text-xs text-quiet">{fmt(d.due)}</span>} />
    })}</>
  } else if (scope === 'videos') {
    const cs = CHAPTERS.filter(chMatchQ)
    list = <><ListCount tip="Placeholder videos">{cs.length}</ListCount>{cs.map(c => { const m = mediaFor(c); return <ChRow key={c.k} kk={c.k} pg="watch" tip={`${fmtT(m.length)} · ${m.segments.length} parts · ${m.questions.length} checkpoints`} /> })}</>
  } else if (scope === 'tests') {
    const cs = CHAPTERS.filter(c => match(c.assignments[0].title + ' ' + c.title))
    list = <><ListCount>{cs.length}</ListCount>{cs.map(c => { const b = bestScore(prog[c.assignments[0].id]); return <Row key={c.k} to={lessonUrl(c.k, 'test')} active={k === c.k && page === 'test'} dim={chapterState(s, c.k) === 'locked'} lines={1} tip={c.title}
      lead={<span className="mono flex h-9 w-11 shrink-0 items-center justify-center rounded-md border border-line bg-paper text-[12px] text-muted">{c.m}.{c.c}</span>} title={c.assignments[0].title} right={b !== undefined ? <span className="mono text-sm font-semibold text-moss-700">{b}%</span> : undefined} /> })}</>
  } else if (scope === 'saved' || col) {
    const base = marks.filter(b => !col || col.ids.includes(b.id))
    const all = bmSpec
    let rows = filterRows(base, FF, all)
    rows = [...rows]
    if (F.sort === 'new') rows.sort((a, b) => b.at - a.at)
    else if (F.sort === 'old') rows.sort((a, b) => a.at - b.at)
    else if (F.sort === 'lesson') rows.sort((a, b) => a.k - b.k || a.at - b.at)
    else if (col) rows.sort((a, b) => col.ids.indexOf(a.id) - col.ids.indexOf(b.id))
    if (col) header = {
      title: col.name, tip: `Collection · ${col.ids.length} saved`,
      actions: <PopMenu label="Collection" width={230} align="right" button={bt => <Tip text="Rename or delete"><button ref={bt.ref} onClick={bt.onClick} aria-label="Collection options" className="icon-btn"><Pencil size={15} /></button></Tip>}>{close => (
        <form onSubmit={e => { e.preventDefault(); const f = new FormData(e.currentTarget).get('n') as string; sv.renameCollection(col.id, f); close() }}>
          <div className="pop-title">Rename</div>
          <input name="n" autoFocus className="input" defaultValue={col.name} aria-label="Collection name" />
          <div className="mt-2 flex justify-between"><button type="button" className="btn-ghost !px-3 !py-1 text-xs text-clay-700" onClick={() => { sv.deleteCollection(col.id); close(); nav('/learn/saved') }}><Trash2 size={13} />Delete</button><button className="btn-primary !px-3 !py-1 text-xs" type="submit">Save</button></div>
        </form>)}</PopMenu>,
    }
    else header = { title: 'Saved', tip: 'Everything you bookmarked: lessons, pages, video moments and highlighted passages. Stored on this device.' }
    bar = <FilterBar facets={[{ key: 'kind', label: 'Type', order: ['Lesson', 'Page', 'Moment', 'Passage'] }, { key: 'module', label: 'Module' }, ...(col ? [] : [{ key: 'collection', label: 'Collection' }])]} st={F} setSt={setF}
      counts={key => facetCounts(base, FF, all, key)} sorts={col ? [{ id: 'manual', label: 'My order' }, ...SAVED_SORTS] : SAVED_SORTS} shown={rows.length} />
    list = <>
      {scope === 'saved' && cols.length > 0 && <div className="flex flex-wrap gap-1.5 border-b border-line/70 px-4 py-2.5">{cols.map(c => <button key={c.id} className="chip" onClick={() => nav(`/learn/col-${c.id}`)}><Folder size={12} />{c.name}<span className="mono text-quiet">{c.ids.length}</span></button>)}</div>}
      {rows.map(b => <BmRow key={b.id} b={b} />)}
      {!rows.length && <EmptyArt match={hasActive(FF)}>{hasActive(FF) ? 'No match' : 'Nothing saved yet'}</EmptyArt>}
    </>
  } else {
    const baseAll = scope === 'recent' ? recent.map(r => chapterOf(r.k)) : isMod ? MODULES[Number(scope[1]) - 1].chapters : CHAPTERS
    if (isMod) header = { title: `Module ${scope[1]}`, tip: MODULES[Number(scope[1]) - 1].title }
    else if (scope === 'recent') header = { title: 'Recent', tip: 'Lessons you opened lately' }
    else header = { title: 'Lessons', tip: `${s.first} · ${chapterOf(s.current).m}.${chapterOf(s.current).c} · ${attendancePct(s)}% attendance` }
    const cs = sortChapters(filterRows(baseAll, FF, chSpec))
    const grouped = scope === 'all' && F.sort === 'order'
    const groups = grouped ? MODULES.map(m => ({ m, cs: cs.filter(c => c.m === m.n) })).filter(g => g.cs.length) : [{ m: undefined, cs }]
    if (scope !== 'recent') bar = <FilterBar facets={chFacets} st={F} setSt={setF} counts={key => facetCounts(baseAll, FF, chSpec, key)} sorts={SORTS} shown={cs.length}
      select={!!sel} setSelect={on => setSel(on ? [] : null)}
      onSave={name => { sv.saveFilter(s.id, name, scope, F); say('Filter saved.') }}
      extra={myFilters.length > 0 ? <PopMenu label="Saved filters" width={240} align="right" button={bt => <Tip text="Saved filters"><button ref={bt.ref} onClick={bt.onClick} aria-label="Saved filters" className="icon-btn !h-8 !w-8 !rounded-full"><SlidersHorizontal size={14} /></button></Tip>}>{close => (
        <div><div className="pop-title">Saved filters</div>{myFilters.map(f => <button key={f.id} className="pop-item" onClick={() => { applySaved(f); close() }}><SlidersHorizontal size={14} className="text-muted" /><span className="flex-1 truncate">{f.name}</span></button>)}</div>)}</PopMenu> : undefined} />
    list = <>{groups.map((g, i) => <div key={i}>{g.m && <ListCount tip={g.m.title}>Module {g.m.n}</ListCount>}{g.cs.map(c => <ChRow key={c.k} kk={c.k} />)}</div>)}{!cs.length && <EmptyArt match={hasActive(FF)}>{hasActive(FF) ? 'No match' : 'Nothing here'}</EmptyArt>}</>
  }
  const selBar = sel && (
    <div className="flex items-center gap-2 border-t border-line bg-paper px-3 py-2">
      <span className="mono mr-auto text-sm text-muted">{sel.length}</span>
      <Tip text="Save lessons"><button className="icon-btn" aria-label="Save selected" disabled={!sel.length} onClick={() => { sel.forEach(kk => { if (!sv.lessonSaved(s.id, kk)) sv.toggleLesson(s.id, kk) }); say(`${sel.length} saved.`) }}><Star size={16} /></button></Tip>
      <PopMenu label="Add to collection" width={240} align="right" button={b => <Tip text="Add to collection"><button ref={b.ref} onClick={b.onClick} aria-label="Add to collection" className="icon-btn" disabled={!sel.length}><FolderPlus size={16} /></button></Tip>}>
        {close => <CollectionPicker sid={s.id} bulk={cid => { sv.collectLessons(s.id, sel, cid); say(`${sel.length} added.`); setSel(null); close() }} />}
      </PopMenu>
      <button className="btn-ghost !px-3 !py-1 text-xs" onClick={() => setSel(null)}>Done</button>
    </div>
  )
  const library = (
    <div className="flex h-full min-h-0 flex-col">
      <LibraryHeader title={header.title} tip={header.tip} query={q} setQuery={setQ} placeholder="Search" actions={header.actions}>{bar}</LibraryHeader>
      <div className="min-h-0 flex-1 overflow-y-auto">{list}</div>
      {selBar}
    </div>
  )

  /* ---------------- reader ---------------- */
  let reader: ReactNode
  if (toolView) {
    reader = <ToolFrame tool={toolView} backTo="/learn/all" />
  } else if (!ch && /^m[123]$/.test(scope)) {
    const mod = MODULES[Number(scope.slice(1)) - 1]
    reader = (
      <EmptyReader>
        <ArtPlate src={moduleArt(mod.n)} h={170} wide className="h-[214px] w-full max-sm:h-[168px]" />
        <div className="mt-5 flex items-center gap-2"><span className="label">Module {mod.n}</span><InfoDot text={mod.title} /></div>
        <h1 className="font-serif text-[30px] font-bold leading-tight">{mod.short}</h1>
        <ul className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">{mod.chapters.map(c => { const st = chapterState(s, c.k); return (
          <li key={c.k}><Tip block text={c.title}><button onClick={() => nav(lessonUrl(c.k, 'cover', scope))} className="card flex w-full flex-col gap-2 p-2 text-left transition hover:border-moss-400" aria-label={`${c.m}.${c.c} ${c.title}`}>
            <ArtPlate src={chapterArt(c.k)} h={52} wide className="is-mini h-[76px] w-full" />
            <div className="flex items-center justify-between px-1 pb-0.5"><span className="mono text-sm font-semibold">{c.m}.{c.c}</span><span className="text-xs text-muted">{st === 'locked' || st === 'held' ? <Lock size={13} /> : st === 'completed' ? <Star size={13} /> : null}</span></div>
          </button></Tip></li>) })}</ul>
      </EmptyReader>
    )
  } else if (!ch) {
    const latest = [...marks].sort((a, b) => b.at - a.at).slice(0, 4)
    reader = (
      <EmptyReader>
        <div className="flex items-center justify-between gap-4"><h1 className="font-serif text-[32px] font-bold">Hi {s.first}</h1><ArtInk src={ART.headphonesInk} h={72} className="max-sm:!h-14 max-sm:!w-[67px]" /></div>
        <button onClick={() => nav(lessonUrl(cur.k, 'cover', 'all'))} className="sheet mt-5 block w-full text-left transition hover:border-moss-400" aria-label={`Continue ${cur.title}`}>
          <ArtPlate src={chapterArt(cur.k)} h={84} wide className="mb-4 h-[118px] w-full" />
          <div className="flex items-center gap-2"><PlayCircle size={16} className="text-moss-700" /><span className="label">Continue</span><InfoDot text={`Week ${Math.min(48, (s.current - 1) * 2 + 1)} of 48 · ${cur.weeks}`} /></div>
          <div className="mt-1 font-serif text-[24px] font-bold leading-tight">{cur.m}.{cur.c} {cur.title}</div>
          <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold text-muted">{[[PlayCircle, 'Watch'], [BookOpen, 'Read'], [CircleHelp, 'Test'], [FlaskConical, 'Lab'], [Upload, 'Project']].map(([I, x]) => { const Ic = I as typeof Star; return <span key={x as string} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas px-3 py-1"><Ic size={13} />{x as string}</span> })}</div>
        </button>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="card p-4"><div className="flex items-center gap-2 label"><CalendarClock size={14} />Due</div>
            <ul className="mt-2 space-y-1">{due.slice(0, 4).map(d => <li key={d.a.id}><Tip block text={chapterOf(d.a.k).title}><button onClick={() => nav(lessonUrl(d.a.k, PAGE_FOR[d.a.kind], 'due'))} className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-moss-50"><span className="min-w-0 flex-1 truncate">{d.a.title}</span><span className={`text-xs ${d.eff === 'overdue' ? 'text-clay-600' : 'text-muted'}`}>{fmt(d.due)}</span></button></Tip></li>)}</ul>
          </div>
          <div className="card p-4"><div className="flex items-center gap-2 label"><BookMarked size={14} />Progress<InfoDot text={`${attendancePct(s)}% attendance · min 90%`} /></div>
            {MODULES.map(m => { const done = m.chapters.filter(c => c.k < s.current).length; return <Tip key={m.n} block text={m.title}><div className="mt-2"><div className="flex justify-between text-xs"><span>Module {m.n}</span><span className="text-muted">{done}/8</span></div><ProgressBar value={(done / 8) * 100} className="mt-1" /></div></Tip> })}
          </div>
          <div className="card p-4 md:col-span-2"><div className="flex items-center gap-2 label"><BookmarkIcon size={14} />Saved</div>
            {latest.length ? <ul className="mt-2 grid gap-1 md:grid-cols-2">{latest.map(b => { const I = KIND_ICON[b.kind]; return <li key={b.id}><Tip block text={bmTitle(b)}><button onClick={() => nav(bmUrl(b).replace(`/learn/${scope}/`, '/learn/saved/'))} className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-moss-50"><I size={14} className="shrink-0 text-ochre-700" /><span className="min-w-0 flex-1 truncate">{b.kind === 'passage' ? `“${b.hl?.text}”` : b.kind === 'moment' ? `${chapterOf(b.k).m}.${chapterOf(b.k).c} · ${fmtClock(b.t ?? 0)}` : `${chapterOf(b.k).m}.${chapterOf(b.k).c} ${b.kind === 'page' ? PAGE_LABEL[b.page ?? 'cover'] : chapterOf(b.k).title}`}</span></button></Tip></li> })}</ul> : <p className="mt-2 text-sm text-quiet">Nothing yet</p>}
          </div>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">{TOOLS.map(t => <ToolCard key={t.id} tool={t} big />)}</div>
      </EmptyReader>
    )
  } else {
    const st = chapterState(s, ch.k)
    const closed = st === 'locked' || st === 'held'
    const [qz, w, p] = ch.assignments
    const pages: PageDef[] = [
      { id: 'cover', label: 'Cover', icon: <BookMarked size={18} /> },
      { id: 'watch', label: 'Watch', icon: <PlayCircle size={18} />, disabled: closed },
      { id: 'read', label: 'Read', icon: <BookOpen size={18} />, disabled: closed },
      { id: 'test', label: 'Test', icon: <CircleHelp size={18} />, disabled: closed, done: !!prog[qz.id].attempts?.length },
      { id: 'lab', label: 'Lab', icon: <FlaskConical size={18} />, disabled: closed, done: prog[w.id].status === 'done' },
      { id: 'project', label: 'Project', icon: <Upload size={18} />, disabled: closed, done: prog[p.id].status === 'done' },
    ]
    const pg = pages.find(x => x.id === page && !x.disabled)?.id ?? 'cover'
    const go = (id: string, qs?: string) => nav(lessonUrl(ch.k, id) + (qs ? `?${qs}` : ''))
    const a = answers[ch.k] ?? {}
    const props: PageProps = { ch, s, prog, go, answers: a, answer: (qid, i) => setAnswers(x => ({ ...x, [ch.k]: { ...(x[ch.k] ?? {}), [qid]: i } })), resetAnswers: () => setAnswers(x => ({ ...x, [ch.k]: {} })), t0: t0 ? Number(t0) : undefined, hl: hl ?? undefined, closed, playhead }
    const lbl = (c: Chapter) => `${c.m}.${c.c}`
    reader = (
      <Reader tabs={tabs.student ?? []} activeTab={`ch-${ch.k}`}
        onCloseTab={key => { const left = closeTab('student', key); if (key === `ch-${ch.k}`) nav(left.length ? left[left.length - 1].to : `/learn/${scope}`) }}
        onKeepTab={key => keepTab('student', key)} onCloseOthers={() => { closeOthers('student', `ch-${ch.k}`) }} onCloseAll={() => { closeAll('student'); nav(`/learn/${scope}`) }}
        title={ch.title} tip={`Module ${ch.m} · Chapter ${ch.c} · ${ch.weeks}`} backTo={`/learn/${scope}`}
        actions={({ page: cp }) => <BookmarkMenu sid={s.id} k={ch.k} page={cp} playhead={playhead} />}
        banner={st === 'locked' ? <LockedNote text={`Opens ${fmt(openDate(s, ch.k))}`} /> : st === 'held' ? <LockedNote text={`Held until ${lbl(chapterOf(s.current))} is in`} /> : undefined}
        pages={pages} page={pg} onPage={id => go(id)} signal={loc.search}
        prev={ch.k > 1 ? { label: lbl(chapterOf(ch.k - 1)), tip: chapterOf(ch.k - 1).title, to: lessonUrl(ch.k - 1) } : undefined}
        next={ch.k < 24 ? { label: lbl(chapterOf(ch.k + 1)), tip: chapterOf(ch.k + 1).title, to: lessonUrl(ch.k + 1) } : undefined}
        renderPage={id => id === 'cover' ? <Cover {...props} /> : id === 'watch' ? <Watch {...props} /> : id === 'read' ? <Read {...props} /> : id === 'test' ? <Test {...props} /> : id === 'lab' ? <Lab {...props} /> : <Project {...props} />} />
    )
  }
  return <Shell sidebar={sidebar} library={library} reader={reader} hasOpen={!!ch || !!toolView} />
}
