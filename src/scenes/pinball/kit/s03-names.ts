// PINBALL SCENE, sequence 3 FIRED: THE ONE TABLE OF NAMES of the sequence (the director's ruling R4), by pin_s03. A kit file of the sequence's own.
// THE TAKE IS THE CLOCK: no frame is typed in sequence 3. Every frame is asked of the take by name through this file.
// Each event has the name the take is to give it. Until the take holds that name, the event stands as A NAME THE TAKE HAS PLUS A NAMED LENGTH
// (STANDIN below): a stand-in at the choreography's targets, gone the minute the pinball builder's take holds the name. When his list gives other
// names, the left column here is the one edit.
import { FPS, at as takeAt, has } from '../clock'

// The stand-in lengths, in frames, from the choreography (second sending) and the director's rulings: each counted from a name the take has.
const STANDIN = {
  thump: FPS / 6, // the two thumps from inside fall this long and twice this long after the slam (ruling R6)
  held: FPS / 2, // the firehouse holds him half a second before the bang
  toSling: FPS, // the hazard slingshot strikes on the half second, one second after the slam
  slowBegin: -(FPS * 6) / 5, // the film begins to slow this long before his click
  slowFull: -(FPS * 9) / 10, // and is at a tenth from here
  land: -(FPS * 4) / 5 // he drops onto the dead flipper this long before his click
}
// What the sequence calls it: [the take's own name for it, a name the take has today, the stand-in length from that name].
export const EVENTS = {
  slam: ['firehouse-slam', 's03', 0], // he is in the firehouse and its door slams: the first frame of sequence 3
  thump1: ['firehouse-thump-1', 's03', STANDIN.thump], // the first thump from inside
  thump2: ['firehouse-thump-2', 's03', 2 * STANDIN.thump], // the second
  kick: ['firehouse-kick', 's03', STANDIN.held], // BANG: the house kicks him out, on fire
  cut2: ['shot-3.2', 'shot-3.2', 0], // the cut to the side view; lens notes 2 move it to a few frames after the kick (the pinball builder's to move)
  sling: ['sling-hazard', 's03', STANDIN.toSling], // the hazard slingshot cracks him on, inside shot 3.2, on the half second
  loans: ['loans-blow', 'shot-3.3', 0], // he strikes Student Loans, which rocks
  cut3: ['shot-3.3', 'shot-3.3', 0], // the cut to the view at the right Street flipper, on the Student Loans blow
  slowBegin: ['slow-begin', 'click-save', STANDIN.slowBegin], // the film begins to slow, he still in the air
  slowFull: ['slow-full', 'click-save', STANDIN.slowFull], // the film runs at a tenth from here
  land: ['save-land', 'click-save', STANDIN.land], // he drops onto the dead right Street flipper; it sags
  click: ['click-save', 'click-save', 0], // his click: the flipper snaps; the film is at full speed from this frame
  out: ['s04', 's04', 0] // the first frame of sequence 4
} as const
export type EventId = keyof typeof EVENTS
/** The name of the take an event stands on today, and whether that is the event's own name or a stand-in. */
export const nameOf = (e: EventId): { name: string; own: boolean } => (has(EVENTS[e][0]) ? { name: EVENTS[e][0], own: true } : { name: EVENTS[e][1], own: EVENTS[e][2] === 0 && EVENTS[e][0] === EVENTS[e][1] })
/** The frame of one of the sequence's events, from the take. */
export const at = (e: EventId): number => (has(EVENTS[e][0]) ? takeAt(EVENTS[e][0]) : takeAt(EVENTS[e][1]) + EVENTS[e][2])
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
