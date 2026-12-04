// PINBALL SCENE, sequence 3 FIRED: THE ONE TABLE OF NAMES of the sequence (the director's ruling R4), by pin_s03. A kit file of the sequence's own.
// THE TAKE IS THE CLOCK: no frame is typed in sequence 3. Every frame is asked of the take by name through this file. Left: what the sequence calls
// an event. Right: its name in the pinball builder's one list (pinball-event-names-1, 2:07 AM MT December 4). A name that changes is one edit here.
import { at as takeAt } from '../clock'

export const EVENTS = {
  cutIn: 'shot3.1', // the cut to the square-on view, a few frames before the slam; it lies in sequence 2
  slam: 'houseSlam', // he is in the firehouse and its door slams: the first frame of sequence 3
  thump1: 'houseThump.1', // the first thump from inside (ruling R6)
  thump2: 'houseThump.2', // the second
  kick: 'houseKick', // BANG: the house kicks him out, on fire
  cut2: 'shot3.2', // the cut to the side view, a few frames after the kick as he fills the frame (lens notes 2, point 2)
  sling: 'slingHazard', // the hazard slingshot cracks him on, inside shot 3.2
  loans: 'loansBlow', // he strikes Student Loans, which rocks
  cut3: 'shot3.3', // the cut to the view at the right Street flipper, on the Student Loans blow
  slowBegin: 'slowBegin', // the film begins to slow, he still in the air
  slowFull: 'slowFull', // the film runs at a tenth from here
  land: 'try3Land', // he drops onto the dead right Street flipper; it sags
  click: 'click1', // his click: the flipper snaps; the film is at full speed from this frame
  out: 's04' // the first frame of sequence 4
} as const
export type EventId = keyof typeof EVENTS
/** The frame of one of the sequence's events, from the take. */
export const at = (e: EventId): number => takeAt(EVENTS[e])
/** Frames since an event (negative before it). */
export const since = (n: number, e: EventId): number => n - at(e)
/** True from the frame of `from` up to, not with, the frame of `until`. */
export const within = (n: number, from: EventId, until: EventId): boolean => n >= at(from) && n < at(until)
/** 0 at or before `from`, 1 at or after `until`, straight between. */
export const ramp = (n: number, from: EventId, until: EventId): number => {
  const a = at(from), b = at(until)
  return b <= a ? (n >= a ? 1 : 0) : Math.min(1, Math.max(0, (n - a) / (b - a)))
}
/** 1 on the frame of an event, falling straight to 0 over `over` frames; 0 before it. */
export const fall = (age: number, over: number): number => (age < 0 ? 0 : Math.max(0, 1 - age / over))

// THE ONE SEAM TO THE BALL'S PATH: every layer of sequence 3 reads the ball, the slowed clock and the flippers' angles through this line. Today it
// points at a stand-in (s03-standin.ts: straight lines between the places of the events); when the pinball builder's kit/path.ts holds sequence 3
// it points there and the stand-in is deleted.
export { ballAt, rateAt, timeAt, trackAt } from './s03-standin'
