// PINBALL SCENE, THE GRIND (sequence 2, pin_s02): the effects layer. Which effect on which frame; the effects themselves are the kit's (kit/fx.ts, the
// effects helper's). Every frame is a name of the take, or a name and a named number of my own. Each call below is off alone by leaving it out.
import { FLIP, FLIP_REACH, MID, TIER_Y, floorZ } from '../../../table/layout'
import { at, has } from '../clock'
import type { Draw } from '../contract'
import * as fx from '../kit/fx'
import { NAMES, RING, ballAt, cupBlows, cups, flipperDeg, flipperOf, frame, listOf, ringBefore, ringFrom, ringGone, ringLit } from './table'

const OFFICE = 1
// The wire's spark: its number among the bursts, and in how many frames it is past its peak.
const SPARK = { wire: 900, quick: 2 }
// The smoulder in his glass: a wisp from the blow he first smokes at, rising to a glow through the storm; he carries the glow into the firehouse.
const COAL = { wisp: 0.25, glow: 0.8 }
// Where the paper blows: the middle of the Office board, down its tier; the share of its sheets that are drawn at all; and how the sheets nearer
// the lens than he is thin away (gone at this share of his distance from the lens, whole at that), so that no sheet lies over him (T28);
// and over how many frames from the triple kick the hung paper goes see-through (seen from the fall's view it reads as a cloud of blocks).
const PAPER = { down: 5, share: 0.5, gone: 0.6, whole: 0.95, hangs: 6 }
// In the rattle the cups strike every other frame: a bolt is thrown only on a blow this many frames or more after the last bolt, so that the storm
// is flashes with dark between and not one glare brighter than he is (the sheet critic on pass 2; the thunder's own rule in cues.ts).
const BOLT = { least: 10 }
// The cup a bolt jumps to from the cup that struck: the next of the three.
const nextCup = (id: string): string => cups[(cups.findIndex((c) => c.id === id) + 1) % cups.length]!.id
// The LEFT dead Office flipper's own box, in balls, for the pointer's ring: the one he knocks (T33, point 5).
const flipper = flipperOf('left')
// The ring lies on the flipper's TOP (the effects kit lifts it by a flipper's own height) and a little outside its outline; and how thick its line
// is against the form's own, for it is seen from far (T32, point 6).
const RIM = { out: 0.22, wide: 2.6 }
const flipperBox = (n: number): fx.Box => {
  const a = (flipperDeg('left', n) * Math.PI) / 180, thick = FLIP.radius + FLIP.tip
  const tip = [flipper.pivot[0] + FLIP_REACH * Math.cos(a), flipper.pivot[1] + FLIP_REACH * Math.sin(a)]
  return { x: (flipper.pivot[0] + tip[0]!) / 2 - FLIP_REACH / 2 - RIM.out, y: (flipper.pivot[1] + tip[1]!) / 2 - thick / 2 - RIM.out, w: FLIP_REACH + 2 * RIM.out, h: thick + 2 * RIM.out, z: floorZ(OFFICE), turn: Math.atan2(tip[1]! - flipper.pivot[1], tip[0]! - flipper.pivot[0]) }
}

export const draw: Draw = ({ n }, out) => {
  const ball = ballAt(n)
  const was = (back: number): fx.Place => ballAt(n - back)
  const storm = frame('stormStart'), kick = frame('tripleKick')

  // 1. COFFEE jumps from a cup on each of its blows, away from him, and coins pop (the coins are the kit's stand-in today).
  cupBlows().forEach((b, i) => {
    for (const cup of b.all ? cups : cups.filter((c) => c.id === b.id)) {
      const id = i * cups.length + cups.indexOf(cup)
      fx.coffee(out, { id, cup: cup.id, ball: ballAt(b.n), age: n - b.n })
      fx.coins(out, { id, at: { x: cup.c[0], y: cup.c[1], z: floorZ(OFFICE) }, age: n - b.n })
    }
  })

  // 1b. The Office's lamps flashing on every blow of a cup are the table lights' (kit/table-lights.ts, called by the table cell): no lamp is called here.

  // 2. THE SMOULDER: nothing before the blow he first smokes at; a wisp to the storm; then it rises to the glow he keeps to the slam.
  const smoke = frame('firstSmoke')
  if (n >= smoke) fx.coal(out, { n, ball, was, glow: n < storm ? COAL.wisp : COAL.wisp + (COAL.glow - COAL.wisp) * Math.min(1, (n - storm) / (kick - storm)) })

  // 3. THE STORM: a bolt from the cup that strikes to the next, on the storm's blows that lie BOLT.least frames apart or more; the paper blizzard over
  //    the Office. From the triple kick the lightning has stopped; the paper hangs and goes see-through over PAPER.hangs frames.
  let lastBolt = -Infinity
  listOf('cupHit').forEach((h, i) => {
    if (h.n < storm || h.n >= kick || h.n - lastBolt < BOLT.least) return
    lastBolt = h.n
    fx.bolt(out, { n, id: i, from: h.id, to: nextCup(h.id), age: n - h.n })
  })
  if (n >= storm) {
    fx.paper(out, { at: { x: MID, y: TIER_Y[OFFICE]! + PAPER.down }, age: n - storm, storm: kick - storm, share: PAPER.share, left: Math.min(1, 1 - (n - kick) / PAPER.hangs) })
    fx.near(out, { gone: PAPER.gone, whole: PAPER.whole })
  }

  // 4. THE TRIPLE KICK: one bolt joining the three cups, a call for each pair.
  cups.forEach((c, i) => fx.bolt(out, { n, id: 1000 + i, from: c.id, to: nextCup(c.id), age: n - kick }))

  // 5. THE POINTER'S RING on the LEFT dead Office flipper (T32, point 3; T33, point 5; rulings 4, L): its first flicker as his point comes onto the
  //    flipper, LIT on the knock's own frame and above him as he falls; it DIES, flickering out, as the lens swings with him at the slingshot's
  //    crack: he did not get hold of it. It lifts nothing. Behind the switch ringBefore: off, these calls alone are left out.
  const crack = frame('crack')
  if (ringBefore && n >= ringFrom() && n < ringLit()) fx.ring(out, { round: flipperBox(n), state: 'flicker', k: (n - ringFrom() + 1) / (ringLit() - ringFrom() + 1), n, of: 'before', wide: RIM.wide })
  if (ringBefore && n >= ringLit() && n < crack) fx.ring(out, { round: flipperBox(n), state: 'lit', k: 1, n, of: 'before', wide: RIM.wide })
  if (ringBefore && n >= crack && n < ringGone()) fx.ring(out, { round: flipperBox(n), state: 'out', k: (n - crack) / RING.die, n, of: 'before', wide: RIM.wide })

  // 6. THE WIRE'S SPARK: a burst at his place on the frame he crosses the wire's foot (wireHop), fullest on its own frame (rulings 4, L: sparks only
  //    where he touches a thing; he touches no rail in this fall). The firehouse's red is the table lights', on the slam; nothing here lights it.
  if (has(NAMES.wireHop)) {
    const hop = at(NAMES.wireHop), w = ballAt(hop)
    if (n >= hop) fx.sparks(out, { id: SPARK.wire, at: { x: w.x, y: w.y }, age: n - hop, quick: SPARK.quick })
  }
}
