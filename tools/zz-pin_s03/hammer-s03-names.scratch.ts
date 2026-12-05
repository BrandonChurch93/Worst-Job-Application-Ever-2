// SCRATCH, UNREAD. It would replace src/scenes/pinball/kit/s03-names.ts (md5 8c5b96aa757b3f7bf83047789e06ea65). It is imported by nothing and lies outside src. Below this line the file is the trial as drawn in scratch (md5 e81a8ab1f8d6dd232961368b3122ff6a on my machine): sequence 3's table of names. New: street(), true where the take does not lay the firehouse's slam inside the sequence; the Street's top wall, its blows on him and the steel ball's blow, each read only where the take names it inside the sequence; fireFrom(), the frame his fire counts from, which reads the soft switch flameFromSteel (off where the word is missing). streetBlowsNamed() gives the Street's blows with their names. at() asks the take first: a name the take does not carry reads as the scene's last frame and no read of it throws. On a take that carries every name the frames are as they stood.
// PINBALL SCENE, sequence 3 FIRED: THE ONE TABLE OF NAMES of the sequence (the director's ruling R4), by pin_s03. A kit file of the sequence's own.
// THE TAKE IS THE CLOCK: no frame is typed in sequence 3. Every frame is asked by name through this file. Left: what the sequence calls
// an event. Right: its name in the pinball builder's one list (pinball-event-names-1, 2:07 AM MT December 4). A name that changes is one edit here.
import { at as takeAt, has } from '../clock'
import { leafLands } from './table-parts'
import * as SWITCHES from '../switches'

export const EVENTS = {
  cutIn: 'shot3.1', // the old cut to the square-on view; it lies in sequence 2 and is struck there (ruling T35: one view from the triple kick through the hold)
  slam: 'houseSlam', // the firehouse's door comes shut on him at its mouth: the first frame of sequence 3 (rulings T33 point 4, T35 point 4)
  thump1: 'houseThump.1', // the first thump from inside (ruling R6)
  thump2: 'houseThump.2', // the second
  thump3: 'houseThump.3', // the third, in a take that hammers him (T127 o); asked with hammer() before it is read
  bounce1: 'sillBounce.1', // he strikes the sill under each thump and springs back up (T129 k, s); asked with sill() before any is read
  bounce2: 'sillBounce.2',
  bounce3: 'sillBounce.3',
  squeeze: 'houseOut', // the leaf's third and hardest blow brings him forward out from under it (rulings T41 d, T51)
  kick: 'houseKick', // BANG: the house kicks him out, on fire
  cut2: 'shot3.2', // the cut out of the firehouse, on the kick's own frame: ONE view from here through the click (ruling T34), no cut into shot 3.3
  loans: 'loansBlow', // he strikes Student Loans on the kick's own frame; it does not move (rulings T34 b, T40 point 3)
  sling: 'slingHazard', // the right Street slingshot kicks him up the page (ruling T40)
  wall: 'wallTop', // he strikes the Street's top wall (ruling T40, point 1)
  land: 'try3Land', // he drops onto the dead right Street flipper; it sags
  click: 'click1', // his click: the flipper snaps and bats him away (rulings T92, T94: wallTop to click1 runs at the true pace)
  bank: 'bank.1', // the left Street slingshot's kick, on the last frame of the sequence (ruling T94 c); asked with named() before it is read
  out: 's04' // the first frame of sequence 4
} as const
export type EventId = keyof typeof EVENTS
/** The frame of one of the sequence's events: the take's own, read by its name through the one clock. No frame is typed.
 *  THE TAKE IS ASKED FIRST: a name the take does not carry reads as the scene's own last frame, where a take keeps a name it has retired, so
 *  nothing that hangs on such a name falls inside the sequence and no read of it throws. */
const frameOr = (name: string): number => (has(name) ? takeAt(name) : takeAt('out'))
export const at = (e: EventId): number => frameOr(e === 'wall' && street() && wallOnStreet() ? STREET.wall : EVENTS[e])
/** THE STREET WITHOUT THE FIREHOUSE: true where the take does not lay the house's slam inside this sequence (the name gone,
 *  or retired past the scene's last picture). Then no frame of the sequence is the hold or the kick: he rides the Street, struck by the blows
 *  the take names in it, and the sequence's top wall is the wall the take names here. Every name is asked of the take before it is read. */
