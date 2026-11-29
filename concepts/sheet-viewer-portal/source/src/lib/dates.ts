// The prototype uses a fixed "today" so sample data always lines up.
export const TODAY = new Date(2026, 10, 25, 12)
export const parse = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d, 12) }
export const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x }
export const diffDays = (a: Date, b: Date) => Math.round((a.getTime() - b.getTime()) / 864e5)
export const fmt = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
export const fmtDay = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
export const fmtLong = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
export const toIso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const rel = (d: Date) => {
  const n = diffDays(d, TODAY)
  if (n === 0) return 'today'
  if (n === 1) return 'tomorrow'
  if (n === -1) return 'yesterday'
  return n > 0 ? `in ${n} days` : `${-n} days ago`
}
