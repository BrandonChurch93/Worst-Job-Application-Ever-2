// PINBALL SCENE, sequence 1 HIRED (shots 1.1 to 1.3), the table layer: which behaviour of the table on which frame. Owner: pin_s01.
// A plain function of the scene's frame: no memory, any frame alone. No frame is typed here: every frame is read from the take by its name.
// The moving parts are the table-parts kit's (the plunger and the cup's spring, the slingshot's kick, the one revolving door, the flipper's tip
// knocked limp); the light is the table-lights kit's (the dark, the four banks waking, the plate, HQ's gold, the lamp over the door).
import { at, has } from '../clock'
import type { Draw } from '../contract'
import { ballAt } from '../kit/path'
import { all } from '../kit/table-lights'
import { drawTable } from '../kit/table-parts'

// THE ONE TABLE OF NAMES of this sequence (rulings 1, R4): the take's names of the pinball builder's lists (2:07 and 2:26 AM MT Dec 4). A changed name is one
// edit here; every file of this sequence asks through `f` and `since`.
export const E = {
  first: 's01', cupCatch: 'cupCatch', lampPlate: 'lampPlate', ringStreet: 'ringStreet', lampStreet: 'lampStreet', lampOffice: 'lampOffice', lampCorporate: 'lampCorporate',
  launch: 'launch', laneOffice: 'laneOffice', laneCorporate: 'laneCorporate', arc: 'arc', laneOut: 'laneOut', sling1: 'sling1',
  doorStrike: 'doorStrike', doorTurn1: 'doorTurn1', doorTurn2: 'doorTurn2', doorTurn3: 'doorTurn3', doorThrow: 'doorThrow',
  tipTouch: 'tipTouch', edge1: 'edge1', until: 's02'
} as const
export type Name = keyof typeof E
/** The names of this sequence the take does not answer to on this clock (order 698: every name is asked before it is read). The count wanted is 0. */
export const gone = (): Name[] => (Object.keys(E) as Name[]).filter((k) => !has(E[k]))
/** The frame of a name of this sequence. A name the take no longer answers to falls on the sequence's last name, so what hangs on it does not happen. */
export const f = (name: Name): number => (has(E[name]) ? at(E[name]) : has(E.until) ? at(E.until) : Infinity)
/** Frames since a name (negative before it). */
export const since = (name: Name, n: number): number => n - f(name)
/** 0 before the first name, 1 from the second on, even between them. Both are asked through `f`, so a name the take has lost throws nothing (order 698). */
export const ramp = (n: number, from: Name, until: Name): number => {
  const a = f(from), b = f(until)
  return b <= a ? (n >= a ? 1 : 0) : Math.min(1, Math.max(0, (n - a) / (b - a)))
}

