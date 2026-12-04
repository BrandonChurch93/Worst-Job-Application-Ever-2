// scratch, unread, drawn in part only: would replace src/scenes/pinball/kit/s05-shape.ts (md5 522b74b4778283b246c1f9f4424cbe61); under this line the trial as it stands in work
// Sequence 5, THE COMET. What this sequence asks of the take, the kit and the scene, as shapes only.
// The reader's shape is the pinball builder's (kit/path.ts); it is written out here so the stand-in path and the real one can stand in each other's place.
// Places are in balls: across the table from its left edge, down the page, up from the page (as src/table/layout.ts).
import { breakCoilLip, breakDoor, breakHqDoors, burnSign } from '../switches'

export type P3 = [number, number, number]

// The take's reader, in the shape the pinball builder fixed (STATED by him, 1:56 AM MT Dec 4): `src/scenes/pinball/take.ts`. Speeds are true balls a second (36 is 10 of 10). `st` is what carries him, `fire` the state of his fire, `rate` the film's rate at n.
// `house`: HQ carries him up its tower (ruling T60, I).
export type St = 'rail' | 'cup' | 'roll' | 'door' | 'air' | 'held' | 'house' | 'tube' | 'bowl'
export type Fire = 'none' | 'coal' | 'roar' | 'jet'
export interface BallAt { x: number; y: number; z: number; vx: number; vy: number; vz: number; speed: number; st: St; fire: Fire; rate: number }
export interface Take {
  frameOf(name: string): number
  ballAt(n: number): BallAt
  timeAt(n: number): number
  rateAt(n: number): number
  trackAt(name: string, n: number): number
  takeLength: number
}
// Ten of ten, in balls a second.
export const FULL = 36

// The four things that break or burn, each switched off alone (order 679 point 5). Off: the approved look stands whole and the path does not change.
export interface Breaks { coilLip: boolean; revolvingDoor: boolean; hqDoors: boolean; firedSign: boolean }
export const ALL_BREAK: Breaks = { coilLip: true, revolvingDoor: true, hqDoors: true, firedSign: true }
// The scene's own switches (../switches.ts, the wiring helper's file; a value there changes on the director's word only), under this sequence's words.
export const SCENE_BREAKS: Breaks = { coilLip: breakCoilLip, revolvingDoor: breakDoor, hqDoors: breakHqDoors, firedSign: burnSign }

// The names of the take's events this sequence reads: the pinball builder's list 1 (sha256 3e9e066a). `cutPage` is the ONE name on which this sequence's drawing stops:
// from it on the old page plays its own frames and its own sound (rulings T24 and 3, point 14 b), so nothing after it has a name here.
export const EV = {
  click3: 'click3',
  in: 's05',
  // The win's way on the table as it is (ruling T60): the Street bursts on as he comes up its road; the Office drain's ramp throws him (a blow: it
  // takes the place coilSmash had); he comes down at HQ's door out of the air, so the flight has no landing to name.
  street: 'burstStreet',
  throw: 'rampThrow',
  // The flight's view begins with the span (the take writes no shot5.2 now: the win is one view from the border, ruling T76 d).
  cutSide: 'burstStreet',
  office: 'burstOffice',
  top: 'arcTop',
  corporate: 'burstCorporate',
  cutLow: 'shot5.4',
  blow: 'hqStrike',
  // The revolving door bats him back out (ruling T127 y 9): a take that carries this name is the way on which he never goes in. Read it with has().
  sling: 'doorSling',
  // The backhand, on a take that carries these names (read each with has()): the door flings him at the left slingshot, the slingshot kicks him
  // back, and the door's next wing meets him before it slings him out.
  fling: 'doorFling',
  kickBack: 'slingBack',
  meet: 'doorCatch',
  torn: 'doorTorn',
  doorsIn: 'hqDoorsIn',
  // The tower's view begins as the lift takes him (the take writes no shot5.5 now: no cut lies there).
  cutWide: 'windowFirst',
  window: 'windowFirst',
  roof: 'windowsRoof',
  // The way out (rulings T47 and T62, C6): he comes down from the roof on the red carpet; he is at the gate of Corporate's drain, a blow, seen in two
  // of the film's pictures before the cut into the pipe.
  winLand: 'winLand',
  drain: 'drainIn',
  cutRide: 'shot5.6',
  // The pipe's two blows on the 694 clock (ruling T106 h, i): the lid at the riser's top, the last bend's wall. A take without them has no such blow:
  // read them with has().
  turn1: 'pipeTurn1',
  turn2: 'pipeTurn2',
  cutPage: 'out'
} as const

// Shares of a span, kept inside 0 and 1. `ramp`: how far n has come from frame `a` over `len` frames. `between`: from frame `a` to frame `b`.
// THE BOUT AT THE DOOR AND THE SAVE (rulings T129 f, n): the take names each blow of a round by its family, the later rounds by the family, a
// point and a count. `rounds` gives the names of one family that the take in hand carries, in the take's order; `most` bounds the count asked.
export const BOUT = { fling: 'doorFling', kick: 'slingBack', catch: 'doorCatch', hurl: 'doorHurl', bat: 'saveBat', most: 12 } as const
export const rounds = (family: string, has: (name: string) => boolean): string[] => [family, ...Array.from({ length: BOUT.most }, (_, i) => `${family}.${i + 1}`)].filter(has)
// The frames after `f` on which he keeps the place he has on `f`: the take's stand on a blow, `most` at the most (two places nearer than
// `near` balls are one place).
export const standOn = (take: Take, f: number, most: number, near: number): number => {
  const p = take.ballAt(f)
  let s = 0
  while (s < most && Math.hypot(take.ballAt(f + s + 1).x - p.x, take.ballAt(f + s + 1).y - p.y, take.ballAt(f + s + 1).z - p.z) < near) s++
  return s
}
export const clamp01 = (u: number): number => Math.max(0, Math.min(1, u))
export const ramp = (n: number, a: number, len: number): number => (len <= 0 ? (n >= a ? 1 : 0) : clamp01((n - a) / len))
export const between = (n: number, a: number, b: number): number => ramp(n, a, b - a)
export const smooth = (u: number): number => u * u * (3 - 2 * u)
// A pulse that is 1 on frame `a` and falls to 0 over `len` frames; 0 before `a`.
export const pulse = (n: number, a: number, len: number): number => (n < a ? 0 : 1 - ramp(n, a, len))
