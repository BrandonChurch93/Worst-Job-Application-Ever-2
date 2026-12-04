// SCRATCH, UNREAD (pin_s02). Would replace no file: there is no src/scenes/pinball/s02-f0480-0749/machine.ts at wip/pin_s02-2 3d98bde5. My first rough stand-in of sequence 2 on the old clock (n 480 to 749), drawn in a side worktree on the scene base 8fdcbd99 before the take and the kits existed; dead.
// Sequence 2 of the pinball scene, THE GRIND (pin_s02): the machine. Which behaviour of the table at which frame, a plain function of the table clock's n.
// No frame is typed here: every frame is read from the take by name. The table of names below is the one place my names meet the take's (ruling R4).
import { config } from '../../../config'
import { CUPS, cupHop, cupLid, cupRock } from '../../../pages/step3/storm'
import type { Shape } from '../../../stage/types'
import { fixedShapes, movingShapes } from '../../../table/draw'
import { BALL, TIERS, table } from '../../../table/layout'
import type { Machine } from '../../../table/physics'
import type { Draw } from '../contract'
import { ballAt, frameOf, namesLike, timeAt, trackAt } from '../take'

// MY NAMES, each the take's name for it. One edit here when the pinball builder's list of this span comes.
export const NAMES = {
  land: 'officeLand',            // he lands on the top cup: the border in
  cupHit: 'cupHit',              // the list cupHit.1, cupHit.2, ... each with the cup's id
  cupsFast: 'cupsFast',          // the cups have quickened to eight blows a second
  firstSmoke: 'firstSmoke',      // the first wisp inside his glass
  stormStart: 'stormStart',      // the first lightning
  gapTry: 'gapTry',              // his tip turns to the gap between two cups
  gapBatted: 'gapBatted',        // and is batted back
  cutDemoted: 'shot2.4',         // the cut to the flippers' end
  tripleAir: 'tripleAir',        // the six frames of air begin
  tripleKick: 'tripleKick',      // all three cups fire at once
  ringOn: 'ring2On',             // the orange ring on the right Office flipper
  ringOff: 'ring2Off',
  flipperPass: 'officeFlipperPass', // his glass is past the flipper's tip
  edge: 'shot2.5',               // the fall over the Office's edge, and the cut
  chuteRail: 'chuteRail',        // the list of the rails that turn him
  cutFirehouse: 'cutFirehouse',  // the cut to the firehouse, square on
  mouth: 'firehouseMouth',       // he enters the firehouse's mouth
  slam: 'seq3'                   // the border out: the slam is sequence 3's first frame
} as const
export type Name = keyof typeof NAMES
export const frame = (name: Name): number => frameOf(NAMES[name])
// Seconds from a name to n, true time: negative before it.
export const since = (name: Name, n: number): number => timeAt(n) - timeAt(frame(name))
// Every cup blow of the span: the landing, the list, and the triple kick, which strikes all three.
const OFFICE = 1
const cups = table.bumpers.filter((b) => b.tier === OFFICE)
export const cupBlows = (): { n: number; id: string; all: boolean }[] => [
  { n: frame('land'), id: namesLike(NAMES.land)[0]?.id || cups[0]!.id, all: false },
  ...namesLike(NAMES.cupHit).filter((e) => e.name !== NAMES.cupHit).map((e) => ({ n: e.n, id: e.id, all: false })),
  { n: frame('tripleKick'), id: '', all: true }
]
// Seconds since a cup was last struck: 9 when never or long ago, as the old machine says it.
export const sinceCup = (id: string, n: number): number => {
  let last = 9
  for (const b of cupBlows()) if (b.n <= n && (b.all || b.id === id)) last = Math.min(last, timeAt(n) - timeAt(b.n))
  return last
}
const sinceAny = (n: number): number => cups.reduce((m, c) => Math.min(m, sinceCup(c.id, n)), 9)

// A number from 0 to 1 that is always the same for the same two numbers: the flicker of a lamp has no memory.
export const chance = (a: number, b: number): number => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453
  return s - Math.floor(s)
}
// How bright the Office's general lamps are. Whole until the storm; in the storm they flicker; from the triple kick they stay as the storm left them.
const LAMPS = { stormLow: 0.25, flickerHz: 20, left: 0.4 }
export const officeLevel = (n: number): number => {
  if (since('stormStart', n) < 0) return 1
  if (since('tripleKick', n) >= 0) return LAMPS.left
  return LAMPS.stormLow + (1 - LAMPS.stormLow) * chance(Math.floor(timeAt(n) * LAMPS.flickerHz), 1)
}
// One lamp of the Office after the storm: on or dead, by its own number, the same on every frame after.
const lampLeft = (i: number): number => (chance(i, 7) < 0.45 ? 0.05 : chance(i, 9) < 0.5 ? 1 : 0.5)

// The old drawing asks a machine for what it shows. This one keeps nothing: it answers from the take at n.
const machineAt = (n: number): Machine => {
  const ball = { mode: 'none' as const, steel: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, tier: OFFICE, rail: '', s: 0, speed: 0, hold: '', wait: 0, tx: 0, ty: 0, then: '', cool: 0, age: 0, fx: 0, fy: 0 }
  const m = {
    balls: [ball], on: {} as Record<string, boolean>, down: [] as boolean[], gate: [true, true, true], live: false, taken: -1, mom: false,
    since: (key: string): number => (key.startsWith('office.bumper.') ? sinceCup(key, n) : key === `flash.${OFFICE}` ? sinceAny(n) : 9),
    flipperAngle: (_side: 'left' | 'right'): number => 25
  }
  return m as unknown as Machine
}

export const draw: Draw = ({ n }, out) => {
  for (const s of fixedShapes()) out.push(s)
  const level = officeLevel(n)
  const stormOver = since('tripleKick', n) >= 0
  const moving = movingShapes(machineAt(n), table.inserts.map(() => true), true, [1, level, 1], 0, false, config.table.pageDuskLevel)
  let lamp = 0
  for (const s of moving) {
    const copy: Shape = { ...s }
    // Each cup answers its blow with weight: it hops, leans away from him and throws its lid; its plate flashes.
    const cup = cups.find((c) => copy.id === `bumper.${c.id}`)
    if (cup) {
      const t = sinceCup(cup.id, n), b = ballAt(n)
      const way = Math.atan2(-(cup.c[1] - b.y), cup.c[0] - b.x)
      copy.v = [t, t < CUPS.up + CUPS.down ? Math.max(cupHop(t), 1e-3) : 0, Math.abs(cupRock(t)), way, t >= 0 && t < CUPS.flash ? 1 : 0, cupLid(t)]
    }
    // Every flipper is at the angle the take gives it: the Office's hang dead.
    const flip = table.flippers.find((f) => copy.id === `flipper.${f.id}`)
    if (flip && copy.v) void trackAt(`flipper.${flip.index}`, n)
    if (copy.id.startsWith('lamp.') && table.lamps.find((l) => copy.id === `lamp.${l.id}`)?.tier === OFFICE) {
      if (stormOver) copy.v = [lampLeft(lamp)]
      lamp++
    }
    out.push(copy)
  }
  void BALL
  void TIERS
}
