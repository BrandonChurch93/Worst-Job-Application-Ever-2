// scratch, unread: would replace src/scenes/pinball/kit/s05-cues.ts (md5 f83cef62db1e711fbb9b7f5ca2d446f5); under this line the cue list that leaves out a cue whose names the take does not carry; no drawn layer reads it
// Sequence 5, THE COMET: a name and an event for every sound. No sound is made here and no sound file is in git. The names are the sound helper's (its list 4, sha256 635064ea); it reads each frame from the take by the event's name.
// `on`: the take's event the sound hangs on; `plus`: frames after it (a named number); `to` and `toPlus`: where a sound that lasts ends. `follows`: the sound follows his speed; `fades`: the event from which a lasting sound falls away.
import { EV, type Take } from './s05-shape'
import { spanTake } from './s05-standin-take'

// `or`: a second name for `on`, read where the take does not carry the first (the tower's first window, which a take may name by its number).
export interface Cue { sound: string; on: string; or?: string; plus?: number; to?: string; toPlus?: number; follows?: 'speed'; fades?: string }
// A NAME IS ASKED ONLY IF THE TAKE CARRIES IT: a name the take lacks stands past the span's last frame, and a cue hung on one would lie outside
// the span. Such a cue is left out of the list: no sound hangs on an event that is not in the take.
const FIRST_WINDOW = 'window.1'
const carried = (take: Take, name: string): boolean => take.frameOf(name) <= take.frameOf(EV.cutPage)
const onOf = (take: Take, c: Cue): string => (!carried(take, c.on) && c.or !== undefined && carried(take, c.or) ? c.or : c.on)
const ALL_CUES: Cue[] = [
  // The bed of his fire runs through from sequence 4; here it is at its full level, fiercer than at any time before.
  { sound: 'roar-full', on: EV.in, to: EV.cutRide, follows: 'speed' },
  // The Street's relay clunk comes back on its burst, low, under the ramp's blow. The ramp's own blow is the sound helper's to name.
  { sound: 'relay-clunk', on: EV.street },
  { sound: 'wind', on: EV.cutSide, to: EV.blow },
  { sound: 'relay-clunk', on: EV.office },
  // No cut to silence: the roar grows quieter and duller by its own law as he slows to the top, and comes back as he dives.
  { sound: 'relay-clunk', on: EV.corporate },
  // No thinning and no air before the blow: he goes into the door at full roar.
  { sound: 'comet-blow', on: EV.blow },
  { sound: 'door-rattle-torn', on: EV.blow, to: EV.torn },
  { sound: 'steel-and-glass', on: EV.torn },
  { sound: 'steel-and-glass', on: EV.doorsIn },
  // The whole machine paying out at once, with him inside it.
  { sound: 'payout', on: EV.window, or: FIRST_WINDOW, to: EV.cutRide },
  // The ride out in today's own outlet pipe (shot 5.6).
  { sound: 'roll-tube', on: EV.cutRide, to: EV.cutPage, follows: 'speed' },
  { sound: 'glass-rattle', on: EV.cutRide },
  { sound: 'fire-hiss', on: EV.cutRide }
  // From `out` on the sound is today's own, as the pictures are: no cue of this sequence lies after it.
]
const heard = (take: Take, c: Cue): boolean => carried(take, onOf(take, c)) && (c.to === undefined || carried(take, c.to))
// The cues of the take that carries the span.
export const CUES: Cue[] = ALL_CUES.filter((c) => heard(spanTake, c))

// The cues with their frames, read off the take.
export const cuesOf = (take: Take): { sound: string; from: number; to: number; follows?: 'speed' }[] =>
  ALL_CUES.filter((c) => heard(take, c)).map((c) => {
    const from = take.frameOf(onOf(take, c)) + (c.plus ?? 0)
    return { sound: c.sound, from, to: c.to ? take.frameOf(c.to) + (c.toPlus ?? 0) : from, ...(c.follows ? { follows: c.follows } : {}) }
  })
