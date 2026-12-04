// Sequence 5, THE COMET: a name and an event for every sound. No sound is made here and no sound file is in git. The names are the sound helper's (its list 2, sha256 1bdddac0); it reads each frame from the take by the event's name.
// `on`: the take's event the sound hangs on; `plus`: frames after it (a named number); `to` and `toPlus`: where a sound that lasts ends. `follows`: the sound follows his speed; `fades`: the event from which a lasting sound falls away.
import { EV, type Take } from './s05-shape'

// Named numbers, in frames.
export const C = { hush: 12 }

export interface Cue { sound: string; on: string; plus?: number; to?: string; toPlus?: number; follows?: 'speed'; fades?: string }
export const CUES: Cue[] = [
  // The bed of his fire runs through from sequence 4; here it is at its full level, fiercer than at any time before.
  { sound: 'roar-full', on: EV.in },
  { sound: 'glass-break', on: EV.smash },
  { sound: 'relay-clunk', on: EV.smash },
  { sound: 'wind', on: EV.cutSide, to: EV.blow },
  { sound: 'relay-clunk', on: EV.office },
  // The one true silence: wind only, from `hush` frames before the top of the arc to `hush` after it.
  { sound: 'true-silence', on: EV.top, plus: -C.hush, to: EV.top, toPlus: C.hush },
  { sound: 'relay-clunk', on: EV.corporate },
  { sound: 'roar-return', on: EV.corporate },
  // Six frames of air before the door.
  { sound: 'gap-of-air', on: EV.air, to: EV.blow },
  { sound: 'comet-blow', on: EV.blow },
  { sound: 'door-rattle-torn', on: EV.blow, to: EV.torn },
  { sound: 'steel-and-glass', on: EV.torn },
  { sound: 'steel-and-glass', on: EV.doorsIn },
  // The whole machine paying out at once; from `tube.in` it falls away behind him.
  { sound: 'payout', on: EV.window, to: EV.cutRide, fades: EV.tubeIn },
  { sound: 'roll-tube', on: EV.cutRide, to: EV.cutPage, follows: 'speed' },
  { sound: 'fire-hiss', on: EV.cutRide },
  // The bowl is today's own frames (ruling R3); its sounds hang on events read from today's path in the bowl (lens notes 2, point 14).
  { sound: 'bowl-roll', on: EV.bowlIn, to: EV.rest, follows: 'speed' },
  { sound: 'flop', on: EV.rest },
  { sound: 'cooling-ticks', on: EV.rest, to: EV.end }
]

// The cues with their frames, read off the take.
export const cuesOf = (take: Take): { sound: string; from: number; to: number; follows?: 'speed' }[] =>
  CUES.map((c) => {
    const from = take.frameOf(c.on) + (c.plus ?? 0)
    return { sound: c.sound, from, to: c.to ? take.frameOf(c.to) + (c.toPlus ?? 0) : from, ...(c.follows ? { follows: c.follows } : {}) }
  })
