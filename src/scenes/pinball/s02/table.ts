// PINBALL SCENE, THE GRIND (sequence 2, pin_s02): the table layer. Which behaviour of the machine on which frame, a plain function of the scene's frame n.
// No frame is typed here. Every frame is read by name; the one table of names below is where my names meet the take's (the director's ruling R4).
import { config } from '../../../config'
import { CUPS, cupHop, cupLid, cupRock } from '../../../pages/step3/storm'
import type { Shape } from '../../../stage/types'
import { fixedShapes, movingShapes } from '../../../table/draw'
import { table } from '../../../table/layout'
import type { Machine } from '../../../table/physics'
import { at, has } from '../clock'
import type { Draw } from '../contract'
// THE READER. Today a stand-in of the shape the pinball builder fixed; his path takes this one line.
import * as reader from '../kit/s02-standin'

// MY NAMES, each with the take's name for it. A name the take has is read from the take; one it does not have yet is read from the stand-in.
export const NAMES = {
  land: 's02',                      // he lands on the top cup: the border in
  cupHit: 'cupHit',                 // the list cupHit.1, cupHit.2, ... each with the id of its cup
  cupsFast: 'cupsFast',             // the cups have quickened to eight blows a second
  firstSmoke: 'firstSmoke',         // the first wisp inside his glass
  stormStart: 'stormStart',         // the first lightning; the one shot closes in
  gapTry: 'gapTry',                 // his tip turns to the gap between two cups
  gapBatted: 'gapBatted',           // and is batted back
  cutDemoted: 'shot-2.4',           // the cut to the flippers' end
  tripleAir: 'tripleAir',           // the six frames of air begin
  tripleKick: 'tripleKick',         // all three cups fire at once
  ringOn: 'ring2On',                // the orange ring on the right Office flipper
  ringOff: 'ring2Off',
  flipperPass: 'officeFlipperPass', // his glass is past the flipper's tip
  edge: 'shot-2.5',                 // he falls over the Office's edge, and the cut
  chuteRail: 'chuteRail',           // the list of the rails that turn him
  cutFirehouse: 'cutFirehouse',     // the cut to the firehouse, square on
  mouth: 'firehouseMouth',          // he enters the firehouse's mouth
  slam: 's03'                       // the border out: the slam is sequence 3's first frame
} as const
export type Name = keyof typeof NAMES
// The scene's frame of one of my names.
export const frame = (name: Name): number => (has(NAMES[name]) ? at(NAMES[name]) : reader.frameOf(NAMES[name]))
// Seconds of true time from one of my names to n: negative before it.
export const since = (name: Name, n: number): number => reader.timeAt(n) - reader.timeAt(frame(name))
// From a name up to, not with, another.
export const between = (n: number, from: Name, until: Name): boolean => n >= frame(from) && n < frame(until)
// The path and the tracks, for the other cells of this sequence.
export const ballAt = reader.ballAt
export const timeAt = reader.timeAt
export const trackAt = reader.trackAt
export const listOf = (name: Name): { name: string; n: number; id: string }[] => reader.namesLike(NAMES[name]).filter((e) => e.name !== NAMES[name])

const OFFICE = 1
export const cups = table.bumpers.filter((b) => b.tier === OFFICE)
// Every blow a cup gives in the span: the landing, the list, and the triple kick, in which all three fire.
export const cupBlows = (): { n: number; id: string; all: boolean }[] => [
  { n: frame('land'), id: listOf('cupHit')[0]?.id ?? cups[0]!.id, all: false },
  ...listOf('cupHit').filter((e) => e.n > frame('land')).map((e) => ({ n: e.n, id: e.id, all: false })),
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

// The old drawing asks a machine what to show. This one keeps nothing: it answers from the take at n.
const machineAt = (n: number): Machine => {
  const none = { mode: 'none' as const, steel: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, tier: OFFICE, rail: '', s: 0, speed: 0, hold: '', wait: 0, tx: 0, ty: 0, then: '', cool: 0, age: 0, fx: 0, fy: 0 }
  const m = {
    balls: [none], on: {} as Record<string, boolean>, down: [] as boolean[], gate: [true, true, true], live: false, taken: -1, mom: false,
    since: (key: string): number => (cups.some((c) => c.id === key) ? sinceCup(key, n) : key === `flash.${OFFICE}` ? sinceAny(n) : 9),
    // Every flipper hangs dead in this span: the angle is the take's track.
    flipperAngle: (side: 'left' | 'right'): number => trackAt(`flipper.${table.flippers.find((f) => f.tier === OFFICE && f.side === side)!.index}`, n)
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
}
