export interface Msg { id: string; from: 'student' | 'teacher'; text: string; at: string }
export interface Post { id: string; author: string; text: string; at: string; reported?: boolean; teacher?: boolean; replies: number }
export const TEACHER = { name: 'Gavin Hammond', initials: 'GH', email: 'gavin@example.com' }

export const THREADS: Record<string, Msg[]> = {
  jamie: [
    { id: 'm1', from: 'student', at: 'Nov 17, 6:12 pm', text: 'Quick question on the FX patch: does it have to be a separate synth or can I resample the lead?' },
    { id: 'm2', from: 'teacher', at: 'Nov 17, 7:40 pm', text: 'Resampling is fine, as long as it sounds clearly different from the lead. Try an octave down and add noise. Nice work on the other two!' },
  ],
  maya: [
    { id: 'm3', from: 'teacher', at: 'Nov 18, 5:05 pm', text: 'Hi Maya, I noticed you missed Tuesday. Everything okay? We can set up a catch-up plan whenever you’re ready.' },
    { id: 'm4', from: 'student', at: 'Nov 19, 9:30 am', text: 'Thanks Gavin. My work schedule changed. I can do Saturdays. I’ll finish the bassline by the weekend.' },
  ],
  theo: [
    { id: 'm5', from: 'teacher', at: 'Nov 12, 4:20 pm', text: 'Thanks for meeting today, Theo. Our plan: arrangement done by Dec 1, and a short check-in after each class. I’m in your corner.' },
  ],
  priya: [
    { id: 'm6', from: 'student', at: 'Nov 24, 8:02 pm', text: 'Submitted my arrangement! I’d love your thoughts on the pre-chorus in particular.' },
  ],
  dante: [
    { id: 'm7', from: 'teacher', at: 'Nov 20, 3:15 pm', text: 'Dante, you’ve put real effort into the rhythm quiz. Let’s spend 15 minutes on swing at the start of next class. It’s a tricky idea.' },
  ],
  wren: [
    { id: 'm8', from: 'teacher', at: 'Oct 21, 11:00 am', text: 'Your place is held. You have 180 days in any 12 months. Message me when you’re ready to come back.' },
  ],
}

export const WALL: Post[] = [
  { id: 'w1', author: 'Gavin Hammond', teacher: true, at: 'Nov 23', text: 'Reminder: run Collect All and Save before zipping your Ableton project. Missing samples make me sad.', replies: 3 },
  { id: 'w2', author: 'Priya Nair', at: 'Nov 22', text: 'Anyone else obsessing over the pre-chorus? Sharing a trick: drop the drums for the last 2 bars and it hits so much harder.', replies: 2 },
  { id: 'w3', author: 'Jamie Rivera', at: 'Nov 20', text: 'Found a free tape-saturation plugin that’s great for lo-fi drums. It’s in the Resources tab under Plugins.', replies: 1 },
  { id: 'w4', author: 'Dante Whitfield', at: 'Nov 19', text: 'Swing finally clicked for me after turning my metronome to triplets. Wish I’d tried it sooner.', replies: 4 },
]

export const RESOURCES = {
  Plugins: [
    { name: 'Tape Saturation (free)', note: 'Warm drum bus color. Optional.' },
    { name: 'Free Parametric EQ', note: 'Great for the Module 3 masking labs.' },
    { name: 'Spectrum Analyzer (free)', note: 'See what you hear.' },
  ],
  Gear: [
    { name: 'Dynamic vs. Condenser: what to use', note: 'Studio mic guide for Module 2.' },
    { name: 'Audio interface cheat sheet', note: 'Inputs, gain, phantom power.' },
  ],
  Video: [
    { name: 'Collect All and Save in 90 seconds', note: 'Before you zip a project.' },
    { name: 'Reading a reference track', note: 'Chapter 1 walkthrough.' },
  ],
  Dictionary: [
    { name: 'Proximity effect', note: 'Bass boost as a directional mic gets closer to the source.' },
    { name: 'Gain staging', note: 'Setting levels at every step so nothing clips or gets noisy.' },
    { name: 'Subdivision', note: 'Splitting a beat into smaller equal parts: eighths, sixteenths, triplets.' },
    { name: 'LUFS', note: 'Loudness Units relative to Full Scale. How loud a track feels.' },
  ],
}
