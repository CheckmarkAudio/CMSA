/* Filtering model mirrored from the Sheet Music Viewer (domain.mjs): search words + facet filters + sort. */
export interface FState { q: string; filters: Record<string, string[]>; sort: string }
export const emptyF = (sort: string): FState => ({ q: '', filters: {}, sort })
export const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
export interface Spec<T> { vals: (r: T, key: string) => string[]; text: (r: T) => string }
export interface FacetDef { key: string; label: string; order?: string[] }

export function passes<T>(r: T, st: FState, sp: Spec<T>, skip?: string) {
  const words = norm(st.q).trim().split(/\s+/).filter(Boolean)
  const hay = norm(sp.text(r))
  if (!words.every(w => hay.includes(w))) return false
  return Object.entries(st.filters).every(([k, sel]) => k === skip || !sel.length || sel.some(v => sp.vals(r, k).some(a => norm(a) === norm(v))))
}
export const filterRows = <T,>(rows: T[], st: FState, sp: Spec<T>) => rows.filter(r => passes(r, st, sp))
export function facetCounts<T>(rows: T[], st: FState, sp: Spec<T>, key: string): [string, number][] {
  const m = new Map<string, number>()
  for (const r of rows) if (passes(r, st, sp, key)) for (const v of sp.vals(r, key)) m.set(v, (m.get(v) || 0) + 1)
  return [...m]
}
export const hasActive = (st: FState) => !!st.q.trim() || Object.values(st.filters).some(v => v.length)
