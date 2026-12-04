// PINBALL SCENE, THE GRIND (sequence 2, pin_s02): the effects layer. Which effect on which frame; the effects themselves are the kit's (kit/fx.ts, the
// effects helper's). Every frame is a name of the take, or a name and a named number of my own. Each call below is off alone by leaving it out.
import { MID, TIER_Y, floorZ } from '../../../table/layout'
import { at, has } from '../clock'
import type { Draw } from '../contract'
import * as fx from '../kit/fx'
import { NAMES, RING, ballAt, cupBlows, cups, flipperDeg, flipperOf, frame, listOf, ringFrom, ringGone, ringLit } from './table'

const OFFICE = 1, STREET = 2
// WHERE HE TOUCHES A THING (rulings 4, L; T48, points 1, 4 and 6): the kit's flash of a blow (fx.blow: full on the blow's own frame and in the
// picture on the next) and, on a slingshot's kick, the kit's quick burst of sparks after it. For each: its number on the list, the flash's size
// (a share, 1 about a ball and a half across) and how many frames the flash and the burst are drawn; no speck drifts on after. The Street
// slingshot's is the crack's cause seen; the Office slingshots throw a smaller one on each kick on the way round the cups; the dead flipper's
// knock, the triple's kick and the wire's foot get the small flash alone. EVERY flash holds on the blow's own frame and the three after, dying
// (ruling T48 point 6 made exact: the film shows the scene's even frames, so a flash of two frames can be one picture of the film).
const HIT = {
  quick: 3,
  // How far from his middle the flash lies, toward the thing that struck him (past his own half width: on its own frame the flash is beside him
  // on the thing, its heart clear of his glass: no burst is brighter than he, ruling T51).
  off: 0.8,
  // How high over the floor he rolls on the flash stands (his own middle; the kit's flare takes its height from this).
  high: 0.5,
  // The wire's spark: how high over the floor he rolls on it stands (at his foot, on the wire).
  foot: 0.05,
  // `spark`: the burst's size (a share; 1 is the burst as it was); `clear`: no spark is born nearer his middle than so many balls (none over him).
  crack: { id: 901, size: 1, flash: 6, burst: 12, spark: 1, clear: 0 }, // spark 1 and clear 0: the burst as it was, SEEN good from the frame after the crack
  office: { id: 910, size: 0.6, flash: 4, burst: 8, spark: 0.6, clear: 0.55 },
  knock: { id: 902, size: 0.8, flash: 4, burst: 4, spark: 0.3, clear: 0 },
  kick: { id: 904, size: 0.6, flash: 4 },
  wire: { id: 900, size: 0.7, flash: 4, level: 1.4, burst: 4, spark: 0.3, clear: 0.55 }, // `level`: how bright the flare itself is (the kit's 1 to 2)
  // His landing on the Street: the kit's puff of dust on the floor under him, spreading low: how strong (the kit's 1 was SEEN whiter than he),
  // and gone in so many frames (the blow's own frame and the three after). `on`: OFF by ruling T113 g: the kit's puff is a picture cut square by
  // its own plane, SEEN as a pale block with straight edges behind his glass on streetLand's frame; it comes back on the director's word when
  // the effects kit's round puff has been read by the critic. The landing keeps its cause seen without it.
  dust: { id: 903, level: 0.6, frames: 4, on: false as boolean }
}
// The coins a cup pays on a blow: how many, and their size against the table's coin.
const COIN = { count: 4, size: 0.7 }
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

  // 1. COFFEE jumps from a cup on each of its blows, away from him. COINS pop from the cup while the job pays: on the blows before the storm
  //    only, a few and small, none drawn over him, and none after the triple kick (the pay-out kit's coins lie 84 frames; in the storm the picture
  //    is the lightning's and the paper's, and in the fall the ringed flipper is the one orange thing).
  cupBlows().forEach((b, i) => {
    for (const cup of b.all ? cups : cups.filter((c) => c.id === b.id)) {
      const id = i * cups.length + cups.indexOf(cup)
      fx.coffee(out, { id, cup: cup.id, ball: ballAt(b.n), age: n - b.n })
      if (b.n < storm && n < kick) fx.coins(out, { id, at: { x: cup.c[0], y: cup.c[1], z: floorZ(OFFICE) }, age: n - b.n, count: COIN.count, size: COIN.size, ball })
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

  // 5. THE POINTER'S RING on the LEFT dead Office flipper (T32, point 3; T32 b; T33, point 5; rulings 4, L): it flickers on while he tries the gap,
  //    is LIT from the storm's end, through the knock and above him as he falls; it DIES, flickering out, as the lens swings with him at the
  //    slingshot's crack: he did not get hold of it. It lifts nothing. Behind the switch ringBefore, which the kit keeps (of: 'before'): off, the
  //    ring alone is not drawn.
  const crack = frame('crack')
  const ring = { flipper: flipper.index, deg: flipperDeg('left', n), n, of: 'before' as const }
  if (n >= ringFrom() && n < ringLit()) fx.flipperRing(out, { ...ring, state: 'flicker', k: (n - ringFrom() + 1) / (ringLit() - ringFrom() + 1) })
  if (n >= ringLit() && n < crack) fx.flipperRing(out, { ...ring, state: 'lit', k: 1 })
  if (n >= crack && n < ringGone()) fx.flipperRing(out, { ...ring, state: 'out', k: (n - crack) / RING.die })

  // 6. WHERE HE TOUCHES A THING (he touches no rail in this fall): a flash at his place on the blow's own frame, and from a slingshot a burst of
  //    sparks: the Office's slingshots on the way round the cups (slingOffice.N), the dead flipper's tip (try2Pass), the right Street slingshot
  //    (slingCrack; T35, point 1: the quarter turn has its cause seen), the wire's foot (wireHop). The slingshot's lamp left lit behind him and the
  //    firehouse's red are the table lights'; nothing here lights them. On streetLand the kit's puff of dust on the floor under him, while HIT.dust.on.
  const flash = (id: number, m: number, size: number, frames: number, foot = false): void => {
    if (n < m || n >= m + frames) return
    // The wire lies UNDER him and turns him up, not aside: its spark is on the floor at his foot, where the wire is.
    if (foot) { const w = ballAt(m); fx.blow(out, { id, at: { x: w.x, y: w.y, z: w.z + HIT.foot }, age: n - m, size, frames, level: HIT.wire.level }); return }
    // The thing lies against the turn it gave him: the turn is his heading after the blow less his heading before it.
    const b = ballAt(m), v0 = ballAt(m - 1), v1 = ballAt(m + 1)
    const tx = v1.vx - v0.vx, ty = v1.vy - v0.vy, t = Math.hypot(tx, ty)
    const k = t > 1e-6 ? HIT.off / t : 0
    fx.blow(out, { id, at: { x: b.x - tx * k, y: b.y - ty * k, z: b.z + HIT.high }, age: n - m, size, frames })
  }
  const burst = (id: number, m: number, h: { burst: number; spark: number; clear: number }, tip = false): void => {
    if (n < m || n >= m + h.burst) return
    // At his place, born round his rim; the dead flipper's small one at the flipper's tip, where the flash lies.
    const b = ballAt(m), v0 = ballAt(m - 1), v1 = ballAt(m + 1)
    const tx = v1.vx - v0.vx, ty = v1.vy - v0.vy, t = Math.hypot(tx, ty), k = tip && t > 1e-6 ? HIT.off / t : 0
    const own = h.spark < 1 || h.clear > 0 ? { size: h.spark, frames: h.burst, clear: h.clear } : {}
    fx.sparks(out, { id, at: { x: b.x - tx * k, y: b.y - ty * k }, age: n - m, quick: HIT.quick, ...own })
  }
  listOf('slingOffice').forEach((e, i) => {
    flash(HIT.office.id + i, e.n, HIT.office.size, HIT.office.flash)
    burst(HIT.office.id + i, e.n, HIT.office)
  })
  flash(HIT.knock.id, frame('knock'), HIT.knock.size, HIT.knock.flash)
  burst(HIT.knock.id, frame('knock'), HIT.knock, true)
  flash(HIT.kick.id, frame('tripleKick'), HIT.kick.size, HIT.kick.flash)
  flash(HIT.crack.id, crack, HIT.crack.size, HIT.crack.flash)
  burst(HIT.crack.id, crack, HIT.crack)
  const land = frame('streetLand'), ground = ballAt(land)
  if (HIT.dust.on) fx.dust(out, { id: HIT.dust.id, from: { x0: ground.x, x1: ground.x, y: ground.y, z: floorZ(STREET) }, age: n - land, puff: true, level: HIT.dust.level, frames: HIT.dust.frames })
  if (has(NAMES.wireHop)) flash(HIT.wire.id, at(NAMES.wireHop), HIT.wire.size, HIT.wire.flash, true)
  if (has(NAMES.wireHop)) burst(HIT.wire.id, at(NAMES.wireHop), HIT.wire)
}
