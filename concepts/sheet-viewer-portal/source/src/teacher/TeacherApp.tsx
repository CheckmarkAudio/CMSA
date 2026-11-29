import { ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { BookMarked, BookOpen, CalendarCheck, CircleAlert, CircleHelp, ClipboardCheck, FlaskConical, Inbox, Info, LayoutList, MessageSquare, NotebookPen, PlayCircle, Settings, Upload, UserRound, Users } from 'lucide-react'
import { ALL_ASSIGNMENTS, Level, MODULES, assignmentById, chapterOf, objectiveById } from '../data/curriculum'
import { Student } from '../data/students'
import { useApp } from '../store'
import { attendancePct, attentionItems, bestScore, chapterState, effStatus, latestRound, modulePreview, missingWork } from '../lib/derive'
import { TODAY, addDays, diffDays, fmt, parse, toIso } from '../lib/dates'
import { AttendanceMeter, ClassGrid, PaceLadder } from '../components/Pace'
import { Avatar, LevelChip, PacingBadge } from '../components/ui'
import AudioPlayer from '../components/AudioPlayer'
import { Brand, EmptyReader, ListCount, LibraryHeader, PageDef, Pill, Placeholder, Reader, RoleSwitch, Row, Sheet, Shell, SideHeading, SideLink, ToolsNav } from '../shell/Shell'
import { InfoDot, Tip } from '../shell/Tip'
import { useUI } from '../shell/ui-state'
import { Cover, Lab, Project, Read, Test, Watch } from '../student/pages'

const SCOPES: Record<string, string> = { attention: 'Needs attention', grade: 'To grade', roster: 'Roster', m1: 'Module 1', m2: 'Module 2', m3: 'Module 3' }

export default function TeacherApp() {
  const loc = useLocation()
  const nav = useNavigate()
  const app = useApp()
  const { db } = app
  const { tabs, openTab, closeTab, keepTab, closeOthers, closeAll, setModal } = useUI()
  const parts = loc.pathname.split('/').filter(Boolean) // teacher, scope, target, page, aid
  const scope = SCOPES[parts[1]] ? parts[1] : 'attention'
  const isLesson = scope.startsWith('m')
  const target = parts[2]
  const page = parts[3]
  const aidParam = parts[4]
  const t0 = new URLSearchParams(loc.search).get('t')
  const [query, setQuery] = useState('')
  const playhead = useRef(0)
  const [kindF, setKindF] = useState<'all' | 'work' | 'pace'>('all')
  const attention = useMemo(() => attentionItems(db), [db])
  const subs = useMemo(() => db.students.flatMap(s => ALL_ASSIGNMENTS.filter(a => db.progress[s.id][a.id].status === 'submitted').map(a => ({ s, a, r: latestRound(db.progress[s.id][a.id])! }))).sort((x, y) => x.r.date.localeCompare(y.r.date)), [db])
  const student = !isLesson ? db.students.find(x => x.id === target) : undefined
  const lessonK = isLesson && target ? Number(target) : undefined

  useEffect(() => {
    if (student) openTab('teacher', { key: `s-${student.id}`, label: student.name, to: loc.pathname })
    if (lessonK) { const c = chapterOf(lessonK); openTab('teacher', { key: `l-${lessonK}`, label: `${c.m}.${c.c} ${c.title}`, to: loc.pathname + loc.search }) }
  }, [loc.pathname, loc.search]) // eslint-disable-line

  const sidebar = (
    <div className="flex h-full flex-col gap-3 p-3">
      <Brand />
      <RoleSwitch />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <SideHeading>Today</SideHeading>
        <SideLink icon={<CircleAlert size={16} />} label="Attention" to="/teacher/attention" active={scope === 'attention'} count={attention.length} tone="clay" tip="Needs attention" />
        <SideLink icon={<ClipboardCheck size={16} />} label="Grade" to="/teacher/grade" active={scope === 'grade'} count={subs.length} tone="ochre" tip="Work waiting to be graded" />
        <SideLink icon={<Users size={16} />} label="Roster" to="/teacher/roster" active={scope === 'roster'} count={db.students.length} tip="Students" />
        <SideHeading>Tools</SideHeading>
        <ToolsNav />
        <SideHeading>Lessons</SideHeading>
        {MODULES.map(m => <SideLink key={m.n} icon={<BookMarked size={16} />} label={`Module ${m.n}`} to={`/teacher/m${m.n}`} active={scope === `m${m.n}`} tip={m.title} />)}
      </div>
      <div className="border-t border-line pt-2">
        <SideLink icon={<Inbox size={16} />} label="Inbox" onClick={() => setModal('inbox')} count={2} tone="ochre" tip="Messages" />
        <SideLink icon={<Settings size={16} />} label="Settings" onClick={() => setModal('settings')} tip="Theme and sample students" />
        <SideLink icon={<Info size={16} />} label="About" onClick={() => setModal('about')} tip="About this concept" />
      </div>
    </div>
  )

  /* ---------------- library ---------------- */
  const match = (t: string) => !query || t.toLowerCase().includes(query.toLowerCase())
  const sUrl = (sid: string, pg = 'overview', aid?: string) => `/teacher/${isLesson ? 'roster' : scope}/${sid}/${pg}${aid ? '/' + aid : ''}`
  let list: ReactNode
  if (scope === 'attention') {
    const items = attention.filter(i => match(i.student.name + i.title + i.detail) && (kindF === 'all' || (kindF === 'work' ? ['submission', 'retakes'].includes(i.kind) : ['held', 'missed', 'behind'].includes(i.kind))))
    list = <><ListCount>{items.length}</ListCount>{items.map(i => {
      const aid = i.kind === 'submission' ? i.id.split('-').slice(2).join('-') : undefined
      const to = aid ? sUrl(i.student.id, 'grade', aid) : sUrl(i.student.id, i.kind === 'missed' ? 'attendance' : i.kind === 'retakes' ? 'work' : 'overview')
      const tag = { held: ['Held', 'pill-held'], missed: ['Missed', 'pill-held'], behind: ['Behind', 'pill-revise'], retakes: ['Retakes', 'pill-revise'], submission: ['Grade', 'pill-now'] }[i.kind]
      return <Row key={i.id} to={to} active={student?.id === i.student.id && (aid ? aidParam === aid : true)} lead={<Avatar s={i.student} size={34} />} tip={i.detail} lines={1} title={`${i.student.first} · ${i.title}`} right={<span className={tag[1]}>{tag[0]}</span>} />
    })}</>
  } else if (scope === 'grade') {
    const items = subs.filter(x => match(x.s.name + x.a.title))
    list = <><ListCount tip="Oldest first">{items.length}</ListCount>{items.map(x => <Row key={x.s.id + x.a.id} to={sUrl(x.s.id, 'grade', x.a.id)} active={student?.id === x.s.id && aidParam === x.a.id} lead={<Avatar s={x.s} size={34} />} title={x.a.title} lines={1} tip={`${x.s.first} · round ${x.r.round} · ${diffDays(TODAY, parse(x.r.date))}d ago`} right={<span className="pill-now">Grade</span>} />)}</>
  } else if (scope === 'roster') {
    const items = db.students.filter(x => match(x.name))
    list = <><ListCount>{items.length}</ListCount>{items.map(x => { const c = chapterOf(x.current); return <Row key={x.id} to={sUrl(x.id)} active={student?.id === x.id} lead={<Avatar s={x} size={34} />} title={x.name} lines={1} tip={`${c.m}.${c.c} · ${attendancePct(x)}% attendance`} right={<PacingBadge s={x} />} /> })}</>
  } else {
    const m = MODULES[Number(scope[1]) - 1]
    const active = db.students.filter(x => x.status === 'active')
    list = <><ListCount tip={m.title}>Module {m.n}</ListCount>{m.chapters.filter(c => match(c.title)).map(c => {
      const here = active.filter(x => x.current === c.k).length
      const done = active.filter(x => x.current > c.k).length
      return <Row key={c.k} to={`/teacher/${scope}/${c.k}/cover`} active={lessonK === c.k} lead={<span className="mono flex h-9 w-11 shrink-0 items-center justify-center rounded-md border border-line bg-paper text-[12px] text-muted">{c.m}.{c.c}</span>} title={c.title} lines={1} tip={`${done} done · ${here} here now`} />
    })}</>
  }
  const library = (
    <div className="flex h-full min-h-0 flex-col">
      <LibraryHeader title={isLesson ? `Module ${scope[1]}` : ({ attention: 'Attention', grade: 'Grade', roster: 'Roster' } as Record<string, string>)[scope]} tip={isLesson ? MODULES[Number(scope[1]) - 1].title + ' · lesson preview and class progress' : `Gavin Hammond · ${db.students.filter(x => x.status === 'active').length} active`} query={query} setQuery={setQuery} placeholder="Search">
        {scope === 'attention' && (['all', 'work', 'pace'] as const).map(f => <Pill key={f} on={kindF === f} onClick={() => setKindF(f)}>{{ all: 'All', work: 'Work', pace: 'Pace' }[f]}</Pill>)}
      </LibraryHeader>
      <div className="min-h-0 flex-1 overflow-y-auto">{list}</div>
    </div>
  )

  /* ---------------- reader ---------------- */
  const myTabs = tabs.teacher ?? []
  const onClose = (active: string) => (key: string) => { const left = closeTab('teacher', key); if (key === active) nav(left.length ? left[left.length - 1].to : `/teacher/${scope}`) }
  let reader: ReactNode
  if (student) {
    const s = student
    const firstSub = subs.find(x => x.s.id === s.id)?.a.id
    const aid = aidParam ?? firstSub
    const pages: PageDef[] = [
      { id: 'overview', label: 'Overview', icon: <UserRound size={18} /> },
      { id: 'work', label: 'Work', icon: <LayoutList size={18} /> },
      { id: 'grade', label: 'Grade', icon: <ClipboardCheck size={18} />, disabled: !aid },
      { id: 'attendance', label: 'Classes', icon: <CalendarCheck size={18} /> },
      { id: 'notes', label: 'Notes', icon: <NotebookPen size={18} /> },
    ]
    const pg = pages.find(x => x.id === page && !x.disabled)?.id ?? 'overview'
    const idx = db.students.findIndex(x => x.id === s.id)
    const prevS = db.students[idx - 1], nextS = db.students[idx + 1]
    reader = (
      <Reader tabs={myTabs} activeTab={`s-${s.id}`} onCloseTab={onClose(`s-${s.id}`)} onKeepTab={key => keepTab('teacher', key)} onCloseOthers={() => { closeOthers('teacher', `s-${s.id}`) }} onCloseAll={() => { closeAll('teacher'); nav(`/teacher/${scope}`) }} tip={`Student · Chapter ${chapterOf(s.current).m}.${chapterOf(s.current).c}`} title={s.name} backTo={`/teacher/${scope}`}
        actions={<><PacingBadge s={s} /><Tip text="Message"><button className="icon-btn" aria-label="Message" onClick={() => setModal('inbox')}><MessageSquare size={16} /></button></Tip></>}
        pages={pages} page={pg} onPage={id => nav(sUrl(s.id, id, id === 'grade' ? aid : undefined))}
        prev={prevS ? { label: prevS.name, to: sUrl(prevS.id, pg === 'grade' ? 'overview' : pg) } : undefined} next={nextS ? { label: nextS.name, to: sUrl(nextS.id, pg === 'grade' ? 'overview' : pg) } : undefined}
        renderPage={id => <>
          {id === 'overview' && <Overview s={s} />}
          {id === 'work' && <Work s={s} open={(a: string) => nav(sUrl(s.id, 'grade', a))} />}
          {id === 'grade' && aid && <Grade key={s.id + aid + (latestRound(db.progress[s.id][aid])?.round ?? 0)} s={s} aid={aid} />}
          {id === 'attendance' && <Sheet><div className="label">Classes</div><div className="mt-3 max-w-xs"><AttendanceMeter s={s} /></div><div className="mt-5"><ClassGrid s={s} /></div><button className="btn-ghost mt-5" onClick={() => app.say('Placeholder in this concept.')}><CalendarCheck size={15} />Take attendance</button></Sheet>}
          {id === 'notes' && <Notes s={s} />}
        </>} />
    )
  } else if (lessonK) {
    const ch = chapterOf(lessonK)
    const sample = db.students[0]
    const prog = db.progress[sample.id]
    const pages: PageDef[] = [
      { id: 'cover', label: 'Cover', icon: <BookMarked size={18} /> }, { id: 'watch', label: 'Watch', icon: <PlayCircle size={18} /> },
      { id: 'read', label: 'Read', icon: <BookOpen size={18} /> }, { id: 'test', label: 'Test', icon: <CircleHelp size={18} /> },
      { id: 'lab', label: 'Lab', icon: <FlaskConical size={18} /> }, { id: 'project', label: 'Project', icon: <Upload size={18} /> },
      { id: 'class', label: 'Class', icon: <Users size={18} /> },
    ]
    const pg = pages.find(x => x.id === page)?.id ?? 'cover'
    const go = (id: string, qs?: string) => nav(`/teacher/${scope}/${ch.k}/${id}${qs ? '?' + qs : ''}`)
    const props = { ch, s: sample, prog, go, answers: {}, answer: () => app.say('Preview only.'), resetAnswers: () => {}, t0: t0 ? Number(t0) : undefined, playhead }
    reader = (
      <Reader tabs={myTabs} activeTab={`l-${ch.k}`} onCloseTab={onClose(`l-${ch.k}`)} onKeepTab={key => keepTab('teacher', key)} onCloseOthers={() => { closeOthers('teacher', `l-${ch.k}`) }} onCloseAll={() => { closeAll('teacher'); nav(`/teacher/${scope}`) }} tip={`Preview as a student sees it (sample: ${sample.first}). Module ${ch.m} · Chapter ${ch.c}`} title={ch.title} backTo={`/teacher/${scope}`}
        banner={<div className="flex items-center gap-1.5 border-b border-moss-200 bg-moss-50 px-5 py-1.5 text-xs text-moss-800">Preview<InfoDot text={`As a student sees it (sample: ${sample.first}). The Class page is teacher only.`} /></div>}
        pages={pages} page={pg} onPage={id => go(id)}
        prev={ch.k > 1 ? { label: `${chapterOf(ch.k - 1).m}.${chapterOf(ch.k - 1).c}`, tip: chapterOf(ch.k - 1).title, to: `/teacher/m${chapterOf(ch.k - 1).m}/${ch.k - 1}/cover` } : undefined}
        next={ch.k < 24 ? { label: `${chapterOf(ch.k + 1).m}.${chapterOf(ch.k + 1).c}`, tip: chapterOf(ch.k + 1).title, to: `/teacher/m${chapterOf(ch.k + 1).m}/${ch.k + 1}/cover` } : undefined}
        renderPage={id => id === 'cover' ? <Cover {...props} /> : id === 'watch' ? <Watch {...props} /> : id === 'read' ? <Read {...props} /> : id === 'test' ? <Test {...props} /> : id === 'lab' ? <Lab {...props} /> : id === 'project' ? <Project {...props} /> : <ClassProgress k={ch.k} open={sid => nav(sUrl(sid, 'work'))} />} />
    )
  } else {
    reader = (
      <EmptyReader>
        <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ochre-700">{fmt(TODAY)}</div>
        <h1 className="mt-1 font-serif text-[32px] font-bold">Hi Gavin</h1>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {[{ n: attention.length, l: 'Attention', to: '/teacher/attention' }, { n: subs.length, l: 'Grade', to: '/teacher/grade' }, { n: db.students.filter(x => x.status === 'active').length, l: 'Students', to: '/teacher/roster' }].map(c => (
            <button key={c.l} onClick={() => nav(c.to)} className="sheet text-left transition hover:border-moss-400"><div className="mono text-3xl font-semibold text-moss-700">{c.n}</div><div className="text-sm font-semibold text-muted">{c.l}</div></button>
          ))}
        </div>
        <div className="card mt-5 p-4"><div className="label">Next up</div>
          <ul className="mt-2">{attention.slice(0, 4).map(i => <li key={i.id}><button onClick={() => nav(i.kind === 'submission' ? sUrl(i.student.id, 'grade', i.id.split('-').slice(2).join('-')) : sUrl(i.student.id))} className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-left text-sm hover:bg-moss-50"><Avatar s={i.student} size={28} /><span className="min-w-0 flex-1 truncate"><b>{i.student.first}</b> · {i.title}</span><span className="text-xs text-muted">{i.linkLabel}</span></button></li>)}</ul>
        </div>
      </EmptyReader>
    )
  }
  return <Shell sidebar={sidebar} library={library} reader={reader} hasOpen={!!student || !!lessonK} />
}

/* ---------------- teacher pages ---------------- */
function Overview({ s }: { s: Student }) {
  const { db, decideHeld, say } = useApp()
  const [date, setDate] = useState(toIso(addDays(TODAY, 7)))
  const prog = db.progress[s.id]
  const mod = chapterOf(s.current).m
  const prev = modulePreview(prog, mod)
  const c = chapterOf(s.current)
  return (
    <div className="space-y-4">
      <Sheet>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div><div className="label flex items-center gap-1.5">Now<InfoDot text={s.about} /></div><div className="mt-1 font-serif text-[22px] font-bold">{c.m}.{c.c} {c.title}</div></div>
          <div className="w-56"><AttendanceMeter s={s} /></div>
        </div>
        {s.held && !s.heldDecision && (
          <div className="mt-4 rounded-xl border border-clay-200 bg-clay-50 p-4">
            <div className="flex items-center gap-1.5 font-semibold text-clay-700">{chapterOf(s.held).m}.{chapterOf(s.held).c} held<InfoDot text={`Waiting on: ${missingWork(s, db).map(a => a.title).join(', ')}`} /></div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button className="btn-primary" onClick={() => { decideHeld(s.id, 'open'); say('Chapter opened (sample).') }}>Open</button>
              <button className="btn-ghost" onClick={() => { decideHeld(s.id, 'hold'); say('Kept held (sample).') }}>Hold</button>
              <span className="flex items-center gap-1.5"><input type="date" className="input w-auto py-1.5" value={date} onChange={e => setDate(e.target.value)} aria-label="Catch-up due" /><button className="btn-caramel" onClick={() => { decideHeld(s.id, 'catchup', date); say('Catch-up set (sample).') }}>Catch-up</button></span>
            </div>
          </div>
        )}
        {s.plan && <p className="mt-4 rounded-lg border border-ochre-200 bg-ochre-50 p-3 text-sm">{s.plan}</p>}
        <div className="mt-5 label">Pace</div>
        <div className="mt-2"><PaceLadder s={s} /></div>
      </Sheet>
      <div className="card p-4">
        <div className="flex items-center justify-between"><div className="label flex items-center gap-1.5">Module {mod} grade<InfoDot text="Preview. Weighting is still open." /></div><Placeholder>Preview</Placeholder></div>
        <div className="mt-1 text-sm">{prev ? <><b className="mono text-lg">{prev.pct}% · {prev.letter}</b> <Tip text={`From ${prev.n} assessed objectives`}><span className="text-muted">· {prev.n}</span></Tip></> : <span className="text-muted">—</span>}</div>
      </div>
    </div>
  )
}

function Work({ s, open }: { s: Student; open: (aid: string) => void }) {
  const { db } = useApp()
  const prog = db.progress[s.id]
  const ks = Array.from({ length: s.current }, (_, i) => s.current - i)
  return (
    <div className="space-y-3">
      {ks.map(k => { const c = chapterOf(k); return (
        <div key={k} className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line bg-canvas/60 px-4 py-2"><span className="text-sm font-semibold">{c.m}.{c.c} {c.title}</span><span className="text-xs text-muted">{chapterState(s, k) === 'current' ? 'Now' : 'Done'}</span></div>
          {c.assignments.map(a => {
            const p = prog[a.id]; const eff = effStatus(s, a, p); const b = bestScore(p)
            const word = { done: 'Done', submitted: 'Grade', overdue: 'Late', returned: 'Revise', todo: 'To do' }[eff]
            const cls = { done: 'pill-done', submitted: 'pill-now', overdue: 'pill-held', returned: 'pill-revise', todo: 'pill-locked' }[eff]
            const clickable = a.kind === 'project' && !!p.rounds?.length
            return (
              <button key={a.id} disabled={!clickable} onClick={() => open(a.id)} className={`flex w-full items-center gap-3 border-b border-line/60 px-4 py-2.5 text-left text-sm last:border-0 ${clickable ? 'hover:bg-moss-50' : 'cursor-default'}`}>
                <span className="text-muted">{a.kind === 'quiz' ? <CircleHelp size={15} /> : a.kind === 'walkthrough' ? <FlaskConical size={15} /> : <Upload size={15} />}</span>
                <span className="min-w-0 flex-1 truncate">{a.title}</span>
                {b !== undefined && <span className="mono text-xs text-muted">{b}% · {p.attempts!.length} tries</span>}
                <span className={cls}>{word}</span>
              </button>
            )
          })}
        </div>
      ) })}
    </div>
  )
}

function Grade({ s, aid }: { s: Student; aid: string }) {
  const { db, returnGrade, say } = useApp()
  const a = assignmentById(aid)
  const p = db.progress[s.id][aid]
  const r = latestRound(p)!
  const prevR = p.rounds && p.rounds.length > 1 ? p.rounds[p.rounds.length - 2] : undefined
  const [levels, setLevels] = useState<Record<string, Level>>(() => ({ ...(r.levels ?? prevR?.levels ?? {}) }))
  const [comments, setComments] = useState<Record<string, string>>(() => ({ ...(r.comments ?? {}) }))
  const [feedback, setFeedback] = useState(r.feedback ?? '')
  const [pins, setPins] = useState<string[]>(['0:42 · Kick is louder than the reference here.', '1:58 · Nice transition.'])
  const [pin, setPin] = useState('')
  const objs = a.objectiveIds.map(id => objectiveById(id)!).filter(Boolean)
  const done = !!r.returnedOn
  const all = objs.every(o => levels[o.id])
  return (
    <div className="space-y-4">
      <Sheet>
        <div className="label-caramel">Round {r.round}</div>
        <h1 className="mt-1 font-serif text-[24px] font-bold leading-tight">{a.title}</h1>
        <div className="mono mt-1 text-xs text-muted">{s.first} · {fmt(parse(r.date))} · {r.file}</div>
        {r.reflection && <p className="mt-3 rounded-lg border border-line bg-canvas/60 p-3 text-sm"><span className="label">Reflection</span><br />{r.reflection}</p>}
        <div className="mt-4"><AudioPlayer name={r.file} seed={a.k + 7} /></div>
        <div className="mt-3"><div className="flex items-center justify-between"><div className="label">Pins</div><Placeholder>Placeholder</Placeholder></div>
          <ul className="mt-1 space-y-1 text-sm">{pins.map(x => <li key={x} className="rounded-md bg-ochre-50 px-2 py-1">{x}</li>)}</ul>
          <div className="mt-2 flex gap-2"><input className="input" placeholder="1:23 · comment" value={pin} onChange={e => setPin(e.target.value)} /><button className="btn-ghost" onClick={() => { if (pin.trim()) { setPins(v => [...v, pin.trim()]); setPin('') } }}>Pin</button></div>
        </div>
      </Sheet>
      <Sheet>
        <div className="label">Objectives</div>
        <ul className="mt-2 space-y-3">
          {objs.map(o => (
            <li key={o.id} className="rounded-xl border border-line bg-paper p-3">
              <div className="flex gap-3 text-sm"><span className="mono w-10 shrink-0 text-quiet">{o.care ? 'Care' : o.id}</span><span className="flex-1">{o.text}</span>{prevR?.levels?.[o.id] && <span className="shrink-0 text-[11px] text-muted">last: <LevelChip level={prevR.levels[o.id]} /></span>}</div>
              <div className="mt-2 flex flex-wrap items-center gap-1.5 pl-[52px]">
                {(['Not yet', 'Meets', 'Exceeds'] as Level[]).map(l => <button key={l} disabled={done} onClick={() => setLevels(v => ({ ...v, [o.id]: l }))} aria-pressed={levels[o.id] === l} className={`rounded-full border px-3 py-1 text-xs font-semibold ${levels[o.id] === l ? (l === 'Not yet' ? 'border-clay-300 bg-clay-50 text-clay-700' : l === 'Meets' ? 'border-moss-500 bg-moss-100 text-ink' : 'border-ochre-400 bg-ochre-100 text-ochre-900') : 'border-line bg-paper text-muted hover:text-ink'}`}>{l}</button>)}
                {levels[o.id] === 'Not yet' && !done && <input className="input mt-1 basis-full" placeholder="What to change" value={comments[o.id] ?? ''} onChange={e => setComments(v => ({ ...v, [o.id]: e.target.value }))} />}
              </div>
            </li>
          ))}
        </ul>
        <textarea disabled={done} className="input mt-4 min-h-[80px]" placeholder="Overall feedback" value={feedback} onChange={e => setFeedback(e.target.value)} aria-label="Overall feedback" />
        <div className="mt-3 flex items-center justify-end gap-2">
          {done ? <span className="text-sm text-moss-700">Returned {fmt(parse(r.returnedOn!))}</span> : <button className="btn-primary" disabled={!all} onClick={() => { returnGrade(s.id, aid, levels, comments, feedback); say('Returned to the student (sample).') }}>Return</button>}
        </div>
      </Sheet>
    </div>
  )
}

function Notes({ s }: { s: Student }) {
  const { addNote, say } = useApp()
  const [t, setT] = useState('')
  return (
    <Sheet>
      <div className="label flex items-center gap-1.5">Notes<InfoDot text="Private to teachers." /></div>
      <div className="mt-2 flex gap-2"><input className="input" placeholder="Add a note" value={t} onChange={e => setT(e.target.value)} /><button className="btn-primary" onClick={() => { if (t.trim()) { addNote(s.id, t.trim()); setT(''); say('Note saved (sample).') } }}>Add</button></div>
      <ul className="mt-4 space-y-2">{s.notes.map(n => <li key={n.id} className="rounded-lg border border-line bg-paper p-3 text-sm"><div className="text-xs text-muted">{fmt(parse(n.date))} · {n.author}</div>{n.text}</li>)}</ul>
    </Sheet>
  )
}

function ClassProgress({ k, open }: { k: number; open: (sid: string) => void }) {
  const { db } = useApp()
  const c = chapterOf(k)
  return (
    <Sheet>
      <div className="label">Class · {c.m}.{c.c}</div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="text-left text-xs text-muted"><th className="py-1.5 font-semibold">Student</th>{c.assignments.map(a => <th key={a.id} className="px-2 font-semibold">{a.kind === 'quiz' ? 'Test' : a.kind === 'walkthrough' ? 'Lab' : 'Project'}</th>)}</tr></thead>
          <tbody>{db.students.map(s => (
            <tr key={s.id} className="cursor-pointer border-t border-line/70 hover:bg-moss-50" onClick={() => open(s.id)}>
              <td className="py-2"><span className="flex items-center gap-2"><Avatar s={s} size={24} />{s.name}</span></td>
              {c.assignments.map(a => { const p = db.progress[s.id][a.id]; const eff = effStatus(s, a, p); const b = bestScore(p); if (s.status === 'deferred' && p.status === 'todo') return <td key={a.id} className="px-2"><span className="pill-locked">Paused</span></td>; return <td key={a.id} className="px-2"><span className={{ done: 'pill-done', submitted: 'pill-now', overdue: 'pill-held', returned: 'pill-revise', todo: 'pill-locked' }[eff]}>{b !== undefined ? `${b}%` : { done: 'Done', submitted: 'Grade', overdue: 'Late', returned: 'Revise', todo: k > s.current ? '—' : 'To do' }[eff]}</span></td> })}
            </tr>
          ))}</tbody>
        </table>
      </div>
    </Sheet>
  )
}
