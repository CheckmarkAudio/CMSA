import { ALL_ASSIGNMENTS, CHAPTERS, Level, assignmentById } from './curriculum'
import { addDays, parse, toIso } from '../lib/dates'

export type Attend = 'P' | 'L' | 'A' | 'E'
export interface Note { id: string; date: string; text: string; author: string }
export interface Attempt { n: number; score: number; date: string }
export interface Round {
  round: number; date: string; file: string; reflection?: string; teacherNote?: string
  levels?: Record<string, Level>; comments?: Record<string, string>; returnedOn?: string; feedback?: string
}
export type Status = 'todo' | 'submitted' | 'returned' | 'done'
export interface Progress { status: Status; attempts?: Attempt[]; rounds?: Round[]; resubsLeft?: number; labSteps?: number }
export interface CatchUp { chapter: number; due: string; setOn: string; for: string }
export type StudentStatus = 'active' | 'completed' | 'deferred' | 'withdrawn'

export interface Student {
  id: string; name: string; first: string; initials: string; hue: string
  email: string; phone: string; start: string; status: StudentStatus
  current: number; held?: number; heldDecision?: 'hold' | 'catchup'
  catchUp?: CatchUp; step: 0 | 1 | 2 | 3 | 4
  classesHeld: number; attendance: Record<number, Attend>
  lastVisit: string; interests: string[]; about: string; guardian?: string; dob: string
  notes: Note[]; plan?: string
  deferral?: { from: string; daysUsed: number; reason: string }
  checkIn?: string
}

export type DB = {
  students: Student[]
  progress: Record<string, Record<string, Progress>>
}

// ---------- tiny seeded random so sample data is stable ----------
function rng(seed: number) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }

const att = (held: number, over: Partial<Record<number, Attend>>): Record<number, Attend> => {
  const o: Record<number, Attend> = {}
  for (let i = 1; i <= held; i++) o[i] = over[i] ?? 'P'
  return o
}

export const STUDENTS: Student[] = [
  {
    id: 'jamie', name: 'Jamie Rivera', first: 'Jamie', initials: 'JR', hue: '#78876a', email: 'jamie.rivera@example.com', phone: '(505) 555-0142',
    start: '2026-10-07', status: 'active', current: 4, step: 0, classesHeld: 7, attendance: att(7, { 2: 'L' }), lastVisit: '2026-11-25',
    interests: ['Lo-fi hip hop', 'Drum programming', 'Sampling'], about: 'Bedroom producer making beats on a laptop. Here to learn to finish songs.', dob: '1999-03-14',
    notes: [{ id: 'n1', date: '2026-11-10', author: 'Gavin Hammond', text: 'Great ears. Tends to overthink the kick; encourage trusting first instincts. Very engaged in class.' }],
  },
  {
    id: 'maya', name: 'Maya Okafor', first: 'Maya', initials: 'MO', hue: '#a25a43', email: 'maya.okafor@example.com', phone: '(505) 555-0188',
    start: '2026-09-16', status: 'active', current: 5, held: 6, step: 2, classesHeld: 10, attendance: att(10, { 4: 'A', 9: 'A' }), lastVisit: '2026-11-19',
    interests: ['R&B', 'Vocal production', 'Songwriting'], about: 'Singer-songwriter learning to produce her own records.', dob: '1996-07-02',
    checkIn: '2026-11-30',
    notes: [{ id: 'n2', date: '2026-11-18', author: 'Gavin Hammond', text: 'Missed two classes (work schedule changed). Wants to catch up; talked after class. Bassline project is half done.' }],
  },
  {
    id: 'theo', name: 'Theo Lindgren', first: 'Theo', initials: 'TL', hue: '#5f7280', email: 'theo.lindgren@example.com', phone: '(505) 555-0107',
    start: '2026-09-02', status: 'active', current: 6, held: 7, heldDecision: 'catchup', step: 3, classesHeld: 12, attendance: att(12, { 3: 'A', 5: 'L', 7: 'A', 11: 'A' }), lastVisit: '2026-11-14',
    interests: ['Electronic', 'Synth design', 'Film scoring'], about: 'Works nights; wants to score short films.', dob: '1994-11-21',
    catchUp: { chapter: 6, due: '2026-12-01', setOn: '2026-11-17', for: 'Full Song Arrangement' },
    plan: 'Written plan (Nov 12): finish the Chapter 6 arrangement by Dec 1, attend every class, and check in with Gavin after each class. Chapter 7 stays held until the plan is done. If the plan is not met by Dec 1, the next step is a deferral or withdrawal decision.',
    notes: [
      { id: 'n3', date: '2026-11-12', author: 'Gavin Hammond', text: 'Probation meeting held. Theo agreed to the written plan. New night-shift schedule is the main cause. Admin notified.' },
      { id: 'n4', date: '2026-10-29', author: 'Gavin Hammond', text: 'Check-in. Talented, but hasn’t opened the portal in a week. Offered a Saturday catch-up session.' },
    ],
  },
  {
    id: 'priya', name: 'Priya Nair', first: 'Priya', initials: 'PN', hue: '#bf9638', email: 'priya.nair@example.com', phone: '(505) 555-0163',
    start: '2026-09-09', status: 'active', current: 6, step: 0, classesHeld: 11, attendance: att(11, {}), lastVisit: '2026-11-24',
    interests: ['Pop', 'Arrangement', 'Mixing'], about: 'Piano teacher moving into music production.', dob: '1991-01-09',
    notes: [{ id: 'n5', date: '2026-11-04', author: 'Gavin Hammond', text: 'Setting the bar for the cohort. Could pair with Dante for peer feedback on the wall.' }],
  },
  {
    id: 'dante', name: 'Dante Whitfield', first: 'Dante', initials: 'DW', hue: '#7d8c68', email: 'dante.whitfield@example.com', phone: '(505) 555-0121',
    start: '2026-09-30', status: 'active', current: 5, step: 1, classesHeld: 8, attendance: att(8, { 6: 'A' }), lastVisit: '2026-11-25',
    interests: ['Trap', 'Beatmaking', 'Rap vocals'], about: 'Self-taught rapper learning the production side.', dob: '2002-05-30',
    notes: [{ id: 'n6', date: '2026-11-20', author: 'Gavin Hammond', text: 'Rhythm quiz took five tries. Concepts of swing and subdivisions aren’t landing yet. Plan a 15-minute walkthrough at the start of the next class.' }],
  },
  {
    id: 'wren', name: 'Wren Calloway', first: 'Wren', initials: 'WC', hue: '#8f9b7d', email: 'wren.calloway@example.com', phone: '(505) 555-0199',
    start: '2026-08-26', status: 'deferred', current: 5, step: 4, classesHeld: 8, attendance: att(8, {}), lastVisit: '2026-10-20',
    interests: ['Ambient', 'Field recording', 'Sound design'], about: 'Sound designer for indie games.', dob: '1998-09-12',
    deferral: { from: '2026-10-21', daysUsed: 35, reason: 'Family leave, requested by the student' },
    notes: [{ id: 'n7', date: '2026-10-21', author: 'Gavin Hammond', text: 'Formal deferral approved. Place held. Resumes at the start of Chapter 5. Calendar shifts by days away.' }],
  },
]

