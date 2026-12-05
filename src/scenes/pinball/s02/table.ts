// PINBALL SCENE, THE GRIND (sequence 2, pin_s02): the table layer. Which behaviour of the machine on which frame, a plain function of the scene's frame n.
// No frame is typed here. Every frame is read by name; the one table of names below is where my names meet the take's (the director's ruling R4).
import { CUPS, cupHop, cupLid, cupRock } from '../../../pages/step3/storm'
import { table } from '../../../table/layout'
import { at } from '../clock'
import type { Draw } from '../contract'
// THE READER: the pinball builder's path (kit/path.ts) for every frame it has built; past that, my stand-in of the same shape, until his span 2 is here.
import * as path from '../kit/path'
import { all, roomLevel, tableLevels } from '../kit/table-lights'
import { flipperDeg as partsFlipperDeg, partsAt, tableShapes } from '../kit/table-parts'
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
  streetLand: 'streetLand', // he lands on the Street. the take's name since b5234ebc
  crack: 'slingCrack',      // the right Street slingshot cracks him across
  wireHop: 'wireHop',       // he crosses the wire's foot on the Street: a spark, no sound
  ricochet: 'ricochet',     // the list of his knocks on the top wall and the standup target
  slingOffice: 'slingOffice', // the list of the Office slingshots' cracks
  slam: 's03'               // the border out: the door shuts on him; the slam is sequence 3's first frame
} as const
export type Name = keyof typeof NAMES
// The scene's frame of one of my names.
export const frame = (name: Name): number => (path.takeLength >= at(NAMES.slam) ? at(NAMES[name]) : standIn.frameOf(NAMES[name]))
// THE RING ON THE LEFT DEAD OFFICE FLIPPER (T32, point 3 as mended by T33, point 5 and by T32 b; rulings 4, L): it flickers on while he tries the gap
// and is batted back, and is LIT from the storm's end (the blow that bats him back), so that it stands in the picture before he passes; it stays lit
// through the knock and above him as he falls; it dies, flickering out, over `die` frames from the slingshot's crack, as the lens swings with him
// (T35). It lifts nothing.
export const RING = { die: 6 }
// THE SWITCH ringBefore (the lead's ruling of 2:20 AM MT Dec 4) is the base's (../switches, the wiring helper's): the ring's appearances before the first
// click, mine among them. Off: no ring is drawn and its tick is not cued; the shot plays whole, since no cut, no pose and no other frame of this span
// hangs on the ring.
export { ringBefore } from '../switches'
export const ringFrom = (): number => frame('gapTry')
export const ringLit = (): number => frame('gapBatted')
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
export const listOf = (name: 'cupHit' | 'ricochet' | 'slingOffice'): { name: string; n: number; id: string }[] => (whole() ? path.namesLike(NAMES[name]) : standIn.namesLike(NAMES[name])).map((e) => ({ name: e.name, n: e.n, id: e.id ?? '' }))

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

// A number from 0 to under 1 that is always the same for the same two numbers: what flickers here has no memory.
export const chance = (a: number, b: number): number => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453
  return s - Math.floor(s)
}
// THE DEAD OFFICE FLIPPERS are the parts kit's: they hang as the take's track has them, and the LEFT one's tip is knocked by his dead knock at try2Pass
// (T33, point 2: the knock is seen). The ring's box (effects.ts) reads the same angle.
export const flipperOf = (side: 'left' | 'right'): (typeof table.flippers)[number] => table.flippers.find((f) => f.tier === OFFICE && f.side === side)!
export const flipperDeg = (side: 'left' | 'right', n: number): number => partsFlipperDeg(flipperOf(side).index, n)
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
// THE TABLE is the parts kit's (kit/table-parts.ts): the old table's shapes with every moving part where the take has it: the left dead flipper
// knocked at try2Pass, the right Street slingshot kicking on slingCrack, the firehouse's door shut ON him on houseSlam. Mine on top of it is only what
// the cups do with weight on each blow: hop, lean away from him, throw the lid. The light is the table lights' (kit/table-lights.ts), whole.
// THE LID SEEN TO JUMP (the sheet critic on the lone cup blows: the lid did not jump on the pictures after the blow): on a cup's blow before the
// storm its hop and its lid's throw are this many times the old machine's. `on`: off, the old machine's own, as before.
const JUMP = { on: false as boolean, hop: 4, lid: 4 }
// The frame of the blow a cup last gave him at or before n (none: minus infinity).
const lastBlow = (id: string, n: number): number => Math.max(-Infinity, ...cupBlows().filter((c) => c.n <= n && (c.all || c.id === id)).map((c) => c.n))
export const draw: Draw = ({ n }, out) => {
  const b = ballAt(n)
  for (const s of tableShapes(partsAt(n), { levels: tableLevels(n), website: roomLevel(n) })) {
    const cup = cups.find((c) => s.id === `bumper.${c.id}`)
    if (!cup) { out.push(s); continue }
    const t = sinceCup(cup.id, n), live = t < CUPS.up + CUPS.down
    const lone = JUMP.on && lastBlow(cup.id, n) < frame('stormStart')
    out.push({ ...s, v: [t, live ? Math.max(cupHop(t) * (lone ? JUMP.hop : 1), 1e-3) : 0, Math.abs(cupRock(t)), Math.atan2(-(cup.c[1] - b.y), cup.c[0] - b.x), t < CUPS.flash ? 1 : 0, cupLid(t) * (lone ? JUMP.lid : 1)] })
  }
  all(out, takeFrame(n))
}
