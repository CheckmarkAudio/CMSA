import { Check, CircleAlert } from 'lucide-react'
import { Student } from '../data/students'
import { ATTENDANCE_MIN, STEPS, absences, attendancePct } from '../lib/derive'
import { PacingBadge, ProgressBar } from './ui'

export function PaceLadder({ s, compact }: { s: Student; compact?: boolean }) {
  const active = s.status === 'active' ? s.step : -1
  return (
    <ol className={compact ? 'space-y-1.5' : 'grid grid-cols-2 gap-2 sm:grid-cols-4'} aria-label="Pace guardrail steps">
      {STEPS.slice(1).map(st => {
        const on = active === st.step; const past = active > st.step
        return (
          <li key={st.step} className={`rounded-lg border p-2.5 text-xs ${on ? (st.step >= 3 ? 'border-clay-500 bg-clay-50' : 'border-ochre-300 bg-ochre-50') : past ? 'border-line bg-soft' : 'border-line bg-paper opacity-80'}`}>
            <div className="flex items-center gap-1.5 font-semibold">{past ? <Check size={13} className="text-sage-600" /> : on ? <CircleAlert size={13} className={st.step >= 3 ? 'text-clay-600' : 'text-ochre-700'} /> : <span className="h-3 w-3 rounded-full border border-linestrong" />}{st.short}</div>
            {!compact && <p className="mt-1 leading-snug text-muted">{st.rule}</p>}
          </li>
        )
      })}
    </ol>
  )
}

export function AttendanceMeter({ s }: { s: Student }) {
  const pct = attendancePct(s)
  const ok = pct >= ATTENDANCE_MIN
  return (
    <div>
      <div className="flex items-baseline gap-2"><span className={`mono text-3xl font-semibold ${ok ? 'text-sage-700' : 'text-clay-600'}`}>{pct}%</span><span className="text-sm text-muted">attendance</span></div>
      <ProgressBar value={pct} tone={ok ? 'sage' : 'clay'} className="mt-2" />
      <p className="mt-1.5 text-xs text-muted" title={`Minimum ${ATTENDANCE_MIN}% attendance to pass a module`}>{s.classesHeld - absences(s)} of {s.classesHeld} attended · min {ATTENDANCE_MIN}%</p>
    </div>
  )
}

export function ClassGrid({ s }: { s: Student }) {
  const tone: Record<string, string> = { P: 'bg-sage-500', L: 'bg-ochre-400', A: 'bg-clay-500', E: 'bg-stone-500' }
  return (
    <div>
      <div className="grid grid-cols-[repeat(24,minmax(0,1fr))] gap-1">
        {Array.from({ length: 48 }, (_, i) => i + 1).map(n => {
          const v = s.attendance[n]
          return <span key={n} title={`Class ${n}: ${v ? { P: 'Present', L: 'Late', A: 'Absent', E: 'Excused' }[v] : 'Upcoming'}`} className={`aspect-square rounded-[3px] ${v ? tone[v] : 'border border-line bg-soft'}`} />
        })}
      </div>
      <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted">
        {[['Present', 'bg-sage-500'], ['Late', 'bg-ochre-400'], ['Absent', 'bg-clay-500'], ['Upcoming', 'bg-soft border border-line']].map(([l, c]) => <span key={l} className="flex items-center gap-1.5"><i className={`inline-block h-3 w-3 rounded-[3px] ${c}`} />{l}</span>)}
      </div>
    </div>
  )
}
export { PacingBadge }