// ---------- progress generator ----------
const FEEDBACK: Record<string, string> = {
  '1': 'Your reference breakdown is clear and the blueprint locators line up with the song. Nice work.',
  '2': 'The kit sounds like one instrument now. The kick and snare sit well together.',
  '3': 'Strong patches. The lead has real character. Keep trusting your ears on the filter.',
  '4': 'Good velocity variation. The swing feels natural and the fills match the energy of each section.',
  '5': 'The bass locks with the kick. The motif in the melody is memorable.',
  '6': 'Clear contrast between sections. The drop hits because the pre-chorus pulls back.',
}
const pick = (a: string[], r: () => number) => a[Math.floor(r() * a.length)]

export function buildProgress(s: Student, idx: number): Record<string, Progress> {
  const r = rng(idx * 7919 + 11)
  const out: Record<string, Progress> = {}
  const open = (k: number) => addDays(parse(s.start), (k - 1) * 14)
  for (const a of ALL_ASSIGNMENTS) {
    const done = a.k < s.current
    const date = (off: number) => toIso(addDays(open(a.k), off))
    if (!done) { out[a.id] = { status: 'todo' }; continue }
    if (a.kind === 'quiz') {
      const first = Math.round(74 + r() * 20)
      out[a.id] = { status: 'done', attempts: r() > 0.7 ? [{ n: 1, score: first - 12, date: date(5) }, { n: 2, score: Math.min(100, first + 4), date: date(6) }] : [{ n: 1, score: Math.min(100, first + 6), date: date(5) }] }
    } else if (a.kind === 'walkthrough') {
      out[a.id] = { status: 'done', labSteps: 6 }
    } else {
      const levels: Record<string, Level> = {}
      const comments: Record<string, string> = {}
      for (const id of a.objectiveIds) {
        levels[id] = s.id === 'priya' ? (r() > 0.25 ? 'Exceeds' : 'Meets') : (r() > 0.85 ? 'Exceeds' : 'Meets')
      }
      out[a.id] = {
        status: 'done', resubsLeft: 2,
        rounds: [{ round: 1, date: date(12), file: `${s.first}_${a.title.split(' ')[0]}_v1.zip`, reflection: 'I was going for a warm, spacious feel. Next time I’d spend longer on the low end.', levels, comments, returnedOn: date(15), feedback: FEEDBACK[String(((a.k - 1) % 8) + 1)] ?? 'Thoughtful work with clear intention. Well done.' }],
      }
    }
  }
  // ---------- hand-tuned stories ----------
  const set = (id: string, p: Progress) => { out[id] = p }
  if (s.id === 'jamie') {
    set('q-4', { status: 'done', attempts: [{ n: 1, score: 82, date: '2026-11-21' }, { n: 2, score: 94, date: '2026-11-23' }] })
    set('w-4', { status: 'todo', labSteps: 3 })
    set('p-4', { status: 'todo' })
    const p3 = out['p-3']
    p3.status = 'returned'; p3.resubsLeft = 2
    p3.rounds = [{ round: 1, date: '2026-11-16', file: 'Jamie_SoundPalette_v1.zip', reflection: 'I wanted gritty textures for a lo-fi sound. I’d change the FX patch because it’s too close to the lead.',
      levels: { '1.3.1': 'Meets', '1.3.2': 'Not yet', '1.3.3': 'Meets', '1.3.4': 'Meets', '1.C': 'Exceeds' },
      comments: { '1.3.2': 'Bass and lead are great. The effect patch sits in the same range as the lead; try an octave lower or a noisier source.', '1.C': 'Clearly thoughtful. The reflection shows you listened to your own work.' },
      returnedOn: '2026-11-17', feedback: 'Love the textures. One patch to rework, the FX sound, then this is done. Take your time with it.' }]
  }
  if (s.id === 'priya') {
    set('q-6', { status: 'done', attempts: [{ n: 1, score: 100, date: '2026-11-21' }] })
    set('w-6', { status: 'done', labSteps: 6 })
    set('p-6', { status: 'submitted', resubsLeft: 2, rounds: [{ round: 1, date: '2026-11-24', file: 'Priya_FullArrangement_v1.zip + Priya_Arrangement_Bounce.wav', reflection: 'I was going for a big, emotional last chorus that grows out of a stripped-back bridge. I would change the pre-chorus; it feels a little busy next to the bridge.' }] })
  }
  if (s.id === 'maya') {
    set('q-5', { status: 'done', attempts: [{ n: 1, score: 76, date: '2026-11-17' }, { n: 2, score: 88, date: '2026-11-18' }] })
    set('w-5', { status: 'todo', labSteps: 2 })
    set('p-5', { status: 'todo' })
  }
  if (s.id === 'theo') {
    set('q-6', { status: 'done', attempts: [{ n: 1, score: 70, date: '2026-11-12' }, { n: 2, score: 85, date: '2026-11-13' }] })
    set('w-6', { status: 'todo' })
    set('p-6', { status: 'todo' })
  }
  if (s.id === 'dante') {
    set('q-5', { status: 'todo' }); set('w-5', { status: 'todo' }); set('p-5', { status: 'todo' })
    set('q-4', { status: 'done', attempts: [
      { n: 1, score: 52, date: '2026-11-12' }, { n: 2, score: 61, date: '2026-11-13' }, { n: 3, score: 68, date: '2026-11-15' }, { n: 4, score: 74, date: '2026-11-17' }, { n: 5, score: 88, date: '2026-11-19' }] })
    set('q-3', { status: 'done', attempts: [{ n: 1, score: 64, date: '2026-10-28' }, { n: 2, score: 72, date: '2026-10-29' }, { n: 3, score: 83, date: '2026-10-31' }] })
    set('p-4', { status: 'submitted', resubsLeft: 1, rounds: [
      { round: 1, date: '2026-11-14', file: 'Dante_DrumPatterns_v1.zip', reflection: 'I wanted a hard trap beat with hats rolling. I’d fix the swing.',
        levels: { '1.4.1': 'Not yet', '1.4.2': 'Meets', '1.4.3': 'Meets', '1.C': 'Meets' },
        comments: { '1.4.1': 'Patterns are tight but every hit is the same velocity, so it sounds mechanical. Try varying the hat velocities.' },
        returnedOn: '2026-11-16', feedback: 'Good section variations. Fix the velocity so it breathes, then resubmit.' },
      { round: 2, date: '2026-11-23', file: 'Dante_DrumPatterns_v2.zip', reflection: 'I drew in velocity on the hats and added ghost notes on the snare. It feels more alive. I’m still not sure about the swing amount on the verse.' },
    ] })
  }
  if (s.id === 'wren') { /* paused at start of ch 5 */ out['q-5'] = { status: 'todo' } }
  return out
}

export const buildDB = (): DB => ({
  students: STUDENTS.map(s => structuredClone(s)),
  progress: Object.fromEntries(STUDENTS.map((s, i) => [s.id, buildProgress(s, i)])),
})
export { CHAPTERS, assignmentById }
