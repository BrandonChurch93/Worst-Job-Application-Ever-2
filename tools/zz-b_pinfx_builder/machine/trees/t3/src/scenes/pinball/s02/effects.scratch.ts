// scratch, unread (order 715), imported by nothing: would replace src/scenes/pinball/s02/effects.ts (md5 7ddd944c690446b87ce63cf9a99dd3a8 at 7c484154); from t3/src/scenes/pinball/s02/effects.ts on the effects helper's machine; md5 of this file without this line a7563fe7bf2b8e891f4640795e1e9741.
// PINBALL SCENE, THE GRIND (sequence 2, pin_s02): the effects layer. Which effect on which frame; the effects themselves are the kit's (kit/fx.ts, the
// effects helper's). Every frame is a name of the take, or a name and a named number of my own. Each call below is off alone by leaving it out.
import { MID, TIER_Y, floorZ } from '../../../table/layout'
import { at, has } from '../clock'
import type { Draw } from '../contract'
import * as fx from '../kit/fx'
import { NAMES, RING, ballAt, cupBlows, cups, flipperDeg, flipperOf, frame, listOf, ringFrom, ringGone, ringLit } from './table'

const OFFICE = 1
// The sparks where he touches a thing: each burst's number among the bursts, in how many frames it is past its peak, and how many frames it is
// drawn (no specks drift on after). The Street slingshot's burst is the crack's cause seen, quick so that it does not outshine the door; the Office
// slingshots throw the same; the wire's is drawn on its own frame and the next only (T48, point 4: the eye is on the door's leaf as it comes
// down; point 6: a flash is in the picture two frames running).
const SPARK = { wire: 900, wireQuick: 1, wireLasts: 2, crack: 901, crackQuick: 3, crackLasts: 12, office: 910, officeLasts: 8 }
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
// The LEFT dead Office flipper, the one he knocks (T33, point 5): the pointer's ring is the effects kit's ring on a flipper (ruling T39), one closed
// line round the flipper's top along its own outline, at the angle the parts kit hangs it at.
const flipper = flipperOf('left')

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
  if (n >= 416 && n < 420) fx.glow(out, { n, ball, level: 1 }) // SCRATCH TEST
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

  // 5. THE POINTER'S RING on the LEFT dead Office flipper (T32, point 3; T32 b; T33, point 5; rulings 4, L): it flickers on while he tries the gap,
  //    is LIT from the storm's end, through the knock and above him as he falls; it DIES, flickering out, as the lens swings with him at the
  //    slingshot's crack: he did not get hold of it. It lifts nothing. Behind the switch ringBefore, which the kit keeps (of: 'before'): off, the
  //    ring alone is not drawn.
  const crack = frame('crack')
  const ring = { flipper: flipper.index, deg: flipperDeg('left', n), n, of: 'before' as const }
  if (n >= ringFrom() && n < ringLit()) fx.flipperRing(out, { ...ring, state: 'flicker', k: (n - ringFrom() + 1) / (ringLit() - ringFrom() + 1) })
  if (n >= ringLit() && n < crack) fx.flipperRing(out, { ...ring, state: 'lit', k: 1 })
  if (n >= crack && n < ringGone()) fx.flipperRing(out, { ...ring, state: 'out', k: (n - crack) / RING.die })

  // 6. SPARKS WHERE HE TOUCHES A THING (rulings 4, L; he touches no rail in this fall): a burst on the right Street slingshot at his place on the
  //    crack's own frame (T35, point 1: the quarter turn has its cause seen), and a small one where he crosses the wire's foot (wireHop). The
  //    slingshot left lit behind him and the firehouse's red are the table lights'; nothing here lights them.
  //    The Office's own slingshots throw the same quick burst on each of their kicks on the way round the cups (slingOffice.N).
  const hit = ballAt(crack)
  listOf('slingOffice').forEach((e, i) => {
    const b = ballAt(e.n)
    if (n >= e.n && n < e.n + SPARK.officeLasts) fx.sparks(out, { id: SPARK.office + i, at: { x: b.x, y: b.y }, age: n - e.n, quick: SPARK.crackQuick })
  })
  if (n >= crack && n < crack + SPARK.crackLasts) fx.sparks(out, { id: SPARK.crack, at: { x: hit.x, y: hit.y }, age: n - crack, quick: SPARK.crackQuick })
  if (has(NAMES.wireHop)) {
    const hop = at(NAMES.wireHop), w = ballAt(hop)
    if (n >= hop && n < hop + SPARK.wireLasts) fx.sparks(out, { id: SPARK.wire, at: { x: w.x, y: w.y }, age: n - hop, quick: SPARK.wireQuick })
  }
}
