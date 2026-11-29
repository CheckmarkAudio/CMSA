import { useState } from 'react'
import { Check, FolderPlus, Folder } from 'lucide-react'
import { useSaved } from '../lib/saved'

/* Pick which personal collections a bookmark belongs to. */
export function CollectionPicker({ sid, bid, onNew, bulk }: { sid: string; bid?: string; onNew?: (cid: string) => void; bulk?: (cid: string) => void }) {
  const { collectionsOf, setInCollection, createCollection } = useSaved()
  const [name, setName] = useState('')
  const cols = collectionsOf(sid)
  return (
    <div>
      <div className="pop-title">Collections</div>
      {cols.map(c => {
        const on = !!bid && c.ids.includes(bid)
        return (
          <button key={c.id} className={`pop-item ${on ? 'is-on' : ''}`} role={bulk ? 'menuitem' : 'checkbox'} aria-checked={bulk ? undefined : on} onClick={() => { if (bulk) bulk(c.id); else if (bid) setInCollection(c.id, bid, !on) }}>
            <Folder size={15} className="text-muted" /><span className="min-w-0 flex-1 truncate">{c.name}</span>{on && <Check size={14} />}
          </button>
        )
      })}
      <form className="mt-1 flex items-center gap-1.5 border-t border-line pt-2" onSubmit={e => { e.preventDefault(); if (!name.trim()) return; const id = createCollection(sid, name, bid ? [bid] : []); if (bulk) bulk(id); onNew?.(id); setName('') }}>
        <FolderPlus size={15} className="ml-1.5 shrink-0 text-muted" />
        <input className="input !py-1.5" placeholder="New" aria-label="New collection name" value={name} onChange={e => setName(e.target.value)} />
        <button className="btn-primary !px-2.5 !py-1 text-xs" type="submit" disabled={!name.trim()}>Add</button>
      </form>
    </div>
  )
}
