// PINBALL SCENE, sequence 3 FIRED: THE ONE TABLE OF NAMES of the sequence (the director's ruling R4), by pin_s03. A kit file of the sequence's own.
// THE TAKE IS THE CLOCK: no frame is typed in sequence 3. Every frame is asked by name through this file. Left: what the sequence calls
// an event. Right: its name in the pinball builder's one list (pinball-event-names-1, 2:07 AM MT December 4). A name that changes is one edit here.
import { frameOf } from './s03-standin'

export const EVENTS = {
  cutIn: 'shot3.1', // the old cut to the square-on view; it lies in sequence 2 and is struck there (ruling T35: one view from the triple kick through the hold)
  slam: 'houseSlam', // the firehouse's door comes shut on him at its mouth: the first frame of sequence 3 (rulings T33 point 4, T35 point 4)
  thump1: 'houseThump.1', // the first thump from inside (ruling R6)
  thump2: 'houseThump.2', // the second
  kick: 'houseKick', // BANG: the house kicks him out, on fire
  cut2: 'shot3.2', // the cut out of the firehouse, on the kick's own frame: ONE view from here through the click (ruling T34), no cut into shot 3.3
  loans: 'loansBlow', // he strikes Student Loans on the kick's own frame; it does not move (rulings T34 b, T40 point 3)
  sling: 'slingHazard', // the right Street slingshot kicks him up the page (ruling T40)
  slowBegin: 'slowBegin', // the top wall's blow, and on its own frame the film begins to slow (ruling T40, point 4)
  slowFull: 'slowFull', // the film runs at a tenth from here
  land: 'try3Land', // he drops onto the dead right Street flipper; it sags
  click: 'click1', // his click: the flipper snaps; the film is at full speed from this frame
  out: 's04' // the first frame of sequence 4
} as const
export type EventId = keyof typeof EVENTS
/** The frame of one of the sequence's events. TODAY the stand-in's (s03-standin.ts: the take's frames up to the kick, his own speed's after it, so the
 *  sequence ends early and does not crawl over the old targets); the take's own, `takeAt(EVENTS[e])` of ../clock, when its span 3 is measured. */
export const at = (e: EventId): number => frameOf(e)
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

// THE ONE SEAM TO THE BALL'S PATH AND ITS FRAMES: every layer of sequence 3 reads the ball, the slowed clock, the flippers' angles and (above) the
// frames of its events through this file. Today it points at a stand-in (s03-standin.ts: straight lines between the places of the events, at his
// speed); when the pinball builder's kit/path.ts holds sequence 3 it points there, `at` reads the take, and the stand-in is deleted.
export { ballAt, rateAt, timeAt, trackAt } from './s03-standin'
