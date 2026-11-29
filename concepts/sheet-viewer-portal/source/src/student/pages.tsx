import { MutableRefObject, ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { BookOpen, Captions, Check, CircleHelp, FileAudio, FlaskConical, Lock, Pause, Play, PlayCircle, Quote, RotateCcw, Trash2, Upload, Bookmark as BookmarkIcon } from 'lucide-react'
import { Chapter, MODULES, objectiveById } from '../data/curriculum'
import { Progress, Student } from '../data/students'
import { bestScore, dueDate, latestRound, objectiveLevel, retakes } from '../lib/derive'
import { fmt } from '../lib/dates'
import { useApp } from '../store'
import { LevelChip, ProgressBar } from '../components/ui'
import AudioPlayer from '../components/AudioPlayer'
import { Placeholder, Sheet, ToolCard } from '../shell/Shell'
import { InfoDot, Tip } from '../shell/Tip'
import { Bookmark, fmtClock, useSaved } from '../lib/saved'
import { TOOLS, toolById } from '../tools'
import { ArtPlate } from '../shell/Art'
import { chapterArt } from '../art'
import { fmtT, mediaFor, short } from './media'

function findLast<T>(a: T[], f: (x: T) => boolean): T | undefined { for (let i = a.length - 1; i >= 0; i--) if (f(a[i])) return a[i] }

export interface PageProps { ch: Chapter; s: Student; prog: Record<string, Progress>; go: (page: string, q?: string) => void; answers: Record<string, number>; answer: (qid: string, i: number) => void; resetAnswers: () => void; t0?: number; hl?: string; closed?: boolean; playhead: MutableRefObject<number> }

/* Patch Lab is an integral learning tool: it sits on every lesson cover and Lab page. */
const toolsFor = (_ch: Chapter) => [toolById('patch-lab')]

const statusWord = (p: Progress) => (p.status === 'done' ? 'Done' : p.status === 'submitted' ? 'Sent' : p.status === 'returned' ? 'Revise' : 'To do')
function StatusPill({ p }: { p: Progress }) {
  const tone = p.status === 'done' ? 'border-moss-300 bg-moss-50 text-moss-800' : p.status === 'returned' ? 'border-ochre-300 bg-ochre-50 text-ochre-800' : p.status === 'submitted' ? 'border-sage-300 bg-sage-50 text-sage-800' : 'border-line bg-paper text-muted'
  return <span className={`shrink-0 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${tone}`}>{statusWord(p)}</span>
}

/* ------------------------------ 1. Cover ------------------------------ */
export function Cover({ ch, s, prog, go, closed }: PageProps) {
  const mod = MODULES[ch.m - 1]
  const m = mediaFor(ch)
  const [q, w, p] = ch.assignments
  const qs = Object.keys(prog).length ? prog[q.id] : undefined
  const cards: { id: string; icon: ReactNode; title: string; tip: string; right: ReactNode }[] = [
    { id: 'watch', icon: <PlayCircle size={20} />, title: 'Watch', tip: `${m.segments.length} parts · ${Math.round(m.length / 60)} min · ${m.questions.length} checkpoints`, right: <Placeholder>Video</Placeholder> },
    { id: 'read', icon: <BookOpen size={20} />, title: 'Read', tip: 'Lesson notes and sheets', right: <Placeholder>Notes</Placeholder> },
    { id: 'test', icon: <CircleHelp size={20} />, title: 'Test', tip: bestScore(qs) !== undefined ? `Best ${bestScore(qs)}% · ${qs!.attempts!.length} tries` : `Due ${fmt(dueDate(s, q))}`, right: qs && <StatusPill p={qs} /> },
    { id: 'lab', icon: <FlaskConical size={20} />, title: 'Lab', tip: ch.coreLab, right: <StatusPill p={prog[w.id]} /> },
    { id: 'project', icon: <Upload size={20} />, title: 'Project', tip: p.title, right: <StatusPill p={prog[p.id]} /> },
  ]
  const tools = toolsFor(ch)
  return (
    <Sheet>
      <ArtPlate src={chapterArt(ch.k)} h={118} wide className="mb-6 h-[158px] w-full" />
      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ochre-700">Module {ch.m}<InfoDot text={`${mod.short} · ${ch.weeks}`} /></div>
      <div className="mt-2 flex items-start gap-2"><h1 className="font-serif text-[30px] font-bold leading-tight md:text-[36px]">{ch.title}</h1><span className="mt-3"><InfoDot text={ch.phase} /></span></div>
      <div className="my-6 h-px bg-line" />
      <div className="grid gap-2.5 sm:grid-cols-2">
        {cards.map(c => (
          <Tip key={c.id} text={c.tip} block>
            <button disabled={closed} onClick={() => go(c.id)} className="flex w-full items-center gap-3 rounded-xl border border-line bg-paper p-3.5 text-left shadow-card transition enabled:hover:border-moss-400 enabled:hover:bg-moss-50 disabled:opacity-60">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-moss-100 text-moss-700">{c.icon}</span>
              <span className="min-w-0 flex-1 font-semibold">{c.title}</span>
              {c.right}
            </button>
          </Tip>
        ))}
        {tools.map(tl => <ToolCard key={tl.id} tool={tl} big />)}
      </div>
      <div className="mt-7 label">Goals</div>
      <ol className="mt-2 space-y-2">
        {[...ch.objectives, mod.care].map(o => (
          <li key={o.id} className="flex gap-3 text-[14.5px] leading-snug">
            <span className="mono mt-0.5 w-12 shrink-0 text-quiet">{o.care ? 'Care' : o.id}</span>
            <span className="flex-1">{o.text}{o.essential && !o.care && <Tip text="Essential"><span className="ml-1.5 inline-block align-middle text-moss-700"><Check size={13} strokeWidth={3} /></span></Tip>}</span>
            <span className="shrink-0">{objectiveLevel(prog, o.id) && <LevelChip level={objectiveLevel(prog, o.id)} />}</span>
          </li>
        ))}
      </ol>
      <div className="mt-7 label">Classes</div>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {ch.classes.map(c => <div key={c.n} className="rounded-lg border border-line bg-canvas/60 p-3 text-sm"><div className="font-semibold">{c.title}</div><div className="text-muted">{c.blurb}</div></div>)}
      </div>
    </Sheet>
  )
}

/* ------------------------------ 2. Watch ------------------------------ */
export function Watch({ ch, s, answers, answer, go, t0, playhead }: PageProps) {
  const m = mediaFor(ch)
  const sv = useSaved(); const { say } = useApp()
  const [t, setT] = useState(t0 ?? 0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [cc, setCc] = useState(true)
  const [askQ, setAskQ] = useState<string | null>(null)
  const [pick, setPick] = useState<number | null>(null)
  const lastT = useRef(t)
  playhead.current = t
  const moments = sv.bookmarksOf(s.id).filter(b => b.kind === 'moment' && b.k === ch.k)
  const nowMark = sv.findMark(s.id, { kind: 'moment', k: ch.k, page: 'watch', t: Math.round(t) })
  useEffect(() => { if (t0 !== undefined) { setT(t0); lastT.current = t0 } }, [t0])
  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => setT(v => Math.min(m.length, v + speed)), 250)
    return () => window.clearInterval(id)
  }, [playing, speed, m.length])
  useEffect(() => {
    const prev = lastT.current; lastT.current = t
    if (t >= m.length) setPlaying(false)
    const hit = m.questions.find(q => answers[q.id] === undefined && prev < q.t && t >= q.t)
    if (hit && playing) { setPlaying(false); setAskQ(hit.id); setPick(null) }
  }, [t]) // eslint-disable-line
  const seg = findLast(m.segments, s => s.start <= t) ?? m.segments[0]
  const line = findLast(m.transcript, l => l.t <= t)
  const q = m.questions.find(x => x.id === askQ)
  const seek = (v: number) => { lastT.current = v; setT(v) }
  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_280px]">
      <div className="min-w-0">
        <div className="relative aspect-video overflow-hidden rounded-xl border border-line bg-gradient-to-br from-moss-100 via-canvas to-ochre-100">
          <svg className="absolute inset-x-0 top-1/2 w-full -translate-y-1/2 opacity-25" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden>{[10, 20, 30, 40, 50].map(y => <line key={y} x1="0" x2="400" y1={y} y2={y} stroke="#5A6847" strokeWidth="0.8" />)}</svg>
          <div className="absolute left-3 top-3 flex gap-2"><Placeholder>Placeholder</Placeholder></div>
          {!q && <button onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause' : 'Play'} className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-ink/20 bg-paper/90 text-ink shadow-pop hover:bg-paper">{playing ? <Pause size={26} /> : <Play size={26} className="ml-1" />}</button>}
          <div className="absolute bottom-3 left-3 rounded bg-paper/85 px-2 py-0.5 text-xs font-semibold">{seg.title}</div>
          {cc && line && !q && playing && <div className="absolute inset-x-6 bottom-12 text-center"><span className="rounded bg-ink/75 px-2 py-1 text-[13px] leading-relaxed text-white">{line.text}</span></div>}
          {q && <div className="absolute inset-0 flex items-center justify-center bg-ink/35"><span className="rounded-full bg-paper px-3 py-1 text-sm font-semibold shadow-pop">Checkpoint · answer below</span></div>}
        </div>
        {/* controls */}
        <div className="mt-2 flex items-center gap-2">
          <button className="icon-btn" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause' : 'Play'}>{playing ? <Pause size={16} /> : <Play size={16} />}</button>
          <span className="mono shrink-0 whitespace-nowrap text-muted">{fmtT(t)} / {fmtT(m.length)}</span>
          <div className="relative h-8 flex-1 cursor-pointer" role="slider" aria-label="Seek" aria-valuemin={0} aria-valuemax={m.length} aria-valuenow={Math.round(t)}
            onClick={e => { const r = e.currentTarget.getBoundingClientRect(); seek(Math.round(((e.clientX - r.left) / r.width) * m.length)) }}>
            <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-moss-200" />
            <div className="absolute left-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-moss-600" style={{ width: `${(t / m.length) * 100}%` }} />
            {m.segments.slice(1).map(sg => <span key={sg.id} className="absolute top-1/2 h-3 w-[2px] -translate-y-1/2 bg-paper" style={{ left: `${(sg.start / m.length) * 100}%` }} />)}
            {moments.map(b => <button key={b.id} aria-label={`Saved moment ${fmtClock(b.t ?? 0)}`} title={`Saved ${fmtClock(b.t ?? 0)}`} onClick={e => { e.stopPropagation(); seek(b.t ?? 0) }} className="absolute top-0 -translate-x-1/2 text-ochre-700" style={{ left: `${((b.t ?? 0) / m.length) * 100}%` }}><BookmarkIcon size={13} fill="currentColor" /></button>)}
            {m.questions.map(x => <span key={x.id} title={`Checkpoint ${fmtT(x.t)}`} className={`absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-paper ${answers[x.id] !== undefined ? 'bg-moss-600' : 'bg-ochre-500'}`} style={{ left: `${(x.t / m.length) * 100}%` }} />)}
          </div>
          <Tip text={nowMark ? `Unsave ${fmtClock(Math.round(t))}` : `Save ${fmtClock(Math.round(t))}`}><button className={`icon-btn ${nowMark ? '!text-ochre-700' : ''}`} aria-pressed={!!nowMark} aria-label="Save this moment" onClick={() => { const on = sv.toggleMark(s.id, { kind: 'moment', k: ch.k, page: 'watch', t: Math.round(t) }); say(on ? `Moment ${fmtClock(Math.round(t))} saved.` : 'Removed.') }}><BookmarkIcon size={16} fill={nowMark ? 'currentColor' : 'none'} /></button></Tip>
          <button className="rounded-md border border-line bg-paper px-2 py-1 text-xs font-semibold" onClick={() => setSpeed(speed >= 2 ? 1 : speed + 0.5)} aria-label="Playback speed">{speed}×</button>
          <button className={`icon-btn ${cc ? 'text-moss-700' : 'text-quiet'}`} onClick={() => setCc(!cc)} aria-pressed={cc} aria-label="Captions"><Captions size={16} /></button>
        </div>
        {q && (
          <div className="mt-3 rounded-xl border border-ochre-300 bg-paper p-4 shadow-card">
            <div className="label-caramel flex items-center gap-1.5">Checkpoint · {fmtT(q.t)}<InfoDot text="Placeholder question. A is right in this demo." /></div>
            <div className="mt-1 font-serif text-lg font-semibold leading-snug">{q.stem}</div>
            
            <div className="mt-3 grid gap-1.5 sm:grid-cols-3">
              {q.options.map((o, i) => <button key={i} onClick={() => setPick(i)} className={`rounded-lg border px-3 py-2 text-left text-sm ${pick === i ? (i === q.correct ? 'border-moss-500 bg-moss-50' : 'border-clay-300 bg-clay-50') : 'border-line hover:bg-soft'}`}>{o}{pick === i && (i === q.correct ? ' ✓' : ' · not quite')}</button>)}
            </div>
            <div className="mt-3 flex justify-end gap-2">
              <button className="btn-ghost" onClick={() => { setAskQ(null); setPlaying(true) }}>Skip</button>
              <button className="btn-primary" disabled={pick === null} onClick={() => { answer(q.id, pick!); setAskQ(null); setPlaying(true) }}>Continue</button>
            </div>
          </div>
        )}
        {/* transcript */}
        <div className="mt-5">
          <div className="flex items-center justify-between"><div className="label">Transcript</div><Placeholder>Placeholder</Placeholder></div>
          <div className="mt-2 max-h-[300px] overflow-y-auto rounded-xl border border-line bg-paper p-2">
            {m.transcript.map((l, i) => {
              const on = l === line
              return <button key={i} onClick={() => seek(l.t)} className={`flex w-full gap-3 rounded-md px-2 py-1.5 text-left text-sm ${on ? 'bg-moss-50 text-ink' : 'text-muted hover:bg-soft'}`}><span className="mono w-11 shrink-0 text-quiet">{fmtT(l.t)}</span><span className={on ? 'font-medium' : ''}>{l.text}</span></button>
            })}
          </div>
        </div>
      </div>
      {/* contents list (LinkedIn Learning style) */}
      <aside className="min-w-0">
        <div className="label">Contents</div>
        <ol className="mt-2 overflow-hidden rounded-xl border border-line bg-paper">
          {m.segments.map((sg, i) => {
            const done = t >= sg.start + sg.len
            const on = sg === seg
            const qq = m.questions.find(x => x.objId && x.objId === sg.objId)
            return (
              <li key={sg.id} className="border-b border-line/70 last:border-0">
                <button onClick={() => seek(sg.start)} className={`flex w-full items-start gap-2.5 px-3 py-2.5 text-left ${on ? 'bg-moss-50' : 'hover:bg-soft'}`}>
                  <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold ${done ? 'border-moss-600 bg-moss-600 text-white' : on ? 'border-moss-600 text-moss-700' : 'border-linestrong text-quiet'}`}>{done ? <Check size={11} strokeWidth={3} /> : i + 1}</span>
                  <span className="min-w-0 flex-1"><span className={`block text-[13px] leading-snug ${on ? 'font-semibold' : ''}`}>{sg.title}</span><span className="mono text-[11px] text-quiet">{fmtT(sg.len)}</span></span>
                  {qq && <span title="Checkpoint" className={`mt-1.5 h-2 w-2 shrink-0 rotate-45 ${answers[qq.id] !== undefined ? 'bg-moss-600' : 'bg-ochre-500'}`} />}
                </button>
              </li>
            )
          })}
        </ol>
        <button className="btn-ghost mt-3 w-full" onClick={() => go('test')}><CircleHelp size={15} />Test</button>
      </aside>
    </div>
  )
}

/* ------------------------------ 3. Read ------------------------------ */
function Passage({ id, text, marks, hlId }: { id: string; text: string; marks: Bookmark[]; hlId?: string }) {
  const list = marks.filter(b => b.hl && b.hl.id === id).sort((x, y) => x.hl!.start - y.hl!.start)
  const parts: ReactNode[] = []; let pos = 0
  for (const b of list) {
    const h = b.hl!; if (h.start < pos || h.end > text.length) continue
    if (h.start > pos) parts.push(text.slice(pos, h.start))
    parts.push(<mark key={b.id} data-bid={b.id} className={`hl cursor-pointer ${hlId === b.id ? 'hl-flash' : ''}`}>{text.slice(h.start, h.end)}</mark>)
    pos = h.end
  }
  parts.push(text.slice(pos))
  return <p data-hl={id} className="mt-1 text-[1em] leading-relaxed">{parts}</p>
}

export function Read({ ch, s, go, hl: hlId }: PageProps) {
  const mod = MODULES[ch.m - 1]
  const m = mediaFor(ch)
  const sv = useSaved(); const { say } = useApp()
  const box = useRef<HTMLDivElement>(null)
  const marks = sv.bookmarksOf(s.id).filter(b => b.kind === 'passage' && b.k === ch.k)
  const [pop, setPop] = useState<null | { x: number; y: number; add?: { id: string; start: number; end: number; text: string }; remove?: string }>(null)
  useEffect(() => {
    if (!hlId) return
    const id = window.setTimeout(() => box.current?.querySelector(`mark[data-bid="${hlId}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 120)
    return () => window.clearTimeout(id)
  }, [hlId])
  useEffect(() => {
    let timer = 0
    const check = () => {
      const sel = window.getSelection()
      const clear = () => setPop(p => (p && p.add ? null : p))
      if (!sel || sel.isCollapsed || !sel.rangeCount) return clear()
      const r = sel.getRangeAt(0)
      const host = (n: Node) => ((n.nodeType === 3 ? n.parentElement : (n as HTMLElement))?.closest('[data-hl]') ?? null) as HTMLElement | null
      const a = host(r.startContainer), b = host(r.endContainer)
      if (!a || a !== b || !box.current?.contains(a)) return clear()
      const pre = document.createRange(); pre.selectNodeContents(a); pre.setEnd(r.startContainer, r.startOffset)
      const raw = r.toString(); const lead = raw.length - raw.trimStart().length; const txt = raw.trim()
      if (txt.length < 3) return clear()
      const start = pre.toString().length + lead
      const rect = r.getBoundingClientRect()
      setPop({ x: rect.left + rect.width / 2, y: rect.top, add: { id: a.getAttribute('data-hl')!, start, end: start + txt.length, text: txt } })
    }
    const h = () => { window.clearTimeout(timer); timer = window.setTimeout(check, 180) }
    document.addEventListener('selectionchange', h)
    return () => { document.removeEventListener('selectionchange', h); window.clearTimeout(timer) }
  }, [])
  return (
    <div ref={box} onClick={e => { const mk = (e.target as HTMLElement).closest('mark[data-bid]') as HTMLElement | null; if (mk) { const r = mk.getBoundingClientRect(); setPop({ x: r.left + r.width / 2, y: r.top, remove: mk.dataset.bid }) } else setPop(p => (p && p.remove ? null : p)) }}>
      <Sheet className="font-serif">
        <div className="flex items-start justify-between gap-3"><div className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-ochre-700">Notes</div><Placeholder>Placeholder</Placeholder></div>
        <div className="mt-2 flex items-start gap-2"><h1 className="text-[1.9em] font-bold leading-tight">{ch.title}</h1><span className="mt-2 font-sans"><InfoDot text={`${mod.title} · ${ch.weeks}`} /></span></div>
        {ch.objectives.map((o, i) => (
          <section key={o.id} className="mt-6">
            <h2 className="text-[1.2em] font-semibold"><span className="mr-2 font-sans text-[0.75em] text-quiet">{i + 1}</span>{short(o)}</h2>
            <Passage id={`o-${o.id}`} text={o.text} marks={marks} hlId={hlId} />
            <div className="mt-2 space-y-1.5" aria-hidden>{[92, 84, 70].map(w => <div key={w} className="h-2 rounded-full bg-soft" style={{ width: `${w}%` }} />)}</div>
            {i === 0 && (
              <figure className="mt-4 rounded-lg border border-dashed border-linestrong bg-canvas/60 p-4">
                <svg viewBox="0 0 600 70" className="w-full" aria-hidden>{[12, 24, 36, 48, 60].map(y => <line key={y} x1="0" x2="600" y1={y} y2={y} stroke="#B9A88C" strokeWidth="1" />)}{[60, 140, 220, 300, 380, 460, 540].map((x, j) => <ellipse key={x} cx={x} cy={18 + ((j * 7) % 4) * 12} rx="7" ry="5" fill="#5A6847" />)}</svg>
                <figcaption className="mt-2 font-sans text-xs text-muted">Sheet, diagram or screenshot goes here.</figcaption>
              </figure>
            )}
            <button className="mt-2 inline-flex items-center gap-1 font-sans text-xs font-semibold text-moss-700 hover:underline" onClick={() => { const sg = m.segments.find(x => x.objId === o.id); if (sg) go('watch', `t=${sg.start}`) }}><Play size={11} fill="currentColor" />Watch this part</button>
          </section>
        ))}
        <div className="mt-8 rounded-lg border border-moss-300 bg-moss-50 p-4 font-sans text-[0.9em]"><div className="label">Show your work</div><p className="mt-1">{ch.evidence}</p></div>
        {ch.practiceLabs.length > 0 && <div className="mt-4 font-sans text-[0.9em]"><div className="label-caramel">Practice labs</div><ul className="mt-1 list-disc pl-5">{ch.practiceLabs.map(l => <li key={l}>{l}</li>)}</ul></div>}
        <div className="mt-6 flex items-center justify-center gap-1.5 font-sans text-[11px] text-quiet"><Quote size={11} />Select text to save a passage</div>
      </Sheet>
      {pop && createPortal(
        <div className="fixed z-[130] -translate-x-1/2 -translate-y-full pb-2" style={{ left: Math.max(70, Math.min(pop.x, window.innerWidth - 70)), top: Math.max(8, pop.y) }}>
          <button className="btn-dark !rounded-full !px-3.5 !py-1.5 text-xs shadow-pop" onPointerDown={e => e.preventDefault()} onMouseDown={e => e.preventDefault()}
            onClick={() => {
              if (pop.add) { sv.addPassage(s.id, ch.k, pop.add); say('Passage saved.'); window.getSelection()?.removeAllRanges() }
              else if (pop.remove) { sv.removeMark(pop.remove); say('Removed.') }
              setPop(null)
            }}>{pop.add ? <><Quote size={13} />Save passage</> : <><Trash2 size={13} />Remove</>}</button>
        </div>, document.body)}
    </div>
  )
}

/* ------------------------------ 4. Test ------------------------------ */
export function Test({ ch, s, prog, answers, answer, resetAnswers, go }: PageProps) {
  const { recordAttempt, say } = useApp()
  const m = mediaFor(ch)
  const quiz = ch.assignments[0]
  const p = prog[quiz.id]
  const all = m.questions.every(q => answers[q.id] !== undefined)
  const score = Math.round((m.questions.filter(q => answers[q.id] === q.correct).length / m.questions.length) * 100)
  const best = bestScore(p)
  return (
    <div className="space-y-4">
      <Sheet>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1"><div className="label-caramel flex items-center gap-1.5">Test<InfoDot text="Graded right away. Each question links to its moment in the video. Retake any time; your best score counts." /></div><h1 className="mt-1 font-serif text-[26px] font-bold leading-tight">{quiz.title}</h1></div>
          <Tip text={`Best · ${p.attempts?.length ?? 0} tries · due ${fmt(dueDate(s, quiz))}`}><div className="mono shrink-0 text-2xl font-semibold text-moss-700">{best !== undefined ? `${best}%` : '—'}</div></Tip>
        </div>
        <div className="mt-2 flex items-center gap-1.5"><Placeholder>Placeholder</Placeholder><InfoDot text="Placeholder questions. A is right in this demo." /></div>
        <ol className="mt-5 space-y-4">
          {m.questions.map((q, i) => (
            <li key={q.id} className="rounded-xl border border-line bg-paper p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-semibold">{i + 1}. {q.stem}</div>
                <button className="rounded-full border border-moss-300 bg-moss-50 px-2.5 py-0.5 text-[11px] font-semibold text-moss-800 hover:bg-moss-100" onClick={() => go('watch', `t=${Math.max(0, q.t - 40)}`)}>▶ {fmtT(Math.max(0, q.t - 40))}</button>
              </div>
              
              <div className="mt-2 grid gap-1.5 sm:grid-cols-3">
                {q.options.map((o, j) => <label key={j} className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm ${answers[q.id] === j ? 'border-moss-500 bg-moss-50' : 'border-line hover:bg-soft'}`}><input type="radio" name={q.id} checked={answers[q.id] === j} onChange={() => answer(q.id, j)} />{o}</label>)}
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
          <span className="mono mr-auto text-xs text-muted">{Object.keys(answers).filter(k => m.questions.some(q => q.id === k)).length} / {m.questions.length}</span>
          <button className="btn-ghost" onClick={resetAnswers}><RotateCcw size={14} />Clear</button>
          <button className="btn-primary" disabled={!all} onClick={() => { recordAttempt(s.id, quiz.id, score); say(`Scored ${score}%. Saved to your record (sample).`); resetAnswers() }}>Submit</button>
        </div>
      </Sheet>
      {!!p.attempts?.length && (
        <div className="card p-4"><div className="label">Tries</div>
          <div className="mt-2 flex flex-wrap gap-2">{p.attempts.map(a => <span key={a.n} className="rounded-lg border border-line bg-canvas px-3 py-1.5 text-sm"><b className="mono">{a.score}%</b> <span className="text-xs text-muted">· try {a.n} · {fmt(new Date(a.date + 'T12:00'))}</span></span>)}</div>
          {retakes(p) >= 3 && <p className="mt-2 text-xs text-ochre-800">Lots of retakes. Gavin can help.</p>}
        </div>
      )}
    </div>
  )
}

/* ------------------------------ 5. Lab ------------------------------ */
const LAB_STEPS = ['Open the lab', 'Watch the demo', 'Try it yourself', 'Check your result', 'Fix one thing', 'Wrap up']
export function Lab({ ch, s, prog }: PageProps) {
  const { completeLab, say } = useApp()
  const a = ch.assignments[1]
  const p = prog[a.id]
  const [n, setN] = useState(p.status === 'done' ? 6 : p.labSteps ?? 0)
  useEffect(() => setN(p.status === 'done' ? 6 : p.labSteps ?? 0), [p.status, p.labSteps])
  return (
    <Sheet>
      <div className="flex items-start justify-between gap-3"><div><div className="label flex items-center gap-1.5">Lab<InfoDot text="Core lab. Graded when complete." /></div><h1 className="mt-1 font-serif text-[26px] font-bold leading-tight">{ch.coreLab}</h1></div><StatusPill p={p} /></div>
      <div className="mt-4 rounded-xl border border-dashed border-linestrong bg-canvas/60 p-6 text-center">
        <FlaskConical size={28} className="mx-auto text-moss-700" />
        <div className="mt-2 font-semibold">Lab</div>
        <div className="mt-2 flex items-center justify-center gap-1.5"><Placeholder>Placeholder</Placeholder><InfoDot text={`Not built yet. Due ${fmt(dueDate(s, a))}.`} /></div>
      </div>
      {toolsFor(ch).length > 0 && <div className="mt-4 grid gap-2.5 sm:grid-cols-2">{toolsFor(ch).map(tl => <ToolCard key={tl.id} tool={tl} big />)}</div>}
      <ProgressBar value={(n / 6) * 100} className="mt-5" />
      <ol className="mt-3 grid gap-2 sm:grid-cols-2">
        {LAB_STEPS.map((st, i) => (
          <li key={st}><button disabled={i !== n} onClick={() => { const v = n + 1; setN(v); if (v === 6) { completeLab(s.id, a.id); say('Lab complete. Graded right away (sample).') } }}
            className={`flex w-full items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left text-sm ${i < n ? 'border-moss-300 bg-moss-50' : i === n ? 'border-moss-500 bg-paper hover:bg-moss-50' : 'border-line bg-paper opacity-55'}`}>
            <span className={`flex h-6 w-6 items-center justify-center rounded-full border text-xs font-bold ${i < n ? 'border-moss-600 bg-moss-600 text-white' : 'border-linestrong'}`}>{i < n ? <Check size={13} strokeWidth={3} /> : i + 1}</span>{st}{i === n && <span className="ml-auto text-xs font-semibold text-moss-700">Do this</span>}
          </button></li>
        ))}
      </ol>
    </Sheet>
  )
}

/* ------------------------------ 6. Project ------------------------------ */
export function Project({ ch, s, prog }: PageProps) {
  const { submitWork, say } = useApp()
  const a = ch.assignments[2]
  const p = prog[a.id]
  const r = latestRound(p)
  const [file, setFile] = useState('')
  const [refl, setRefl] = useState('')
  const [cas, setCas] = useState(false)
  const [err, setErr] = useState('')
  const canSend = p.status === 'todo' || (p.status === 'returned' && (p.resubsLeft ?? 0) > 0)
  const objs = useMemo(() => a.objectiveIds.map(id => objectiveById(id)!).filter(Boolean), [a])
  const send = () => {
    if (!file) return setErr('Pick a file.')
    if (!a.fileTypes.some(t => file.toLowerCase().endsWith(t))) return setErr(`Use ${a.fileTypes.join(', ')}.`)
    if (!refl.trim()) return setErr('Add a short reflection.')
    if (file.toLowerCase().endsWith('.zip') && !cas) return setErr('Tick Collect All and Save first.')
    submitWork(s.id, a.id, file, refl.trim(), ''); say('Sent (sample).'); setFile(''); setRefl(''); setErr('')
  }
  return (
    <div className="space-y-4">
      <Sheet>
        <div className="flex items-start justify-between gap-3"><div><div className="label-caramel flex items-center gap-1.5">Project<InfoDot text="Creative project. Up to 2 feedback rounds." /></div><h1 className="mt-1 font-serif text-[26px] font-bold leading-tight">{a.title}</h1><p className="mt-1 text-sm text-muted">{a.blurb}</p></div><StatusPill p={p} /></div>
        <div className="mono mt-2 text-xs text-muted">{fmt(dueDate(s, a))} · {a.fileTypes.join(' ')}{a.final ? ' · final' : ''}</div>
        <div className="mt-5 label">Objectives</div>
        <ul className="mt-2 divide-y divide-line/70 rounded-xl border border-line bg-paper">
          {objs.map(o => <li key={o.id} className="flex items-start gap-3 px-3 py-2.5 text-sm"><span className="mono w-10 shrink-0 text-quiet">{o.care ? 'Care' : o.id}</span><span className="flex-1">{o.text}{r?.comments?.[o.id] && <span className="mt-1 block rounded-md bg-ochre-50 px-2 py-1 text-xs text-ochre-900">Gavin: {r.comments[o.id]}</span>}</span><span className="shrink-0">{r?.levels?.[o.id] ? <LevelChip level={r.levels[o.id]} /> : <span className="text-xs text-quiet">—</span>}</span></li>)}
        </ul>
        {r?.feedback && (
          <div className="mt-5">
            <div className="label">Feedback · round {r.round}</div>
            <p className="mt-1 rounded-lg border border-moss-300 bg-moss-50 p-3 text-sm">{r.feedback}</p>
            <div className="mt-3"><AudioPlayer name={`${r.file} · comments pinned at 0:42, 1:58`} seed={ch.k} /></div>
          </div>
        )}
        {canSend && (
          <div className="mt-6 rounded-xl border border-line bg-canvas/60 p-4">
            <div className="label flex items-center gap-1.5">{p.status === 'returned' ? `Resubmit · ${p.resubsLeft} left` : 'Submit'}<InfoDot text="Up to 2 GB." /></div>
            <label className="mt-2 flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-linestrong bg-paper p-3 text-sm hover:bg-moss-50">
              <FileAudio size={18} className="text-moss-700" /><span className="flex-1 truncate">{file || `Choose a file (${a.fileTypes.join(', ')})`}</span>
              <input type="file" className="sr-only" onChange={e => { const f = e.target.files?.[0]; if (f) { if (f.size > 2 * 1024 ** 3) setErr('Over 2 GB.'); else setFile(f.name) } }} />
            </label>
            <textarea className="input mt-2 min-h-[80px]" placeholder="What were you going for? What would you change?" value={refl} onChange={e => setRefl(e.target.value)} aria-label="Reflection" />
            <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={cas} onChange={e => setCas(e.target.checked)} />I ran Collect All and Save</label>
            {err && <p className="mt-2 text-sm text-clay-600">{err}</p>}
            <div className="mt-3 flex justify-end"><button className="btn-primary" onClick={send}><Upload size={15} />Send</button></div>
          </div>
        )}
        {p.status === 'submitted' && <p className="mt-5 rounded-lg border border-sage-300 bg-sage-50 p-3 text-sm">Sent {r?.date ? fmt(new Date(r.date + 'T12:00')) : ''}</p>}
      </Sheet>
      {(p.rounds?.length ?? 0) > 1 && <div className="card p-4 text-sm"><div className="label">Rounds</div>{p.rounds!.map(x => <div key={x.round} className="mt-1.5">Round {x.round} · {x.file} · {x.returnedOn ? 'returned' : 'waiting'}</div>)}</div>}
    </div>
  )
}

export function LockedNote({ text }: { text: string }) {
  return <div className="flex items-center gap-2 border-b border-ochre-200 bg-ochre-50 px-5 py-2 text-sm text-ochre-900"><Lock size={14} />{text}</div>
}
