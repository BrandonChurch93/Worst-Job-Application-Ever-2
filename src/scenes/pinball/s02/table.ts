// PINBALL SCENE, THE GRIND (sequence 2, pin_s02): the table layer. Which behaviour of the machine on which frame, a plain function of the scene's frame n.
// No frame is typed here. Every frame is read by name; the one table of names below is where my names meet the take's (the director's ruling R4).
import { config } from '../../../config'
import { CUPS, cupHop, cupLid, cupRock } from '../../../pages/step3/storm'
import type { Shape } from '../../../stage/types'
import { fixedShapes, movingShapes } from '../../../table/draw'
import { table } from '../../../table/layout'
import type { Machine } from '../../../table/physics'
import { at } from '../clock'
import type { Draw } from '../contract'
// THE READER: the pinball builder's path (kit/path.ts) for every frame it has built; past that, my stand-in of the same shape, until his span 2 is here.
import * as path from '../kit/path'
import { all } from '../kit/table-lights'
import * as standIn from '../kit/s02-standin'

// MY NAMES, each with the take's name for it (the pinball builder's list 1). One edit here when a name of the take changes.
export const NAMES = {
  land: 'officeLand',       // he lands on the top cup: the border in, and the cut into the Office (rulings 2, T4)
  cupHit: 'cupHit',         // the list cupHit.1, cupHit.2, ... each with the id of its cup
  cupsFast: 'cupsFast',     // the first blow of the fastest passing
  firstSmoke: 'smokeFirst', // the blow at which he first smokes
  stormStart: 'stormStart', // the storm's first blow; the one shot closes in, no cut
  gapTry: 'gapTry',         // he heads for the gap between two cups
  gapBatted: 'gapBatted',   // the cup that bats him back
  tripleAir: 'tripleAir',   // he hangs between the three cups: the six frames of air, the cups' view's last pictures
  tripleKick: 'tripleKick', // all three cups fire; the cut into the one view of the fall is on this frame (T32)
  knock: 'try2Pass',        // he clips the tip of the dead LEFT Office flipper: a dead knock, and the ring on it is lit (T33)
  edge: 'edge2',            // over the Office board's edge
  streetLand: 'streetLand', // he lands on the Street. STAND-IN NAME: the take has none yet (the pinball builder's next list)
  crack: 'slingCrack',      // the right Street slingshot cracks him across. STAND-IN NAME, as above
  chuteRail: 'chuteRail',   // the list of the turns the chute's rails give him (empty on the way of T33: open place L)
  slam: 's03'               // the border out: the door shuts on him; the slam is sequence 3's first frame
} as const
export type Name = keyof typeof NAMES
// The scene's frame of one of my names.
export const frame = (name: Name): number => (path.takeLength >= at(NAMES.slam) ? at(NAMES[name]) : standIn.frameOf(NAMES[name]))
// THE RING ON THE LEFT DEAD OFFICE FLIPPER (T32, point 3 as mended by T33, point 5; rulings 4, L): its first flicker comes when his point comes onto
// the flipper, `onto` frames after the triple kick; it is LIT on the knock's own frame and above him as he falls; it dies, flickering out, over
// `die` frames from the slingshot's crack, as the lens swings with him (T35). It lifts nothing.
export const RING = { onto: 2, die: 6 }
// THE SWITCH ringBefore (the lead's ruling of 2:20 AM MT Dec 4) is the base's (../switches, the wiring helper's): the ring's appearances before the first
// click, mine among them. Off: no ring is drawn and its tick is not cued; the shot plays whole, since no cut, no pose and no other frame of this span
// hangs on the ring.
export { ringBefore } from '../switches'
export const ringFrom = (): number => frame('tripleKick') + RING.onto
export const ringLit = (): number => frame('knock')
export const ringGone = (): number => frame('crack') + RING.die
// How far the path is built: a frame under this is the path's, a frame from it on is the stand-in's.
const built = (n: number): boolean => n < path.takeLength
const whole = (): boolean => path.takeLength >= frame('slam')
export const ballAt = (n: number): path.Ball => (built(n) ? path.ballAt(n) : standIn.ballAt(n))
export const timeAt = path.timeAt
export const trackAt = path.trackAt
// Seconds of true time from one of my names to n: negative before it.
export const since = (name: Name, n: number): number => timeAt(n) - timeAt(frame(name))
// From a name up to, not with, another.
export const between = (n: number, from: Name, until: Name): boolean => n >= frame(from) && n < frame(until)
// A list of the take (cupHit.1, cupHit.2, ...) with the id of the thing struck. Until the path has built the span the list is the stand-in's.
export const listOf = (name: 'cupHit' | 'chuteRail'): { name: string; n: number; id: string }[] => (whole() ? path.namesLike(NAMES[name]) : standIn.namesLike(NAMES[name])).map((e) => ({ name: e.name, n: e.n, id: e.id ?? '' }))

const OFFICE = 1
export const cups = table.bumpers.filter((b) => b.tier === OFFICE)
// Every blow a cup gives in the span: the list (its first is the landing), and the triple kick, in which all three fire.
export const cupBlows = (): { n: number; id: string; all: boolean }[] => [
  ...listOf('cupHit').map((e) => ({ n: e.n, id: e.id, all: false })),
  { n: frame('tripleKick'), id: '', all: true }
]
// Seconds since a cup last struck him: 9 when never or long ago, as the old machine says it.
export const sinceCup = (id: string, n: number): number => {
  let last = 9
  for (const b of cupBlows()) if (b.n <= n && (b.all || b.id === id)) last = Math.min(last, timeAt(n) - timeAt(b.n))
  return last
}
const sinceAny = (n: number): number => cups.reduce((m, c) => Math.min(m, sinceCup(c.id, n)), 9)

