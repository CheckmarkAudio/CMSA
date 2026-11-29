import disc_1 from './assets/art/disc-1.png'
import disc_4 from './assets/art/disc-4.png'
import guitar_8 from './assets/art/guitar-8.png'
import headset_1 from './assets/art/headset-1.png'
import headset_7 from './assets/art/headset-7.png'
import headset_8 from './assets/art/headset-8.png'
import mic_1 from './assets/art/mic-1.png'
import mic_2 from './assets/art/mic-2.png'
import mic_6 from './assets/art/mic-6.png'
import mic_9 from './assets/art/mic-9.png'
import piano_3 from './assets/art/piano-3.png'
import rack_1 from './assets/art/rack-1.png'
import rack_2 from './assets/art/rack-2.png'
import rack_3 from './assets/art/rack-3.png'
import rack_4 from './assets/art/rack-4.png'
import rack_5 from './assets/art/rack-5.png'
import rack_6 from './assets/art/rack-6.png'
import rack_7 from './assets/art/rack-7.png'
import rack_8 from './assets/art/rack-8.png'
import speakers_2 from './assets/art/speakers-2.png'
import speakers_5 from './assets/art/speakers-5.png'
import speakers_9 from './assets/art/speakers-9.png'
import synth_2 from './assets/art/synth-2.png'
import synth_3 from './assets/art/synth-3.png'
import synth_4 from './assets/art/synth-4.png'
import synth_8 from './assets/art/synth-8.png'
import synth_9 from './assets/art/synth-9.png'
import team_headphones_black from './assets/art/team-headphones-black.png'
import not_found_patchbay_cable_gold from './assets/art/not-found-patchbay-cable-gold.png'
import mastering_compact_disc_gold from './assets/art/mastering-compact-disc-gold.png'
import live_recording_guitar_amplifier from './assets/art/live-recording-guitar-amplifier.png'
import mixing_fader_rack_black_gold from './assets/art/mixing-fader-rack-black-gold.png'

/* Clip art from the checkmarkaudio.com repo (flat champagne-gold monoline, drawn with ChatGPT). Shown on dark "plates" like the website's hardware frames.
   See CONCEPT.md > Art for where each image comes from and the style rules. */
const CHAPTER: Record<number, string> = {
  1: headset_1,
  2: synth_9,
  3: synth_4,
  4: synth_3,
  5: piano_3,
  6: rack_4,
  7: synth_2,
  8: disc_4,
  9: rack_1,
  10: mic_2,
  11: mic_9,
  12: guitar_8,
  13: mic_1,
  14: headset_8,
  15: rack_3,
  16: rack_6,
  17: headset_7,
  18: rack_5,
  19: rack_2,
  20: rack_7,
  21: speakers_2,
  22: speakers_9,
  23: disc_1,
  24: speakers_5
}
export const chapterArt = (k: number) => CHAPTER[k]
export const MODULE_ART: Record<number, string> = { 1: synth_8, 2: live_recording_guitar_amplifier, 3: mixing_fader_rack_black_gold }
export const moduleArt = (n: number) => MODULE_ART[n]
export const ART = {
  patchbay: rack_8, headphonesInk: team_headphones_black, reconnect: not_found_patchbay_cable_gold, disc: mastering_compact_disc_gold, mic: mic_6,
}
