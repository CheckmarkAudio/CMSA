import { MutableRefObject, useState } from 'react'
import { Bookmark, FileText, Folder, Play, Quote, Star } from 'lucide-react'
import { PAGE_LABEL, fmtClock, useSaved } from '../lib/saved'
import { CollectionPicker } from './Collect'
import { PopMenu } from './Pop'
import { Tip } from './Tip'
import { useApp } from '../store'

/* The reader's "save" menu: bookmark the lesson, this page, or this moment in the video. */
export function BookmarkMenu({ sid, k, page, playhead }: { sid: string; k: number; page: string; playhead: MutableRefObject<number> }) {
  const { bookmarksOf, findMark, toggleMark, toggleLesson, lessonSaved } = useSaved()
  const { say } = useApp()
  const [openRow, setOpenRow] = useState<string | null>(null)
  const mine = bookmarksOf(sid).filter(b => b.k === k)
  const lesson = lessonSaved(sid, k)
  const pageMark = findMark(sid, { kind: 'page', k, page })
  const t = Math.round(playhead.current)
  const moment = page === 'watch' ? findMark(sid, { kind: 'moment', k, page: 'watch', t }) : undefined
  const Row = ({ id, icon, label, on, bm, onToggle, disabled, tip }: { id: string; icon: React.ReactNode; label: string; on: boolean; bm?: { id: string }; onToggle: () => void; disabled?: boolean; tip?: string }) => (
    <div>
      <div className="flex items-center gap-1">
        <Tip text={tip ?? ''} block className="flex-1">
          <button disabled={disabled} className={`pop-item ${on ? 'is-on' : ''} disabled:opacity-45`} role="checkbox" aria-checked={on} onClick={onToggle}>
            <span className={on ? 'text-ochre-600' : 'text-muted'}>{icon}</span><span className="flex-1">{label}</span>
          </button>
        </Tip>
        {on && bm && <button className="icon-btn !h-8 !w-8" aria-label="Collections" aria-expanded={openRow === id} onClick={() => setOpenRow(openRow === id ? null : id)}><Folder size={14} /></button>}
      </div>
      {openRow === id && bm && <div className="mb-1 ml-2 rounded-lg border border-line bg-canvas/60 p-1.5"><CollectionPicker sid={sid} bid={bm.id} /></div>}
    </div>
  )
  return (
    <PopMenu label="Save" width={280} align="right" button={b => (
      <Tip text="Save"><button ref={b.ref} onClick={b.onClick} aria-expanded={b.open} aria-label="Save" className={`icon-btn ${mine.length ? '!text-ochre-700' : ''}`}><Bookmark size={16} fill={mine.length ? 'currentColor' : 'none'} /></button></Tip>
    )}>
      {() => (
        <div>
          <div className="pop-title">Save</div>
          <Row id="lesson" icon={<Star size={16} fill={lesson ? 'currentColor' : 'none'} />} label="Lesson" on={!!lesson} bm={lesson} onToggle={() => { const on = toggleLesson(sid, k); say(on ? 'Lesson saved.' : 'Removed.') }} />
          <Row id="page" icon={<FileText size={16} />} label={PAGE_LABEL[page] ?? 'Page'} on={!!pageMark} bm={pageMark} onToggle={() => { const on = toggleMark(sid, { kind: 'page', k, page }); say(on ? 'Page saved.' : 'Removed.') }} />
          {page === 'watch' && <Row id="moment" icon={<Play size={16} />} label={fmtClock(t)} on={!!moment} bm={moment} onToggle={() => { const on = toggleMark(sid, { kind: 'moment', k, page: 'watch', t }); say(on ? `Moment ${fmtClock(t)} saved.` : 'Removed.') }} />}
          {page === 'read' && <Row id="passage" icon={<Quote size={16} />} label="Passage" on={false} disabled onToggle={() => {}} tip="Select text in the lesson to save a passage." />}
        </div>
      )}
    </PopMenu>
  )
}