// A number from 0 to under 1 that is always the same for the same two numbers: what flickers here has no memory.
export const chance = (a: number, b: number): number => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453
  return s - Math.floor(s)
}
// The Office's general lamps: whole until the storm; in the storm they flicker; from the triple kick they stay as the storm left them.
const LAMPS = { stormLow: 0.25, flickerHz: 20, left: 0.4, dead: 0.45, deadLevel: 0.05 }
export const officeLevel = (n: number): number => {
  if (since('stormStart', n) < 0) return 1
  if (since('tripleKick', n) >= 0) return LAMPS.left
  return LAMPS.stormLow + (1 - LAMPS.stormLow) * chance(Math.floor(timeAt(n) * LAMPS.flickerHz), 1)
}
// One lamp of the Office after the storm: dead, half or whole, by its own number, the same on every frame after.
const lampLeft = (i: number): number => (chance(i, 7) < LAMPS.dead ? LAMPS.deadLevel : chance(i, 9) < 0.5 ? 1 : 0.5)

// THE DEAD OFFICE FLIPPERS hang as the take's track has them; the LEFT one's tip is knocked `deg` degrees lower by his dead knock, over `frames`
// frames from the knock's own frame, and hangs limp there (T33, point 2: the knock is seen).
const KNOCK = { deg: 5, frames: 3 }
export const flipperOf = (side: 'left' | 'right'): (typeof table.flippers)[number] => table.flippers.find((f) => f.tier === OFFICE && f.side === side)!
export const flipperDeg = (side: 'left' | 'right', n: number): number =>
  trackAt(`flipper.${flipperOf(side).index}`, n) + (side === 'left' && n >= frame('knock') ? KNOCK.deg * Math.min(1, (n - frame('knock') + 1) / KNOCK.frames) : 0)
// The right Street slingshot, as the layout names it.
const SLING = 'street.sling.right'
// THE TAKE'S FRAME FOR A FRAME OF MINE, for the kits that read the take by name (kit/table-lights.ts): the same frame once the path has built the span;
// until then the stand-in's way is shorter than the take's targets, and a frame between two of my names is laid as far between the take's two.
const MARKS: Name[] = ['land', 'stormStart', 'tripleKick', 'edge', 'slam']
export const takeFrame = (n: number): number => {
  if (whole()) return n
  for (let i = 0; i + 1 < MARKS.length; i++) {
    const a = frame(MARKS[i]!), b = frame(MARKS[i + 1]!)
    if (n < b) return n < a ? n : at(NAMES[MARKS[i]!]) + ((n - a) / (b - a)) * (at(NAMES[MARKS[i + 1]!]) - at(NAMES[MARKS[i]!]))
  }
  return at(NAMES.slam) + (n - frame('slam'))
}
// The old drawing asks a machine what to show. This one keeps nothing: it answers from the take at n.
const machineAt = (n: number): Machine => {
  const none = { mode: 'none' as const, steel: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, tier: OFFICE, rail: '', s: 0, speed: 0, hold: '', wait: 0, tx: 0, ty: 0, then: '', cool: 0, age: 0, fx: 0, fy: 0 }
  const m = {
    balls: [none], on: {} as Record<string, boolean>, down: [] as boolean[], gate: [true, true, true], live: false, taken: -1, mom: false,
    // The cups by their blows; the right Street slingshot by its crack (it flashes and jolts on the crack's own frame: T35, point 1).
    since: (key: string): number => (cups.some((c) => c.id === key) ? sinceCup(key, n) : key === `flash.${OFFICE}` ? sinceAny(n) : key === SLING && n >= frame('crack') ? since('crack', n) : 9),
    flipperAngle: (side: 'left' | 'right'): number => flipperDeg(side, n)
  }
  return m as unknown as Machine
}

export const draw: Draw = ({ n }, out) => {
  for (const s of fixedShapes()) out.push(s)
  const stormOver = since('tripleKick', n) >= 0
  const b = ballAt(n)
  let lamp = 0
  for (const s of movingShapes(machineAt(n), table.inserts.map(() => true), true, [1, officeLevel(n), 1], 0, false, config.table.pageDuskLevel)) {
    const copy: Shape = { ...s }
    // Each cup answers its blow with weight: it hops, leans away from him and throws its lid, and its plate flashes.
    const cup = cups.find((c) => copy.id === `bumper.${c.id}`)
    if (cup) {
      const t = sinceCup(cup.id, n), live = t < CUPS.up + CUPS.down
      copy.v = [t, live ? Math.max(cupHop(t), 1e-3) : 0, Math.abs(cupRock(t)), Math.atan2(-(cup.c[1] - b.y), cup.c[0] - b.x), t < CUPS.flash ? 1 : 0, cupLid(t)]
    }
    if (copy.id.startsWith('lamp.') && table.lamps.find((l) => copy.id === `lamp.${l.id}`)?.tier === OFFICE) {
      if (stormOver) copy.v = [lampLeft(lamp)]
      lamp++
    }
    out.push(copy)
  }
  // THE WHOLE LIGHT OF THE FRAME is the table lights' (kit/table-lights.ts): the storm on the Office's bank, the plate, the firehouse's red.
  all(out, takeFrame(n))
}
