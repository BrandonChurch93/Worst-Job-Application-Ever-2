// Sequence 5, THE COMET: a name and an event for every sound. No sound is made here and no sound file is in git. The names are the sound helper's (its list 4, sha256 635064ea); it reads each frame from the take by the event's name.
// `on`: the take's event the sound hangs on; `plus`: frames after it (a named number); `to` and `toPlus`: where a sound that lasts ends. `follows`: the sound follows his speed; `fades`: the event from which a lasting sound falls away.
import { EV, type Take } from './s05-shape'


export interface Cue { sound: string; on: string; plus?: number; to?: string; toPlus?: number; follows?: 'speed'; fades?: string }
export const CUES: Cue[] = [
  // The bed of his fire runs through from sequence 4; here it is at its full level, fiercer than at any time before.
  { sound: 'roar-full', on: EV.in, to: EV.cutRide, follows: 'speed' },
  // The Street's relay clunk comes back on its burst, low, under the ramp's blow (ruling T62, C5). The ramp's own blow is the sound helper's to name.
  { sound: 'relay-clunk', on: EV.street },
  { sound: 'wind', on: EV.cutSide, to: EV.blow },
  { sound: 'relay-clunk', on: EV.office },
  // No cut to silence (rulings 2, T22 a): the roar grows quieter and duller by its own law as he slows to the top, and comes back as he dives.
  { sound: 'relay-clunk', on: EV.corporate },
  // No thinning and no air before the blow: he goes into the door at full roar (rulings 3, point 6).
  { sound: 'comet-blow', on: EV.blow },
  { sound: 'door-rattle-torn', on: EV.blow, to: EV.torn },
  { sound: 'steel-and-glass', on: EV.torn },
  { sound: 'steel-and-glass', on: EV.doorsIn },
  // The whole machine paying out at once, with him inside it.
  { sound: 'payout', on: EV.window, to: EV.cutRide },
  // The ride out in today's own outlet pipe (shot 5.6).
  { sound: 'roll-tube', on: EV.cutRide, to: EV.cutPage, follows: 'speed' },
  { sound: 'glass-rattle', on: EV.cutRide },
  { sound: 'fire-hiss', on: EV.cutRide }
  // From `out` on the sound is today's own, as the pictures are (rulings 3, point 14 b): no cue of this sequence lies after it.
]

// The cues with their frames, read off the take.
export const cuesOf = (take: Take): { sound: string; from: number; to: number; follows?: 'speed' }[] =>
  CUES.map((c) => {
    const from = take.frameOf(c.on) + (c.plus ?? 0)
    return { sound: c.sound, from, to: c.to ? take.frameOf(c.to) + (c.toPlus ?? 0) : from, ...(c.follows ? { follows: c.follows } : {}) }
  })
