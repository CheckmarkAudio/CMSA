import { Chapter, Objective } from '../data/curriculum'

/* Placeholder lesson media. Gavin records the real videos and writes the real questions.
   Everything here is generated from the chapter's objectives so the layout can be reviewed. */

export interface Segment { id: string; title: string; start: number; len: number; objId?: string }
export interface Line { t: number; text: string }
export interface Question { id: string; objId: string; t: number; stem: string; options: string[]; correct: number }
export interface Media { segments: Segment[]; length: number; transcript: Line[]; questions: Question[] }

export const short = (o: Objective) => {
  const first = o.text.split(/[,:;]| and /)[0].replace(/\.$/, '')
  const words = first.split(' ')
  return words.length > 6 ? words.slice(0, 6).join(' ') + '…' : first
}
export const fmtT = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

const cache = new Map<number, Media>()
export function mediaFor(ch: Chapter): Media {
  const hit = cache.get(ch.k); if (hit) return hit
  let seed = ch.k * 97
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280 }
  const segments: Segment[] = []
  let t = 0
  const push = (id: string, title: string, len: number, objId?: string) => { segments.push({ id, title, start: t, len, objId }); t += len }
  push('intro', 'Welcome', 75)
  ch.objectives.forEach(o => push(o.id, short(o), 150 + Math.round(rnd() * 150), o.id))
  push('wrap', 'Wrap-up & your project', 70)
  const transcript: Line[] = []
  for (const s of segments) {
    if (s.id === 'intro') {
      transcript.push({ t: 0, text: `Welcome to Chapter ${ch.c}: ${ch.title}.` })
      transcript.push({ t: 25, text: `Here is what you’ll be able to do by the end of this lesson.` })
      continue
    }
    if (s.id === 'wrap') {
      transcript.push({ t: s.start, text: 'Let’s recap the key ideas.' })
      transcript.push({ t: s.start + 30, text: `Your project this chapter: ${ch.assignments[2].title}.` })
      continue
    }
    const o = ch.objectives.find(x => x.id === s.objId)!
    transcript.push({ t: s.start, text: o.text })
    transcript.push({ t: s.start + Math.round(s.len * 0.35), text: 'Demo in Ableton, step by step.' })
    transcript.push({ t: s.start + Math.round(s.len * 0.7), text: 'What to listen for, and a common mistake to avoid.' })
  }
  const questions: Question[] = segments.filter(s => s.objId).map((s, i) => ({
    id: `${ch.k}-q${i + 1}`, objId: s.objId!, t: s.start + s.len - 5,
    stem: `Check: ${short(ch.objectives.find(o => o.id === s.objId)!)}`,
    options: ['Answer A', 'Answer B', 'Answer C'], correct: 0,
  }))
  const m = { segments, length: t, transcript, questions }
  cache.set(ch.k, m)
  return m
}
