import { ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AudioWaveform, ArrowLeft, Calculator, ChevronLeft, ChevronRight, ExternalLink, Maximize2, Minimize2, MoreHorizontal, Pin, PanelLeft, PanelRight, Minus, Plus, Rows3, Search, SlidersHorizontal, SkipBack, SkipForward, X, Check } from 'lucide-react'
import logoBlack from '../assets/logo-school-black.png'
import { useApp } from '../store'
import { useSaved } from '../lib/saved'
import { TOOLS, ToolDef } from '../tools'
import { PopMenu } from './Pop'
import { InfoDot, Tip } from './Tip'
import { Tab, useUI } from './ui-state'
import { PaneName, dispatchPane } from './pane'
import { PhoneTabs, PhoneTop } from './Phone'
import { ArtFilters, ArtPlate } from './Art'
import { ART } from '../art'

/* ---------------------------------------------------------------------------
   The viewer shell, modeled on the Checkmark Sheet Music Viewer:
   [ sidebar ] [ library list ] [ reader: tabs · heading · toolbar · thumbnails | page · footer ]
   --------------------------------------------------------------------------- */

export function Shell({ sidebar, library, reader, hasOpen }: { sidebar: ReactNode; library: ReactNode; reader: ReactNode; hasOpen: boolean }) {
  const { focus, navOpen, setNavOpen } = useUI()
  const loc = useLocation()
  const sc = useRef<HTMLDivElement>(null)
  const hasRef = useRef(hasOpen); hasRef.current = hasOpen
  const first = useRef(true)
  const [pane, setPane] = useState('library')
  /* Phone: swipe between sidebar, library and reader (CSS scroll-snap); this moves between them from code. */
  const goPane = useCallback((p: PaneName, smooth = true) => {
    if (!window.matchMedia('(max-width: 767px)').matches) return
    const el = sc.current; if (!el) return
    const name = p === 'auto' ? (hasRef.current ? 'reader' : 'library') : p
    const t = el.querySelector<HTMLElement>(`[data-pane="${name}"]`)
    if (t) el.scrollTo({ left: t.offsetLeft, behavior: smooth ? 'smooth' : 'auto' })
  }, [])
  useEffect(() => { goPane('auto', !first.current); first.current = false }, [loc.pathname, hasOpen, goPane])
  useEffect(() => {
    const h = (e: Event) => { const d = (e as CustomEvent<PaneName>).detail; if (d === 'auto') window.setTimeout(() => goPane('auto'), 80); else goPane(d) }
    window.addEventListener('cmsa-pane', h); return () => window.removeEventListener('cmsa-pane', h)
  }, [goPane])
  const onScroll = () => {
    const el = sc.current; if (!el) return
    let best = 'library', d = 1e9
    el.querySelectorAll<HTMLElement>('[data-pane]').forEach(n => { const x = Math.abs(n.offsetLeft - el.scrollLeft); if (x < d) { d = x; best = n.dataset.pane! } })
    setPane(p => (p === best ? p : best))
  }
  return (
    <>
      <ArtFilters />
      <PhoneTop />
      <div ref={sc} onScroll={onScroll} className={`viewer-shell ${focus ? 'is-focus' : ''} ${hasOpen ? 'has-open' : ''}`}>
        <aside data-pane="sidebar" className={`viewer-sidebar ${navOpen ? 'is-open' : ''}`} aria-label="Navigation">{sidebar}</aside>
        {navOpen && <button className="nav-backdrop" aria-label="Close navigation" onClick={() => setNavOpen(false)} />}
        <section data-pane="library" className="viewer-library" aria-label="Library" onClickCapture={e => { if ((e.target as HTMLElement).closest('a[href]')) dispatchPane('auto') }}>{library}</section>
        <section data-pane="reader" className="viewer-reader" aria-label="Reader">{reader}</section>
      </div>
      <PhoneTabs pane={pane} />
    </>
  )
}

