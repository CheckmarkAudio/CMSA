import { ReactNode, useEffect } from 'react'
import { Check, CircleAlert, Lock, Pause, X } from 'lucide-react'
import { Level, Kind } from '../data/curriculum'
import { STEPS } from '../lib/derive'
import { Student } from '../data/students'

export type Tone = 'gold' | 'moss' | 'sage' | 'clay' | 'amber' | 'ochre' | 'slate' | 'stone' | 'neutral' | 'dark'
const TONES: Record<Tone, string> = {
  gold: 'bg-ochre-100 text-ochre-800 border-ochre-200',
  moss: 'bg-moss-100 text-moss-800 border-moss-200',
  sage: 'bg-sage-100 text-sage-800 border-sage-200',
  clay: 'bg-clay-100 text-clay-700 border-clay-200',
  amber: 'bg-ochre-100 text-ochre-800 border-ochre-200',
  ochre: 'bg-ochre-100 text-ochre-800 border-ochre-200',
  slate: 'bg-stone-100 text-stone-700 border-stone-200',
  stone: 'bg-stone-100 text-stone-700 border-stone-200',
  neutral: 'bg-soft text-muted border-line',
  dark: 'bg-paper text-ink border-ink',
}
export function Badge({ tone = 'neutral', children, className = '', title }: { tone?: Tone; children: ReactNode; className?: string; title?: string }) {
  return <span title={title} className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold ${TONES[tone]} ${className}`}>{children}</span>
}

export const LEVEL_TONE: Record<Level, Tone> = { 'Not yet': 'clay', Meets: 'sage', Exceeds: 'gold' }
export function LevelChip({ level }: { level?: Level }) {
  if (!level) return <Badge title="Not yet assessed">Not assessed</Badge>
  return <Badge tone={LEVEL_TONE[level]}>{level === 'Exceeds' ? '★ ' : level === 'Meets' ? '✓ ' : ''}{level}</Badge>
}

const STEP_TONE: Tone[] = ['sage', 'amber', 'amber', 'clay', 'dark']
export function PacingBadge({ s }: { s: Student; long?: boolean }) {
  if (s.status === 'deferred') {
    const hint = s.deferral ? `Deferred · day ${s.deferral.daysUsed} of 180` : 'Deferred'
    return <Badge tone="slate" title={hint}><Pause size={12} />Deferred</Badge>
  }
  if (s.status === 'withdrawn') return <Badge tone="neutral" title="Withdrawn from the program">Withdrawn</Badge>
  if (s.status === 'completed') return <Badge tone="moss" title="Program complete">Completed</Badge>
  const st = STEPS[s.step]
  return <Badge tone={STEP_TONE[s.step]} title={`${st.label}. ${st.rule}`}>{s.step === 0 ? <Check size={12} /> : <CircleAlert size={12} />}{st.short}</Badge>
}

const KIND_PILL: Record<Kind, { label: string; hint: string; tone: Tone }> = {
  quiz: { label: 'Quiz', hint: 'Quiz · graded right away', tone: 'sage' },
  walkthrough: { label: 'Lab', hint: 'Lab walkthrough · graded right away', tone: 'sage' },
  project: { label: 'Project', hint: 'Creative project · feedback rounds', tone: 'gold' },
}
export function KindBadge({ kind }: { kind: Kind }) {
  const k = KIND_PILL[kind]
  return <Badge tone={k.tone} title={k.hint}>{k.label}</Badge>
}

export function ProgressBar({ value, tone = 'sage', className = '' }: { value: number; tone?: 'sage' | 'gold' | 'moss' | 'clay'; className?: string }) {
  const c = tone === 'sage' ? 'bg-sage-500' : tone === 'gold' || tone === 'moss' ? 'bg-moss-500' : 'bg-clay-500'
  return <div className={`h-2 w-full overflow-hidden rounded-full bg-soft border border-line/60 ${className}`}><div className={`h-full rounded-full ${c}`} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} /></div>
}

export function Avatar({ s, size = 36 }: { s: { initials: string; hue: string }; size?: number }) {
  return <span className="inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white" style={{ width: size, height: size, background: s.hue, fontSize: size * 0.38 }}>{s.initials}</span>
}

export function Check2({ done, locked, size = 22 }: { done?: boolean; locked?: boolean; size?: number }) {
  if (locked) return <span className="inline-flex items-center justify-center rounded-full border border-line bg-soft text-quiet" style={{ width: size, height: size }}><Lock size={size * 0.5} /></span>
  return <span className={`inline-flex items-center justify-center rounded-full border-2 ${done ? 'border-moss-600 bg-moss-50 text-moss-800' : 'border-linestrong bg-paper'}`} style={{ width: size, height: size }}>{done && <Check size={size * 0.62} strokeWidth={3} />}</span>
}

export function PageTitle({ title, sub, right }: { title: string; sub?: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="font-serif text-[30px] font-bold leading-tight tracking-tight">{title}</h1>{sub && <div className="mt-1 text-sm text-muted">{sub}</div>}</div>
      {right}
    </div>
  )
}

export function Modal({ title, onClose, children, wide, footer }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean; footer?: ReactNode }) {
  useEffect(() => { const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h) }, [onClose])
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/50 p-4 pt-[6vh]" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className={`w-full ${wide ? 'max-w-3xl' : 'max-w-xl'} rounded-xl border border-line bg-paper shadow-pop`}>
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <h2 className="font-serif text-lg font-semibold">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="rounded-md p-1 text-muted hover:bg-soft"><X size={18} /></button>
        </div>
        <div className="px-5 py-4">{children}</div>
        {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line bg-soft/50 px-5 py-3 rounded-b-xl">{footer}</div>}
      </div>
    </div>
  )
}

export function Section({ title, right, children, className = '' }: { title: string; right?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`card p-5 ${className}`}>
      <div className="mb-3 flex items-center justify-between gap-2"><h2 className="font-serif text-[17px] font-semibold">{title}</h2>{right}</div>
      {children}
    </section>
  )
}
export function Empty({ children }: { children: ReactNode }) { return <div className="rounded-lg border border-dashed border-linestrong bg-soft/40 px-4 py-6 text-center text-sm text-muted">{children}</div> }
