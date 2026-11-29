import { useEffect, useMemo, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'

const bars = (seed: number, n = 90) => { let x = seed; return Array.from({ length: n }, (_, i) => { x = (x * 9301 + 49297) % 233280; const env = 0.35 + 0.65 * Math.abs(Math.sin(i / 11 + seed)); return 0.18 + (x / 233280) * 0.82 * env }) }
export default function AudioPlayer({ name, seed = 3, length = 222 }: { name: string; seed?: number; length?: number }) {
  const [playing, setPlaying] = useState(false)
  const [t, setT] = useState(0)
  const ref = useRef<number | null>(null)
  const b = useMemo(() => bars(seed), [seed])
  useEffect(() => {
    if (!playing) return
    ref.current = window.setInterval(() => setT(v => { if (v >= length) { setPlaying(false); return 0 } return v + 0.25 }), 250)
    return () => { if (ref.current) window.clearInterval(ref.current) }
  }, [playing, length])
  const fmtT = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
  const pct = (t / length) * 100
  return (
    <div className="rounded-lg border border-moss-300 bg-moss-50 p-4 text-ink">
      <div className="mb-2 flex items-center justify-between text-xs text-muted"><span className="truncate">{name}</span><span className="rounded border border-line bg-paper px-1.5 py-0.5 text-quiet">Placeholder audio</span></div>
      <div className="flex items-center gap-3">
        <button onClick={() => setPlaying(p => !p)} aria-label={playing ? 'Pause' : 'Play'} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-paper text-ink border border-moss-500 hover:bg-moss-100">{playing ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}</button>
        <div className="relative flex h-14 flex-1 cursor-pointer items-center gap-[2px]" onClick={e => { const r = e.currentTarget.getBoundingClientRect(); setT(((e.clientX - r.left) / r.width) * length) }} role="slider" aria-label="Seek" aria-valuemin={0} aria-valuemax={length} aria-valuenow={Math.round(t)}>
          {b.map((h, i) => <span key={i} className={`w-full rounded-full ${(i / b.length) * 100 < pct ? 'bg-moss-600' : 'bg-moss-200'}`} style={{ height: `${h * 100}%` }} />)}
        </div>
        <span className="mono w-[110px] shrink-0 whitespace-nowrap text-right text-muted">{fmtT(t)} / {fmtT(length)}</span>
      </div>
    </div>
  )
}
