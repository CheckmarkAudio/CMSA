import { ReactNode, useMemo, useState } from 'react'
import { ArrowUpDown, BookmarkPlus, Check, ChevronDown, ListChecks, X } from 'lucide-react'
import { FacetDef, FState, hasActive } from '../lib/filter'
import { PopMenu } from './Pop'
import { Tip } from './Tip'

/* Search chips, facet pickers, sort, save filter, select. Mirrors the viewer's browse controls. */
export interface SortDef { id: string; label: string }

function FacetPicker({ def, st, setSt, counts, close }: { def: FacetDef; st: FState; setSt: (s: FState) => void; counts: [string, number][]; close: () => void }) {
  const [q, setQ] = useState('')
  const chosen = new Set(st.filters[def.key] ?? [])
  const rows = useMemo(() => {
    const all = [...counts]
    for (const v of chosen) if (!all.some(([n]) => n === v)) all.push([v, 0])
    const ord = (n: string) => (def.order ? (def.order.indexOf(n) < 0 ? 99 : def.order.indexOf(n)) : 0)
    return all.sort((a, b) => ord(a[0]) - ord(b[0]) || a[0].localeCompare(b[0])).filter(([n]) => n.toLowerCase().includes(q.toLowerCase()))
  }, [counts, q, st]) // eslint-disable-line
  const toggle = (n: string) => { const s = new Set(chosen); s.has(n) ? s.delete(n) : s.add(n); setSt({ ...st, filters: { ...st.filters, [def.key]: [...s] } }) }
  return (
    <div>
      <div className="flex items-center justify-between px-1"><div className="pop-title">{def.label}</div><button className="icon-btn !h-7 !w-7" aria-label="Close" onClick={close}><X size={14} /></button></div>
      {counts.length > 7 && <input autoFocus className="input mb-1.5 py-1.5" placeholder="Search" aria-label={`Search ${def.label}`} value={q} onChange={e => setQ(e.target.value)} />}
      <div role="group" aria-label={def.label} className="max-h-[300px] overflow-y-auto">
        {rows.map(([n, c]) => (
          <label key={n} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13.5px] hover:bg-moss-50">
            <input type="checkbox" checked={chosen.has(n)} onChange={() => toggle(n)} /><span className="flex-1">{n}</span><span className="mono text-quiet">{c}</span>
          </label>
        ))}
        {!rows.length && <div className="px-2.5 py-3 text-center text-xs text-quiet">—</div>}
      </div>
      <div className="mt-1.5 flex justify-end gap-1.5 border-t border-line pt-2">
        <button className="btn-ghost !px-3 !py-1 text-xs" disabled={!chosen.size} onClick={() => setSt({ ...st, filters: { ...st.filters, [def.key]: [] } })}>Clear</button>
        <button className="btn-primary !px-3 !py-1 text-xs" onClick={close}>Done</button>
      </div>
    </div>
  )
}

export function FilterBar({ facets, st, setSt, counts, sorts, shown, onSave, select, setSelect, extra }: {
  facets: FacetDef[]; st: FState; setSt: (s: FState) => void; counts: (key: string) => [string, number][]
  sorts: SortDef[]; shown: number; onSave?: (name: string) => void; select?: boolean; setSelect?: (b: boolean) => void; extra?: ReactNode
}) {
  const active = Object.entries(st.filters).filter(([, v]) => v.length)
  const [name, setName] = useState('')
  const sortLabel = sorts.find(x => x.id === st.sort)?.label ?? ''
  return (
    <div className="mt-2.5">
      <div className="flex flex-wrap items-center gap-1.5">
        {facets.map(f => {
          const n = st.filters[f.key]?.length ?? 0
          return (
            <PopMenu key={f.key} label={f.label} width={280} button={b => (
              <Tip text={`Filter by ${f.label.toLowerCase()}`}><button ref={b.ref} onClick={b.onClick} aria-expanded={b.open} className={`chip ${n ? 'is-on' : ''}`}>{f.label}{n ? <span className="mono">{n}</span> : <ChevronDown size={12} />}</button></Tip>
            )}>{close => <FacetPicker def={f} st={st} setSt={setSt} counts={counts(f.key)} close={close} />}</PopMenu>
          )
        })}
        <PopMenu label="Sort" width={210} align="right" button={b => (
          <Tip text={`Sort · ${sortLabel}`}><button ref={b.ref} onClick={b.onClick} aria-expanded={b.open} aria-label="Sort" className="icon-btn !h-8 !w-8 !rounded-full"><ArrowUpDown size={14} /></button></Tip>
        )}>{close => (<div role="radiogroup" aria-label="Sort"><div className="pop-title">Sort</div>{sorts.map(o => <button key={o.id} role="radio" aria-checked={st.sort === o.id} className="pop-item" onClick={() => { setSt({ ...st, sort: o.id }); close() }}>{o.label}{st.sort === o.id && <Check size={14} className="ml-auto" />}</button>)}</div>)}</PopMenu>
        {setSelect && <Tip text="Select several"><button aria-label="Select" aria-pressed={!!select} onClick={() => setSelect(!select)} className={`icon-btn !h-8 !w-8 !rounded-full ${select ? '!border-moss-500 !bg-moss-100' : ''}`}><ListChecks size={14} /></button></Tip>}
        {extra}
        {onSave && hasActive(st) && (
          <PopMenu label="Save filter" width={250} align="right" button={b => (
            <Tip text="Save this filter"><button ref={b.ref} onClick={b.onClick} aria-label="Save filter" className="icon-btn !h-8 !w-8 !rounded-full"><BookmarkPlus size={14} /></button></Tip>
          )}>{close => (
            <form onSubmit={e => { e.preventDefault(); onSave(name || 'My filter'); setName(''); close() }}>
              <div className="pop-title">Save filter</div>
              <input autoFocus className="input" placeholder="Name" aria-label="Filter name" value={name} onChange={e => setName(e.target.value)} />
              <div className="mt-2 flex justify-end"><button className="btn-primary !px-3 !py-1 text-xs" type="submit">Save</button></div>
            </form>
          )}</PopMenu>
        )}
        <Tip text={`${shown} shown`}><span className="mono ml-auto text-xs text-quiet">{shown}</span></Tip>
      </div>
      {active.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {active.flatMap(([k, vs]) => vs.map(v => (
            <button key={k + v} className="chip-x" aria-label={`Remove ${v}`} onClick={() => setSt({ ...st, filters: { ...st.filters, [k]: st.filters[k].filter(x => x !== v) } })}>{v}<X size={11} /></button>
          )))}
          <button className="text-xs font-semibold text-muted underline-offset-2 hover:text-ink hover:underline" onClick={() => setSt({ ...st, filters: {} })}>Clear</button>
        </div>
      )}
    </div>
  )
}
