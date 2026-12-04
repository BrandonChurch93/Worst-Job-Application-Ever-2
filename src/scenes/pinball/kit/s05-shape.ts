// Sequence 5, THE COMET. What this sequence asks of the take, the kit and the scene, as shapes only.
// STAND-IN of the scene's contract: when the wiring helper's contract and the pinball builder's take are on the base, these names are swapped for theirs and this file goes.
// Places are in balls: across the table from its left edge, down the page, up from the page (as src/table/layout.ts).
export type P3 = [number, number, number]

// The take's reader, in the shape the pinball builder fixed (STATED by him, 1:56 AM MT Dec 4): `src/scenes/pinball/take.ts`. Speeds are true balls a second (36 is 10 of 10). `st` is what carries him, `fire` the state of his fire, `rate` the film's rate at n.
export type St = 'rail' | 'cup' | 'roll' | 'door' | 'air' | 'held' | 'tube' | 'bowl'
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

// The names of the take's events this sequence reads. Proposed to the pinball builder (call sheet v1); his list wins, and then only this table changes.
export const EV = {
  click3: 'click.3',
  in: 'border.4to5',
  smash: 'coil.smash',
  cutSide: 'cut.5.2',
  office: 'lamps.office',
  cutPlane: 'cut.5.3',
  top: 'arc.top',
  corporate: 'lamps.corporate',
  cutLow: 'cut.5.4',
  air: 'door.air',
  blow: 'door.blow',
  torn: 'door.torn',
  doorsIn: 'hq.doors.in',
  window: 'window.first',
  roof: 'windows.roof',
  tubeIn: 'tube.in',
  cutRide: 'cut.5.6',
  cutPage: 'cut.5.6page',
  outlet: 'outlet.out',
  bowlIn: 'bowl.in',
  lap1: 'bowl.lap1',
  lap2: 'bowl.lap2',
  glass: 'glass.open',
  rest: 'bowl.rest',
  end: 'scene.end'
} as const

// Shares of a span, kept inside 0 and 1. `ramp`: how far n has come from frame `a` over `len` frames. `between`: from frame `a` to frame `b`.
export const clamp01 = (u: number): number => Math.max(0, Math.min(1, u))
export const ramp = (n: number, a: number, len: number): number => (len <= 0 ? (n >= a ? 1 : 0) : clamp01((n - a) / len))
export const between = (n: number, a: number, b: number): number => ramp(n, a, b - a)
export const smooth = (u: number): number => u * u * (3 - 2 * u)
// A pulse that is 1 on frame `a` and falls to 0 over `len` frames; 0 before `a`.
export const pulse = (n: number, a: number, len: number): number => (n < a ? 0 : 1 - ramp(n, a, len))