/* ---------------- sidebar parts ---------------- */
export function Brand() {
  return (
    <Tip text="Checkmark School of Audio" place="right">
      <div className="flex items-center gap-2.5 px-1">
        <img src={logoBlack} alt="" width={34} height={34} className="h-[34px] w-[34px] object-contain" />
        <div className="font-serif text-[18px] font-bold leading-none text-ink">Checkmark</div>
      </div>
    </Tip>
  )
}
export function RoleSwitch() {
  const { role } = useApp()
  const nav = useNavigate()
  return (
    <div className="grid grid-cols-2 rounded-lg border border-line bg-paper p-0.5 text-xs font-semibold" role="tablist" aria-label="View">
      {(['student', 'teacher'] as const).map(r => (
        <button key={r} role="tab" aria-selected={role === r} onClick={() => nav(r === 'student' ? '/learn' : '/teacher')} className={`rounded-md py-1.5 ${role === r ? 'bg-moss-100 text-ink ring-1 ring-moss-500' : 'text-muted hover:text-ink'}`}>{r === 'student' ? 'Student' : 'Teacher'}</button>
      ))}
    </div>
  )
}
export function SideHeading({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return <div className="mt-5 mb-1 flex items-center justify-between px-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-quiet"><span>{children}</span>{right}</div>
}
export function SideLink({ icon, label, to, href, active, count, onClick, tone, tip, actions }: { icon: ReactNode; label: string; to?: string; href?: string; active?: boolean; count?: ReactNode; onClick?: () => void; tone?: 'clay' | 'ochre'; tip?: ReactNode; actions?: ReactNode }) {
  const { setNavOpen } = useUI()
  const cls = `group flex w-full items-center gap-2.5 rounded-lg px-2 py-[7px] text-left text-[13.5px] ${active ? 'bg-moss-100 font-semibold text-ink ring-1 ring-moss-300' : 'text-ink/85 hover:bg-moss-50'}`
  const inner = <>
    <span className={active ? 'text-moss-700' : 'text-muted group-hover:text-moss-700'}>{icon}</span>
    <span className="min-w-0 flex-1 truncate">{label}</span>
    {href && <ExternalLink size={12} className="text-quiet" />}
    {count !== undefined && count !== 0 && <span className={`rounded-full px-1.5 text-[11px] font-semibold ${tone === 'clay' ? 'bg-clay-100 text-clay-700' : tone === 'ochre' ? 'bg-ochre-100 text-ochre-800' : 'text-quiet'}`}>{count}</span>}
  </>
  const el = href ? <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>{inner}</a>
    : to ? <Link to={to} className={cls} onClick={() => { setNavOpen(false); dispatchPane('auto') }}>{inner}</Link>
    : <button className={cls} onClick={() => { onClick?.(); setNavOpen(false) }}>{inner}</button>
  const wrapped = tip ? <Tip text={tip} block place="right">{el}</Tip> : el
  if (!actions) return wrapped
  return <div className="row-wrap relative">{wrapped}<div className="row-actions">{actions}</div></div>
}

/* Tools live outside the portal (ChatGPT Sites). Sidebar link + whole-card version. */
export const toolIcon = (t: ToolDef, size = 16) => (t.icon === 'patch' ? <AudioWaveform size={size} /> : <Calculator size={size} />)
export function ToolsNav() {
  const { role } = useApp()
  const nav = useNavigate()
  const { setNavOpen } = useUI()
  return <>{TOOLS.map(t => <SideLink key={t.id} icon={toolIcon(t)} label={t.name} href={t.url} tip={t.tip}
    actions={role === 'student' ? <Tip text="View here"><button className="icon-btn !h-7 !w-7" aria-label={`View ${t.name} here`} onClick={() => { nav(`/learn/tools/${t.id}`); setNavOpen(false) }}><PanelRight size={14} /></button></Tip> : undefined} />)}</>
}
export function ToolCard({ tool, big }: { tool: ToolDef; big?: boolean }) {
  const { role } = useApp()
  const nav = useNavigate()
  return (
    <div className={`flex items-stretch gap-2 ${big ? 'sm:col-span-2' : ''}`}>
      <Tip text={tool.tip} block className="min-w-0 flex-1">
        <a href={tool.url} target="_blank" rel="noopener noreferrer" className={`flex h-full items-center gap-3 rounded-xl border bg-paper shadow-card transition hover:border-moss-400 hover:bg-moss-50 ${big ? 'border-moss-400 p-5' : 'border-line p-3.5'}`}>
          {big ? <ArtPlate src={ART.patchbay} h={52} wide className="is-mini h-[76px] w-[132px] shrink-0 max-sm:w-[104px]" /> : <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-moss-100 text-moss-700">{toolIcon(tool, 20)}</span>}
          <span className={`min-w-0 flex-1 font-semibold ${big ? 'font-serif text-xl' : ''}`}>{tool.name}</span>
          <ExternalLink size={15} className="text-quiet" />
        </a>
      </Tip>
      {role === 'student' && <Tip text="View here"><button className={`flex h-full items-center justify-center rounded-xl border border-line ${big ? 'w-16' : 'w-11'} bg-paper text-muted shadow-card hover:border-moss-400 hover:bg-moss-50 hover:text-ink`} aria-label={`View ${tool.name} here`} onClick={() => nav(`/learn/tools/${tool.id}`)}><PanelRight size={17} /></button></Tip>}
    </div>
  )
}

/* The tool, embedded in the reader. Falls back to a new tab if the site refuses to load in a frame. */
export function ToolFrame({ tool, backTo }: { tool: ToolDef; backTo: string }) {
  const nav = useNavigate()
  const { focus, setFocus } = useUI()
  const [loaded, setLoaded] = useState(false)
  const [slow, setSlow] = useState(false)
  useEffect(() => { setLoaded(false); setSlow(false); const id = window.setTimeout(() => setSlow(true), 9000); return () => window.clearTimeout(id) }, [tool.id])
  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex items-center gap-2 border-b border-line bg-paper px-4 py-3 md:px-5">
        <button className="icon-btn md:hidden" aria-label="Back" onClick={() => nav(backTo)}><ArrowLeft size={17} /></button>
        <span className="text-moss-700">{toolIcon(tool, 20)}</span>
        <h2 className="min-w-0 flex-1 truncate font-serif text-[21px] font-bold leading-tight md:text-[23px]">{tool.name}</h2>
        <InfoDot text={tool.tip.replace('Opens in a new tab.', 'Shown here; or open in a new tab.')} />
        <Tip text={focus ? 'Show library' : 'Focus'}><button className="icon-btn hidden md:inline-flex" aria-label="Focus" aria-pressed={focus} onClick={() => setFocus(!focus)}>{focus ? <Minimize2 size={15} /> : <Maximize2 size={15} />}</button></Tip>
        <Tip text="Open in new tab"><a className="icon-btn" href={tool.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${tool.name} in a new tab`}><ExternalLink size={15} /></a></Tip>
      </header>
      <div className="relative min-h-0 flex-1 bg-canvas">
        <iframe key={tool.id} title={tool.name} src={tool.url} onLoad={() => setLoaded(true)} className="h-full w-full border-0 bg-paper"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads allow-modals"
          allow="autoplay; midi; microphone; clipboard-write; fullscreen" referrerPolicy="no-referrer" />
        {!loaded && <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-canvas/80 text-sm text-muted">Loading…</div>}
        {slow && !loaded && <a href={tool.url} target="_blank" rel="noopener noreferrer" className="btn-primary absolute left-1/2 top-1/2 mt-10 -translate-x-1/2"><ExternalLink size={15} />Open in new tab</a>}
      </div>
    </div>
  )
}

/* ---------------- library pane ---------------- */
export function LibraryHeader({ title, tip, query, setQuery, placeholder = 'Search', actions, children }: { title: string; tip?: ReactNode; query: string; setQuery: (s: string) => void; placeholder?: string; actions?: ReactNode; children?: ReactNode }) {
  const { setNavOpen } = useUI()
  return (
    <div className="border-b border-line bg-canvas/80 px-4 pb-3 pt-4">
      <div className="flex items-center gap-2">
        <button className="icon-btn nav-toggle" aria-label="Open navigation" onClick={() => { setNavOpen(true); dispatchPane('sidebar') }}><PanelLeft size={17} /></button>
        <h1 className="min-w-0 flex-1 truncate font-serif text-[22px] font-bold leading-tight">{title}</h1>
        {tip && <InfoDot text={tip} />}
        {actions}
      </div>
      <label className="mt-3 flex items-center gap-2 rounded-lg border border-line bg-paper px-3 py-2 focus-within:border-moss-500 focus-within:ring-2 focus-within:ring-moss-500/25">
        <Search size={15} className="text-quiet" />
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-quiet" />
        {query && <button aria-label="Clear search" onClick={() => setQuery('')} className="text-quiet hover:text-ink"><X size={14} /></button>}
      </label>
      {children}
    </div>
  )
}
export function Pill({ on, onClick, children }: { on?: boolean; onClick?: () => void; children: ReactNode }) {
  return <button onClick={onClick} aria-pressed={on} className={`chip ${on ? 'is-on' : ''}`}>{children}</button>
}
export function Row({ to, active, lead, title, tip, right, dim, select, actions, lines = 2, always }: { to: string; active?: boolean; lead?: ReactNode; title: ReactNode; tip?: ReactNode; right?: ReactNode; dim?: boolean; select?: { on: boolean; toggle: () => void } | null; actions?: ReactNode; lines?: 1 | 2; always?: boolean }) {
  const body = <>
    {select && <span className={`sel-box ${select.on ? 'is-on' : ''}`}>{select.on && <Check size={13} strokeWidth={3} />}</span>}
    {lead}
    <div className={`min-w-0 flex-1 text-[14px] font-semibold leading-snug text-ink ${lines === 1 ? 'truncate' : 'line-clamp-2'}`}>{title}</div>
    {right && <div className="flex shrink-0 items-center gap-1.5">{right}</div>}
  </>
  const cls = `flex w-full items-center gap-3 border-b border-line/70 px-4 py-3 text-left ${active ? 'bg-moss-50 shadow-[inset_3px_0_0_rgb(var(--moss-600))]' : 'hover:bg-paper'} ${dim ? 'opacity-60' : ''} ${always ? 'pr-32' : ''}`
  const el = select ? <button className={cls} onClick={select.toggle} aria-pressed={select.on}>{body}</button> : <Link to={to} className={cls}>{body}</Link>
  const wrapped = tip ? <Tip text={tip} block>{el}</Tip> : el
  return actions ? <div className="row-wrap relative">{wrapped}<div className={`row-actions ${always ? 'is-always' : ''}`}>{actions}</div></div> : wrapped
}
export function ListCount({ children, tip }: { children: ReactNode; tip?: ReactNode }) {
  const el = <div className="px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-quiet">{children}</div>
  return tip ? <Tip text={tip} block>{el}</Tip> : el
}

/* ---------------- reader ---------------- */
export interface PageDef { id: string; label: string; icon: ReactNode; disabled?: boolean; done?: boolean }
const ZOOMS = [0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75]

export function Reader(props: {
  tabs: Tab[]; activeTab?: string; onCloseTab: (key: string) => void; onKeepTab?: (key: string) => void; onCloseOthers?: () => void; onCloseAll?: () => void
  title: string; tip?: ReactNode; actions?: ReactNode | ((c: { page: string }) => ReactNode); banner?: ReactNode
  pages: PageDef[]; page: string; onPage: (id: string) => void; signal?: string
  prev?: { label: string; to: string; tip?: string }; next?: { label: string; to: string; tip?: string }; backTo: string
  renderPage: (id: string) => ReactNode
}) {
  const { focus, setFocus } = useUI()
  const { data, setPrefs } = useSaved()
  const prefs = data.prefs
  const nav = useNavigate()
  const sc = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(props.page)
  const scroll = prefs.mode === 'scroll'
  const usable = props.pages.filter(p => !p.disabled)
  const cur = scroll ? inView : props.page
  const z = prefs.fit === 'manual' ? prefs.zoom : 1
  const setZoom = (v: number) => setPrefs({ fit: 'manual', zoom: Math.max(0.7, Math.min(2, Math.round(v * 100) / 100)) })
  const stepZoom = (d: 1 | -1) => setZoom(d > 0 ? ZOOMS.find(x => x > z + 0.001) ?? ZOOMS[ZOOMS.length - 1] : [...ZOOMS].reverse().find(x => x < z - 0.001) ?? ZOOMS[0])
  const zoomLabel = prefs.fit === 'manual' ? `${Math.round(prefs.zoom * 100)}%` : prefs.fit === 'width' ? 'Width' : 'Fit'

  const goPage = (id: string) => {
    if (scroll) { document.getElementById('pg-' + id)?.scrollIntoView({ block: 'start', behavior: 'smooth' }); setInView(id) } else props.onPage(id)
  }
  const turn = (d: number) => { const i = usable.findIndex(p => p.id === cur); const n = usable[i + d]; if (n) goPage(n.id) }

  useEffect(() => { if (!scroll) return; const el = document.getElementById('pg-' + props.page); if (el) { el.scrollIntoView({ block: 'start' }); setInView(props.page) } }, [scroll, props.page, props.signal]) // eslint-disable-line
  const onScroll = () => {
    if (!scroll || !sc.current) return
    const top = sc.current.getBoundingClientRect().top
    let id = usable[0]?.id
    sc.current.querySelectorAll<HTMLElement>('[data-page]').forEach(e => { if (e.getBoundingClientRect().top - top <= 150) id = e.dataset.page! })
    if (id && id !== inView) setInView(id)
  }
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'ArrowRight') turn(1)
      else if (e.key === 'ArrowLeft') turn(-1)
      else if (e.key === 'f') setFocus(!focus)
      else if (e.key === 'Escape' && focus) setFocus(false)
      else if (e.key === '+' || e.key === '=') stepZoom(1)
      else if (e.key === '-') stepZoom(-1)
      else if (e.key === '0') setPrefs({ fit: 'page', zoom: 1 })
    }
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h)
  })
  const kept = props.tabs.find(t => t.key === props.activeTab)?.kept
  const idx = Math.max(0, props.pages.findIndex(p => p.id === cur))
  const actions = typeof props.actions === 'function' ? props.actions({ page: cur }) : props.actions
  const Seg = ({ on, onClick, children, label }: { on: boolean; onClick: () => void; children: ReactNode; label: string }) => <button role="radio" aria-checked={on} aria-label={label} onClick={onClick} className={`flex-1 rounded-md px-2 py-1.5 text-xs font-semibold ${on ? 'bg-moss-100 ring-1 ring-moss-500' : 'text-muted hover:text-ink'}`}>{children}</button>

  return (
    <div className="flex h-full min-h-0 flex-col">
      {props.tabs.length > 0 && (
        <div className="hidden items-end gap-1 border-b border-line bg-canvas px-3 pt-2 md:flex">
          <div className="flex min-w-0 flex-1 items-end gap-1 overflow-x-auto" role="tablist" aria-label="Open">
            {props.tabs.map(t => (
              <div key={t.key} className={`group flex max-w-[190px] shrink-0 items-center gap-1 rounded-t-lg border border-b-0 px-2.5 py-1.5 text-xs ${t.key === props.activeTab ? 'border-line bg-paper font-semibold text-ink' : 'border-transparent text-muted hover:bg-paper/60'}`}>
                {t.kept && <Pin size={11} className="shrink-0 text-ochre-600" fill="currentColor" />}
                <Tip text={t.label}><Link to={t.to} role="tab" aria-selected={t.key === props.activeTab} className="max-w-[140px] truncate">{t.label}</Link></Tip>
                <button aria-label={`Close ${t.label}`} onClick={() => props.onCloseTab(t.key)} className="rounded p-0.5 text-quiet opacity-60 hover:bg-soft hover:opacity-100"><X size={12} /></button>
              </div>
            ))}
          </div>
          <PopMenu label="Tabs" width={190} align="right" button={b => <button ref={b.ref} onClick={b.onClick} aria-label="Tabs menu" className="mb-1 rounded p-1 text-quiet hover:bg-soft hover:text-ink"><MoreHorizontal size={15} /></button>}>
            {close => (<div><button className="pop-item" onClick={() => { props.onCloseOthers?.(); close() }}>Close others</button><button className="pop-item" onClick={() => { props.onCloseAll?.(); close() }}>Close all</button></div>)}
          </PopMenu>
        </div>
      )}
      <header className="flex items-center gap-2 border-b border-line bg-paper px-4 py-3 md:px-5">
        <button className="icon-btn md:hidden" aria-label="Back" onClick={() => { setFocus(false); nav(props.backTo) }}><ArrowLeft size={17} /></button>
        <h2 className="min-w-0 flex-1 truncate font-serif text-[21px] font-bold leading-tight md:text-[23px]">{props.title}</h2>
        {props.tip && <InfoDot text={props.tip} />}
        <div className="flex items-center gap-1.5">
          {actions}
          {props.onKeepTab && props.activeTab && <Tip text={kept ? 'Kept open' : 'Keep open'}><button className={`icon-btn ${kept ? '!text-ochre-700' : ''}`} aria-pressed={!!kept} aria-label="Keep open" onClick={() => props.onKeepTab!(props.activeTab!)}><Pin size={15} fill={kept ? 'currentColor' : 'none'} /></button></Tip>}
          <Tip text={focus ? 'Show library · Esc' : 'Focus · F'}><button className="icon-btn hidden md:inline-flex" onClick={() => setFocus(!focus)} aria-pressed={focus} aria-label={focus ? 'Show library' : 'Focus'}>{focus ? <Minimize2 size={15} /> : <Maximize2 size={15} />}</button></Tip>
        </div>
      </header>
      <div className="flex items-center gap-1.5 border-b border-line bg-canvas px-3 py-2 md:px-5">
        <Tip text="Previous page · ←"><button className="icon-btn" aria-label="Previous page" onClick={() => turn(-1)} disabled={usable[0]?.id === cur}><ChevronLeft size={17} /></button></Tip>
        <span className="mono min-w-[46px] text-center text-muted">{idx + 1} / {props.pages.length}</span>
        <Tip text="Next page · →"><button className="icon-btn" aria-label="Next page" onClick={() => turn(1)} disabled={usable[usable.length - 1]?.id === cur}><ChevronRight size={17} /></button></Tip>
        <div className="ml-1 flex min-w-0 flex-1 gap-1 overflow-x-auto lg:hidden" role="tablist" aria-label="Pages">
          {props.pages.map(p => <button key={p.id} role="tab" aria-selected={p.id === cur} disabled={p.disabled} onClick={() => goPage(p.id)} className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold disabled:opacity-40 ${p.id === cur ? 'border-moss-500 bg-moss-100 text-ink' : 'border-line bg-paper text-muted'}`}>{p.label}</button>)}
        </div>
        <div className="hidden flex-1 lg:block" />
        <div className="hidden items-center gap-1 md:flex">
          <Tip text="Zoom out · −"><button className="icon-btn" aria-label="Zoom out" onClick={() => stepZoom(-1)}><Minus size={15} /></button></Tip>
          <Tip text="Fit page · 0"><button className="mono min-w-[48px] rounded-md px-1.5 py-1 text-center text-xs text-muted hover:bg-soft" aria-label="Reset zoom" onClick={() => setPrefs({ fit: 'page', zoom: 1 })}>{zoomLabel}</button></Tip>
          <Tip text="Zoom in · +"><button className="icon-btn" aria-label="Zoom in" onClick={() => stepZoom(1)}><Plus size={15} /></button></Tip>
        </div>
        <PopMenu label="View" width={250} align="right" button={b => <Tip text="View"><button ref={b.ref} onClick={b.onClick} aria-expanded={b.open} aria-label="View" className="icon-btn"><SlidersHorizontal size={15} /></button></Tip>}>
          {() => (
            <div className="space-y-2.5 p-1">
              <div className="pop-title !px-0">Zoom</div>
              <div className="flex items-center gap-1.5">
                <button className="icon-btn" aria-label="Zoom out" onClick={() => stepZoom(-1)}><Minus size={15} /></button>
                <span className="mono flex-1 text-center text-sm">{zoomLabel}</span>
                <button className="icon-btn" aria-label="Zoom in" onClick={() => stepZoom(1)}><Plus size={15} /></button>
              </div>
              <div className="flex gap-1 rounded-lg border border-line bg-canvas p-0.5" role="radiogroup" aria-label="Fit">
                <Seg on={prefs.fit === 'page'} onClick={() => setPrefs({ fit: 'page', zoom: 1 })} label="Fit page">Page</Seg>
                <Seg on={prefs.fit === 'width'} onClick={() => setPrefs({ fit: 'width', zoom: 1 })} label="Fit width">Width</Seg>
                <Seg on={prefs.fit === 'manual'} onClick={() => setZoom(z)} label="Custom zoom">Custom</Seg>
              </div>
              <div className="pop-title !px-0">Reading</div>
              <div className="flex gap-1 rounded-lg border border-line bg-canvas p-0.5" role="radiogroup" aria-label="Reading mode">
                <Seg on={!scroll} onClick={() => { if (scroll) props.onPage(inView); setPrefs({ mode: 'single' }) }} label="Single page">Single</Seg>
                <Seg on={scroll} onClick={() => setPrefs({ mode: 'scroll' })} label="Continuous">Continuous</Seg>
              </div>
              <button className="pop-item !px-1" role="switch" aria-checked={prefs.thumbs} onClick={() => setPrefs({ thumbs: !prefs.thumbs })}><Rows3 size={15} className="text-muted" /><span className="flex-1">Thumbnails</span>{prefs.thumbs && <Check size={14} />}</button>
            </div>
          )}
        </PopMenu>
      </div>
      {props.banner}
      <div className="flex min-h-0 flex-1">
        {prefs.thumbs && (
          <nav className="hidden w-[118px] shrink-0 flex-col gap-2 overflow-y-auto border-r border-line bg-canvas p-3 lg:flex" aria-label="Page thumbnails">
            {props.pages.map(p => (
              <button key={p.id} disabled={p.disabled} onClick={() => goPage(p.id)} aria-current={p.id === cur} className={`thumb ${p.id === cur ? 'is-on' : ''}`}>
                <span className="thumb-paper">{p.icon}{p.done && <span className="thumb-done">✓</span>}</span>
                <span className="mt-1 block text-[11px] font-semibold text-ink">{p.label}</span>
              </button>
            ))}
          </nav>
        )}
        <div className="reader-scroll min-w-0 flex-1 overflow-y-auto" id="reader-scroll" ref={sc} onScroll={onScroll}>
          <div className="mx-auto px-3 py-5 md:px-6 md:py-7" style={{ zoom: z, maxWidth: prefs.fit === 'width' ? 'none' : 920 }}>
            {scroll
              ? <div className="space-y-8">{usable.map(p => <section key={p.id} id={'pg-' + p.id} data-page={p.id}>{props.renderPage(p.id)}</section>)}</div>
              : props.renderPage(props.page)}
          </div>
        </div>
      </div>
      <footer className="flex items-center gap-2 border-t border-line bg-paper px-3 py-2 text-xs max-md:pr-44 md:px-5">
        {props.prev ? <Tip text={props.prev.tip ?? props.prev.label}><Link to={props.prev.to} aria-label={`Previous: ${props.prev.label}`} className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-muted hover:bg-soft hover:text-ink"><SkipBack size={14} /><span className="mono">{props.prev.label}</span></Link></Tip> : <span />}
        <div className="flex-1" />
        {props.next && <Tip text={props.next.tip ?? props.next.label} place="above"><Link to={props.next.to} aria-label={`Next: ${props.next.label}`} className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-muted hover:bg-soft hover:text-ink"><span className="mono">{props.next.label}</span><SkipForward size={14} /></Link></Tip>}
      </footer>
    </div>
  )
}

export function EmptyReader({ children }: { children: ReactNode }) {
  return <div className="h-full overflow-y-auto"><div className="mx-auto max-w-[860px] px-4 py-6 md:px-8 md:py-10">{children}</div></div>
}
/* A "sheet": a paper page, like a PDF page in the viewer */
export function Sheet({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <article className={`sheet ${className}`}>{children}</article>
}
export function Placeholder({ children }: { children: ReactNode }) {
  return <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded border border-dashed border-ochre-400 bg-ochre-50 px-1.5 py-0.5 font-sans text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ochre-800">{children}</span>
}
