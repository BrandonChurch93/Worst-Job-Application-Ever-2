// PINBALL SCENE, sequence 3 FIRED (shots 3.1 to 3.3), the cues layer, by pin_s03. A name and an event of the take for every sound; no sound is made here.
// THE TAKE IS THE CLOCK: no frame is typed in this folder. Every frame is read from the take by name, and a beat of my own is a name plus a named number.
// THE ONE SEAM TO THE TAKE: every layer of this folder reads the take through these two lines. Today they point at a stand-in of the take's fixed
// shape (standin-take.ts, straight lines, target frames); when the pinball builder's take.ts holds sequence 3 they point at '../take' and the
// stand-in is deleted. Nothing else in the folder changes but the names in EVENTS.
import { frameOf } from './standin-take'
export { ballAt, frameOf, namesOf, rateAt, timeAt, trackAt } from './standin-take'

// THE ONE TABLE OF NAMES of this folder (the director's ruling R4): the take's name for each event sequence 3 reads. When the pinball builder's list
// gives the names that stand, this table is the one edit. Left: what the folder calls it. Right: the take's name.
export const EVENTS = {
  cutIn: 'shot3.1', // the cut to the square-on view, about 8 frames before the slam (lens note 4); it lies in sequence 2
  slam: 'firehouseSlam', // he is in the firehouse and its door slams: the first frame of sequence 3
  thump1: 'firehouseThump1', // the first thump from inside (ruling R6)
  thump2: 'firehouseThump2', // the second
  kick: 'firehouseKick', // BANG: the house kicks him out, on fire
  cut2: 'shot3.2', // the cut to the side view, a few frames after the kick as he fills the frame (lens notes 2, point 2)
  sling: 'slingHazard', // the hazard slingshot cracks him on, inside shot 3.2, on the half second
  loans: 'loansBlow', // he strikes Student Loans, which rocks
  cut3: 'shot3.3', // the cut to the view at the right Street flipper, on the Student Loans blow
  slowBegin: 'slowBegin', // the film begins to slow, he still in the air
  slowFull: 'slowFull', // the film runs at a tenth from here
  land: 'try3Land', // he drops onto the dead right Street flipper; it sags
  click: 'click1', // his click: the flipper snaps; the film is at full speed from this frame
  out: 'seq4' // the first frame of sequence 4
} as const
export type EventId = keyof typeof EVENTS
/** The frame of one of the sequence's events, from the take. */
export const at = (e: EventId): number => frameOf(EVENTS[e])
/** Frames since an event (negative before it). */
export const since = (n: number, e: EventId): number => n - at(e)
/** True from the frame of `from` up to, not with, the frame of `until`. */
export const within = (n: number, from: EventId, until: EventId): boolean => n >= at(from) && n < at(until)
/** 0 at or before `from`, 1 at or after `until`, straight between. */
export const ramp = (n: number, from: EventId, until: EventId): number => {
  const a = at(from), b = at(until)
  return b <= a ? (n >= a ? 1 : 0) : Math.min(1, Math.max(0, (n - a) / (b - a)))
}

// A sound: its name from the sound helper's ONE list (PINBALL-SOUND-NAMES-1, 1:58 AM MT December 4), the event it hangs on, and, where it lasts,
// the event it ends on. The slowing of shot 3.3 has no row: roll and fire-roar bend on the take's rateAt(n) frame by frame (ruling R8), and nothing
// sounds when he lands on the dead flipper (ruling R7).
// `follows`: what it bends with while it sounds. `duck`: everything else drops under it on its frame.
export interface Cue { name: string; on: EventId; until?: EventId; follows?: 'speed'; duck?: boolean; note?: string }
export const cues: readonly Cue[] = [
  { name: 'firehouse-slam', on: 'slam' },
  { name: 'firehouse-bell', on: 'slam', note: 'struck twice at the slam: the only bell of the scene' },
  { name: 'spring-wind', on: 'slam', until: 'kick' },
  { name: 'house-thump', on: 'thump1' },
  { name: 'house-thump', on: 'thump2' },
  { name: 'firehouse-bang', on: 'kick', note: 'the hardest blow so far' },
  { name: 'fire-whoomph', on: 'kick' },
  { name: 'fire-roar', on: 'kick', follows: 'speed', note: 'starts here and goes on past the sequence' },
  { name: 'roll', on: 'kick', follows: 'speed', note: 'his roll takes up again' },
  { name: 'sling-crack', on: 'sling' },
  { name: 'loans-blow', on: 'loans', note: 'duller than the first' },
  { name: 'click', on: 'click', duck: true, note: '24 thousandths of a second' },
  { name: 'flipper-crack', on: 'click', note: 'straight after the click: the first flipper sound of the scene' }
]
/** The cues with their frames, in order: what the scene's list of sounds takes. */
export const cueFrames = (): { frame: number; until?: number; name: string; at: string }[] =>
  cues.map((c) => ({ frame: at(c.on), ...(c.until ? { until: at(c.until) } : {}), name: c.name, at: EVENTS[c.on] })).sort((a, b) => a.frame - b.frame)
