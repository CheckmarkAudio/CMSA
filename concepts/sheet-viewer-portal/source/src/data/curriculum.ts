import raw from './curriculum.json'

export type Level = 'Not yet' | 'Meets' | 'Exceeds'
export type Kind = 'quiz' | 'walkthrough' | 'project'

export interface Objective { id: string; essential: boolean; text: string; care?: boolean }
export interface Assignment {
  id: string; k: number; kind: Kind; title: string; blurb: string
  dueOffset: number            // days after the chapter opens for that student
  fileTypes: string[]; objectiveIds: string[]; final?: boolean
}
export interface ClassInfo { n: number; title: string; blurb: string }
export interface Chapter {
  k: number; m: number; c: number; title: string; phase: string
  objectives: Objective[]; evidence: string; coreLab: string; practiceLabs: string[]
  classes: [ClassInfo, ClassInfo]; assignments: Assignment[]; weeks: string
}
export interface Module { n: number; title: string; short: string; goal: string; final: string; chapters: Chapter[]; care: Objective }

const CORE_LABS: string[][] = [
  ['Sound-Alike Reference Mapper','MIDI vs Audio Lesson','Sound Palette Builder','Drum Programming Grid Lab','Bassline and Kick Relationship Lab','Section Energy Builder','Transition Builder','Beat / Production Template Builder'],
  ['Get It to Recordable Level Lab','Polar Pattern Visualizer','Phase and Multi-Mic Recording Lab','Gain Staging While Recording','Vocal Recording Setup Lab','Takes and Comping Lab','Tracked Audio FX & Automation Lab','Recording Troubleshooting Simulator'],
  ['EQ Band Training Lab','Static Mix Builder','Frequency Masking Lab','Reverb and Delay Space Lab','Reference Track Matching Lab','Mix Problem Diagnosis Game','LUFS and Loudness Meter Lesson','Delivery Package Builder'],
]
const QUIZ = [
  ['Reference Anatomy Quiz','MIDI vs Audio Check','Synth Anatomy Quiz','Subdivisions & Swing Quiz','Key & Chords Quiz','Energy & Arrangement Quiz','Transitions & Automation Quiz','Export Settings Quiz'],
  ['Signal Flow Quiz','Mic Types & Patterns Quiz','Phase & Placement Quiz','Gain Staging Quiz','Vocal Chain Quiz','Comping Workflow Quiz','Tracked FX Quiz','Troubleshooting Quiz'],
  ['Critical Listening Quiz','Balance & Panning Quiz','EQ & Compression Quiz','Reverb & Delay Quiz','Reference Matching Quiz','Mix Diagnosis Quiz','Loudness & Mastering Quiz','Delivery Specs Quiz'],
]
const PROJECT: [string, string[]][][] = [
  [['Reference Breakdown & Song Blueprint',['.zip','.pdf']],['Custom Drum Kit & Sample Library',['.zip','.png']],['Sound Palette & Three Patches',['.zip']],['Drum Patterns for Every Section',['.zip','.wav']],['Chords, Bass & Melody',['.zip','.wav']],['Full Song Arrangement',['.zip','.wav','.mp3']],['Transitions & Automation Pass',['.zip','.wav','.mp3']],['Module 1 Final Project & Template',['.zip','.wav']]],
  [['Signal Flow Diagram & Preamp Clips',['.pdf','.wav']],['Mic Shootout Recordings',['.wav','.pdf']],['Multi-Mic Recording & Phase Check',['.wav','.zip']],['Tracked Instrument Parts',['.zip']],['Vocal Takes',['.zip','.wav']],['Comped Vocals, Before & After',['.zip','.wav']],['FX & Automation on Tracked Audio',['.zip','.wav']],['Module 2 Final: Tracked Song',['.zip','.wav']]],
  [['Pro Mix Listening Analysis',['.pdf']],['Static Mix',['.zip','.wav']],['Masking Fix, Before & After',['.zip','.wav']],['Time-Based FX Mix',['.zip','.wav']],['Mix Plan & Reference Notes',['.pdf']],['Full Song Mix',['.zip','.wav']],['Master & Loudness Report',['.wav','.pdf']],['Delivery Package',['.zip']]],
]
const SHORT = ['Production & Sound Design', 'Recording & Engineering', 'Mixing, Mastering & Delivery']