export const STREET = { wall: 'wallTop.2', blows: ['policeHit.0', 'signPost', 'signKick', 'signKick.2'], steel: 'steelHit.1' } as const
const inside = (name: string): boolean => has(name) && takeAt(name) >= takeAt('s03') && takeAt(name) < takeAt(EVENTS.out)
export const street = (): boolean => !inside(EVENTS.slam)
const wallOnStreet = (): boolean => inside(STREET.wall)
/** The Street's blows on him before the top wall, in the take's order, and the steel ball's blow on him: each only where the take names it
 *  inside this sequence. */
export const streetBlows = (): number[] => STREET.blows.filter(inside).map((b) => takeAt(b))
export const streetBlowsNamed = (): { name: string; n: number }[] => STREET.blows.filter(inside).map((name) => ({ name, n: takeAt(name) }))
export const steelBlow = (): number | null => (inside(STREET.steel) ? takeAt(STREET.steel) : null)
/** The frame he strikes the sign You're Fired (sequence 4's name signHit), or -1 where the take does not name it: his aim from the click (ruling
 *  T87 i) reads his own place on that frame, the same point in both sequences. */
export const signHitAt = (): number => (has('signHit') ? takeAt('signHit') : -1)
/** True if the take names the event today AND it lies before the sequence's end: a name that has left the take is asked first and never read
 *  (order 698), and a blow the clock gives to the next sequence is not drawn here. */
export const named = (e: EventId): boolean => has(EVENTS[e]) && takeAt(EVENTS[e]) < takeAt(EVENTS.out)
/** The frame his fire counts from: the house's kick; on a take that names the steel ball's blow on him, steelHit.1, and with the soft switch
 *  flameFromSteel on, that blow's frame, asked of the take before it is read. Before it nothing of his fire is called. */
export const fireFrom = (): number => ((SWITCHES as unknown as Record<string, unknown>).flameFromSteel === true && has('steelHit.1') ? takeAt('steelHit.1') : frameOr(EVENTS.kick))
/** True where the take hammers him: three blows of the leaf by name, the first on the leaf's own landing (T127 m, o). A take without the third
 *  name is the hold as it stood, and nothing of the hammer is drawn. */
export const hammer = (): boolean => has(EVENTS.thump3)
/** True where each thump drives him down onto the sill and he springs back: the take names three bounces (T129 k, s). Without them nothing of
 *  the sill is drawn and the hammer is as it stood. */
export const sill = (): boolean => hammer() && has(EVENTS.bounce1) && has(EVENTS.bounce2) && has(EVENTS.bounce3)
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

// THE ONE SEAM TO THE BALL'S PATH: every layer of sequence 3 reads the ball, the slowed clock and the parts' tracks through this file, from the
// pinball builder's kit/path.ts. Span 3 of the take is a path since 3:45 AM MT December 4 (head cd08b882; the firehouse stop in 0cc15d5d); the
// stand-in that stood here (kit/s03-standin.ts) is deleted.
export { ballAt, rateAt, timeAt, trackAt } from './path'
import { rateAt as rate } from './path'
/** THE STAND ON A BLOW (T127 q, T128 l): how many frames the take's clock stands still from an event's own frame on (0 where it does not stand).
 *  Read from the take's clock, so a take without a stand gives 0 and nothing that hangs on it is drawn. */
export const standOf = (e: EventId): number => { let k = 0; while (k < 8 && rate(at(e) + k) === 0) k++; return k }

/** The frame the firehouse's leaf lands on his crown: the parts kit says it (`leafLands()`: the take's own name once the take has one, till then
 * three frames after houseSlam; ruling T70 b). The crown's flash and the lintel's first dust hang on it; never a typed frame. */
export const leafLandAt = (): number => (leafLands() >= 0 ? leafLands() : at('slam'))
