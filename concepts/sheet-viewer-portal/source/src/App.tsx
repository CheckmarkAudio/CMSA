import { useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Check, Send } from 'lucide-react'
import { useApp } from './store'
import { THEMES, useUI } from './shell/ui-state'
import { useSaved } from './lib/saved'
import { InfoDot } from './shell/Tip'
import { Modal, Avatar } from './components/ui'
import StudentApp from './student/StudentApp'
import TeacherApp from './teacher/TeacherApp'

function InboxModal() {
  const { role, db, viewAs, threads, sendMsg } = useApp()
  const { setModal } = useUI()
  const [sid, setSid] = useState(role === 'student' ? viewAs : 'priya')
  const [t, setT] = useState('')
  const s = db.students.find(x => x.id === sid)!
  const msgs = threads[sid] ?? []
  const me = role === 'student' ? 'student' : 'teacher'
  return (
    <Modal title={role === 'student' ? 'Messages with Gavin' : 'Inbox'} onClose={() => setModal(null)} wide>
      {role === 'teacher' && <div className="mb-3 flex flex-wrap gap-1.5">{db.students.map(x => <button key={x.id} onClick={() => setSid(x.id)} className={`flex items-center gap-1.5 rounded-full border py-0.5 pl-0.5 pr-2.5 text-xs font-semibold ${sid === x.id ? 'border-moss-500 bg-moss-100' : 'border-line bg-paper text-muted'}`}><Avatar s={x} size={20} />{x.first}</button>)}</div>}
      <div className="max-h-[50vh] space-y-2 overflow-y-auto rounded-lg border border-line bg-canvas/60 p-3">
        {msgs.map(m => <div key={m.id} className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${m.from === me ? 'ml-auto bg-moss-100' : 'bg-paper border border-line'}`}><div>{m.text}</div><div className="mt-0.5 text-[11px] text-quiet">{m.from === 'teacher' ? 'Gavin' : s.first} · {m.at}</div></div>)}
        {!msgs.length && <p className="text-center text-sm text-muted">No messages yet.</p>}
      </div>
      <div className="mt-3 flex gap-2"><input className="input" placeholder="Write a message" value={t} onChange={e => setT(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && t.trim()) { sendMsg(sid, me, t.trim()); setT('') } }} /><button className="btn-primary" onClick={() => { if (t.trim()) { sendMsg(sid, me, t.trim()); setT('') } }}><Send size={15} />Send</button></div>
      <p className="mt-2 text-xs text-quiet">Sample. Nothing is sent.</p>
    </Modal>
  )
}
function SettingsModal() {
  const { db, viewAs, setViewAs, reset, say } = useApp()
  const { setModal, theme, setTheme } = useUI()
  const { resetSaved } = useSaved()
  return (
    <Modal title="Settings" onClose={() => setModal(null)}>
      <div className="label flex items-center gap-1.5">Theme<InfoDot text="Your choice is kept on this device." /></div>
      <div className="mt-2 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Theme">
        {THEMES.map(x => (
          <button key={x.id} role="radio" aria-checked={theme === x.id} onClick={() => setTheme(x.id)} className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left text-sm font-semibold ${theme === x.id ? 'border-moss-500 bg-moss-50 ring-1 ring-moss-500' : 'border-line bg-paper hover:bg-moss-50'}`}>
            <span className="flex overflow-hidden rounded-md border border-line">{x.sw.map(c => <span key={c} className="h-7 w-4" style={{ background: c }} />)}</span>
            <span className="flex-1">{x.name}</span>{theme === x.id && <Check size={15} />}
          </button>
        ))}
      </div>
      <div className="mt-5 label">View as</div>
      <div className="mt-2 flex flex-wrap gap-1.5">{db.students.map(x => <button key={x.id} onClick={() => setViewAs(x.id)} className={`flex items-center gap-1.5 rounded-full border py-0.5 pl-0.5 pr-2.5 text-xs font-semibold ${viewAs === x.id ? 'border-moss-500 bg-moss-100' : 'border-line bg-paper text-muted'}`}><Avatar s={x} size={20} />{x.first}</button>)}</div>
      <div className="mt-5 flex flex-wrap gap-2"><button className="btn-ghost" onClick={reset}>Reset sample</button><button className="btn-ghost" onClick={() => { resetSaved(); say('Saved items reset.') }}>Reset saved</button></div>
    </Modal>
  )
}
function AboutModal() {
  const { setModal } = useUI()
  return (
    <Modal title="About" onClose={() => setModal(null)}>
      <div className="space-y-2 text-sm">
        <p>The whole portal in the format of the <b>Checkmark Sheet Music Viewer</b>: sidebar, library, reader.</p>
        <p>Each lesson is a score: <b>Cover · Watch · Read · Test · Lab · Project</b>. Turn pages with ← →.</p>
        <p>Videos, questions and labs are <b>placeholders</b>. Patch Lab is the live tool.</p>
        <p className="text-xs text-quiet">Concept · Nov 28, 2026 · sample data</p>
      </div>
    </Modal>
  )
}

export default function App() {
  const { toast, setRole } = useApp()
  const { modal, setFocus, setNavOpen } = useUI()
  const loc = useLocation()
  useEffect(() => { setRole(loc.pathname.startsWith('/teacher') ? 'teacher' : 'student'); setNavOpen(false) }, [loc.pathname]) // eslint-disable-line
  useEffect(() => { document.getElementById('reader-scroll')?.scrollTo(0, 0) }, [loc.pathname])
  useEffect(() => { if (!loc.pathname.match(/\/(learn|teacher)\/[^/]+\/[^/]+/)) setFocus(false) }, [loc.pathname]) // eslint-disable-line
  return (
    <>
      <div className="concept-strip"><b>Concept</b> · sample data</div>
      <Routes>
        <Route path="/" element={<Navigate to="/learn" replace />} />
        <Route path="/learn/*" element={<StudentApp />} />
        <Route path="/teacher/*" element={<TeacherApp />} />
        <Route path="*" element={<Navigate to="/learn" replace />} />
      </Routes>
      {modal === 'inbox' && <InboxModal />}
      {modal === 'settings' && <SettingsModal />}
      {modal === 'about' && <AboutModal />}
      {toast && <div role="status" className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-lg border border-ink bg-paper px-4 py-2.5 text-sm font-medium text-ink shadow-pop">{toast}</div>}
    </>
  )
}