// THE FRAME THE PLUNGER'S TIP MEETS HIM (T103 h, the director's yes of 6:43 AM MT Dec 4). MEASURED on the take: its name `launch` is the plunger's
// RELEASE (the knob at full draw, the tip away from him in the housing); the tip comes home over the next frames and the take holds him still till it
// meets him. The blow is on the last whole frame after `launch` on which he still lies where the release found him: the tip is on his back rim there
// and he is away on the next. Read from the take's ball, no frame typed. `STRUCK.scan`: how many frames after the name it is looked for (if he has not
// left by then, the blow is the name's own frame); `STRUCK.moved`: how far, in balls, counts as having left.
// FROM THE 694 CLOCK ON THE TAKE NAMES THAT FRAME ITSELF (the builder's def787ed, 7:40 AM MT Dec 4: `plungerBlow`, the last frame he is at rest).
// It is asked with has() first: where the take answers to it, it is the blow; on an older clock the frame is read from the ball as before. It is
// kept out of `E` so that an older clock does not count it as a name gone.
export const LATER = { plungerBlow: 'plungerBlow' } as const
// THE LANE'S KNOCKS (T129 h): on a take that lays them, he strikes a lamp of the launch lane on each of the names laneKnock.1, laneKnock.2 and so
// on. They are counted from 1 and asked with has() first, each in turn, to the first the take does not answer to (`KNOCK.most` at the most): a
// take without them gives an empty list and nothing hangs on it. Kept out of `E` for the same reason as `plungerBlow`.
export const KNOCK = { name: 'laneKnock.', most: 8 } as const
// MY OWN SWITCH FOR THE LANE'S KNOCKS (T129 h, T129 r), COMMITTED OFF: off, the list is empty on every take, so no flash is drawn and no cue row
// is written. On (the director's word only): each knock the take names has its two flashes (effects.ts) and its cue row (cues.ts).
export const laneKnocks = false as boolean
export const knockNames = (): string[] => {
  const list: string[] = []
  if (!laneKnocks) return list
  for (let k = 1; k <= KNOCK.most && has(KNOCK.name + k); k++) list.push(KNOCK.name + k)
  return list
}
export const knocks = (): number[] => knockNames().map(at)
// BACK TO START (T130 bd 1), MY OWN SWITCH, COMMITTED OFF. A take may send him from the door back to the lane's mouth, by a cut down into the cup,
// by a second blow of the plunger and a second cut up to the lane's top, and so to the slingshot and the door a second time. Such a take names
// every one of AGAIN. On it, with this switch on, the door's turns and its throw hang on his SECOND strike on the door, and each blow of the way
// back has its flash (effects.ts), his answer (hero.ts) and its cue (cues.ts). Off, or on a take without those names, `again()` is false and
// every file of this sequence draws as before. Kept out of `E`, as `plungerBlow` is, so that another take does not count them as names gone.
export const backToStart = false as boolean
export const AGAIN = {
  back: 'doorBack', mouth: 'laneMouth', cut1: 'leap.1', catch: 'cupCatch.2', launch: 'launch.2', blow: 'plungerBlow.2', cut2: 'leap.2',
  top: 'laneTop', out: 'laneOut.2', sling: 'sling1.2', strike: 'doorStrike.2'
} as const
export type Again = keyof typeof AGAIN
export const again = (): boolean => backToStart && (Object.keys(AGAIN) as Again[]).every((k) => has(AGAIN[k]))
/** The frame of a name of the way back; a name the take does not answer to never comes. */
export const g = (name: Again): number => (has(AGAIN[name]) ? at(AGAIN[name]) : Infinity)
/** The strike on the door that its turns and its throw hang on: the second on a take that sends him back to the start, else the only one. */
export const doorIn = (): number => (again() ? g('strike') : f('doorStrike'))
// A BLOW'S STAND (T127 y: a hit-stop of two to four frames is the take's tool): how many frames after a blow's frame he still lies where the blow
// found him, read from the take's ball, `STAND.most` at the most; `STAND.moved`: how far, in balls, counts as having left.
const STAND = { most: 4, moved: 0.01 }
export const rests = (k: number): number => {
  if (!Number.isFinite(k)) return 0
  const b0 = ballAt(k)
  let s = 0
  while (s < STAND.most && Math.hypot(ballAt(k + s + 1).x - b0.x, ballAt(k + s + 1).y - b0.y) <= STAND.moved) s++
  return s
}
const STRUCK = { scan: 12, moved: 0.01 }
export const launchStruck = (): number => {
  if (has(LATER.plungerBlow)) return at(LATER.plungerBlow)
  const n0 = f('launch')
  if (!Number.isFinite(n0)) return n0
  const b0 = ballAt(n0)
  for (let k = 1; k <= STRUCK.scan; k++) {
    const b = ballAt(n0 + k)
    if (Math.hypot(b.x - b0.x, b.y - b0.y) > STRUCK.moved) return n0 + k - 1
  }
  return n0
}

// IS THERE A WAIT IN THE CUP ON THIS TAKE (T127 y, T127 bb)? The take that waits holds him in the cup while the table wakes and the plunger winds:
// his looks at the lamps, the wind-up seen on him, his light gathering, the ring on the Street flipper and the ratchet's bed all live in that
// wait. The hammer take strikes him as he lands: where fewer than `WAIT.least` frames lie between his landing and the plunger's blow there is no
// wait, none of those is played, and he takes the blow with his point as the fall left it. Read from the take's two names, so each take plays its
// own way and nothing of the wait is deleted. `least` is the frames his landing takes to ring out in him (hero.ts, catchRing).
export const WAIT = { least: 12 }
export const waits = (): boolean => launchStruck() - f('cupCatch') >= WAIT.least

// THE BALL THIS SEQUENCE DRAWS, handed to the lens (wiring's notice, the director's word of 8:02 AM MT Dec 4): s01/lens.ts asks this table for a
// `ballAt` and reads the views on it. It is the path's own ball, the one ball.ts, hero.ts and effects.ts draw: no stand-in in this sequence. No picture
// changes by it: the lens read the same path ball through its own fall-back before.
export { ballAt }

// The room's own light is the lights kit's too (the dark has one home, the director's yes of 2:50 AM MT Dec 4): this cell hands in no level.
export const draw: Draw = (a, out) => {
  drawTable(a.n, out)
  all(out, a.n)
}