type RawObj = { id: string; essential: boolean; text: string }
type RawCh = { n: number; title: string; phase: string; objectives: RawObj[]; evidence: string; labs: string[] }
type RawMod = { n: number; title: string; goal: string; final: string; chapters: RawCh[] }

const CARE_TEXT = 'Brings care and intention to the work: listens closely, makes deliberate choices, and revises with purpose instead of rushing to check a box.'

export const MODULES: Module[] = (raw as RawMod[]).map((rm, mi) => {
  const care: Objective = { id: `${rm.n}.C`, essential: true, text: CARE_TEXT, care: true }
  const chapters: Chapter[] = rm.chapters.map((rc, ci) => {
    const k = mi * 8 + ci + 1
    const core = CORE_LABS[mi][ci]
    const coreKey = core.replace(/ (Lab|Lesson)$/, '').toLowerCase()
    const practiceLabs = rc.labs.filter(l => l !== 'None yet.' && l.replace(/ (Lab|Lesson)$/, '').toLowerCase() !== coreKey)
    const objectives = rc.objectives
    const ess = objectives.filter(o => o.essential)
    const [pTitle, pTypes] = PROJECT[mi][ci]
    const last = ci === 7
    const classes: [ClassInfo, ClassInfo] = [
      { n: 2 * k - 1, title: `Class ${2 * k - 1} · Learn & listen`, blurb: `Concepts, listening examples and a live demo for ${rc.title}.` },
      { n: 2 * k, title: `Class ${2 * k} · Build & review`, blurb: 'Hands-on studio time, with Gavin reviewing work in progress.' },
    ]
    const assignments: Assignment[] = [
      { id: `q-${k}`, k, kind: 'quiz', title: QUIZ[mi][ci], blurb: 'Quick check on the key ideas. Graded right away; retake any time for a better score.', dueOffset: 6, fileTypes: [], objectiveIds: ess.slice(-1).map(o => o.id) },
      { id: `w-${k}`, k, kind: 'walkthrough', title: `Core lab: ${core.replace(/ (Lab|Lesson)$/, '')}`, blurb: 'Work through the interactive lab, step by step. Graded right away when every step is complete.', dueOffset: 9, fileTypes: [], objectiveIds: ess.slice(0, 1).map(o => o.id) },
      { id: `p-${k}`, k, kind: 'project', title: pTitle, blurb: `Make it in Ableton and submit. Evidence: ${rc.evidence}`, dueOffset: 13, fileTypes: pTypes, objectiveIds: [...objectives.map(o => o.id), care.id], final: last },
    ]
    const wk = `Weeks ${2 * k - 1}-${2 * k}`
    return { k, m: rm.n, c: rc.n, title: rc.title, phase: rc.phase, objectives, evidence: rc.evidence, coreLab: core.replace(/ (Lab|Lesson)$/, ''), practiceLabs, classes, assignments, weeks: wk }
  })
  return { n: rm.n, title: rm.title, short: SHORT[mi], goal: rm.goal, final: rm.final, chapters, care }
})

export const CHAPTERS: Chapter[] = MODULES.flatMap(m => m.chapters)
export const chapterOf = (k: number) => CHAPTERS[k - 1]
export const moduleOf = (k: number) => MODULES[Math.ceil(k / 8) - 1]
export const ALL_ASSIGNMENTS: Assignment[] = CHAPTERS.flatMap(c => c.assignments)
export const assignmentById = (id: string) => ALL_ASSIGNMENTS.find(a => a.id === id)!
export const objectiveById = (id: string): Objective | undefined => {
  const care = MODULES.find(m => m.care.id === id)?.care
  if (care) return care
  for (const c of CHAPTERS) { const o = c.objectives.find(x => x.id === id); if (o) return o }
}
export const KIND_LABEL: Record<Kind, string> = { quiz: 'Quiz', walkthrough: 'Lab walkthrough', project: 'Creative project' }
export const isConcrete = (a: Assignment) => a.kind !== 'project'
