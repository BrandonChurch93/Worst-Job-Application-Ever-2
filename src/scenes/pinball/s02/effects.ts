// PINBALL SCENE, THE GRIND (sequence 2, pin_s02): the effects layer. Which effect on which frame; the effects themselves are the kit's (kit/fx.ts, the
// effects helper's). Every frame is a name of the take, or a name and a named number of my own. Each call below is off alone by leaving it out.
import { anchorId } from '../../../table/draw'
import { FLIP, FLIP_REACH, MID, TIERS, TIER_Y, floorZ } from '../../../table/layout'
import type { Draw } from '../contract'
import * as fx from '../kit/fx'
import { RING, ballAt, cupBlows, cups, flipperDeg, flipperOf, frame, listOf, ringBefore, ringFrom, ringGone, ringLit } from './table'

const OFFICE = 1, STREET = 2
// THE RED LIGHT: which number of the Street's lights is the firehouse's beacon, as the old drawing writes it; it rises from the edge to the slam.
const BEACON = { at: 3 }
// The smoulder in his glass: a wisp from the blow he first smokes at, rising to a glow through the storm; he carries the glow into the firehouse.
const COAL = { wisp: 0.25, glow: 0.8 }
// The lamps' burst on a cup's blow: how bright at the blow, and over how many frames it dies.
const FLASH = { most: 0.8, frames: 6 }
// Where the paper blows: the middle of the Office board, down its tier.
const PAPER = { down: 5 }
// The cup a bolt jumps to from the cup that struck: the next of the three.
const nextCup = (id: string): string => cups[(cups.findIndex((c) => c.id === id) + 1) % cups.length]!.id
// The LEFT dead Office flipper's own box, in balls, for the pointer's ring: the one he knocks (T33, point 5).
const flipper = flipperOf('left')
const flipperBox = (n: number): fx.Box => {
  const a = (flipperDeg('left', n) * Math.PI) / 180, thick = FLIP.radius + FLIP.tip
  const tip = [flipper.pivot[0] + FLIP_REACH * Math.cos(a), flipper.pivot[1] + FLIP_REACH * Math.sin(a)]
  return { x: (flipper.pivot[0] + tip[0]!) / 2 - FLIP_REACH / 2, y: (flipper.pivot[1] + tip[1]!) / 2 - thick / 2, w: FLIP_REACH, h: thick, z: floorZ(OFFICE), turn: Math.atan2(tip[1]! - flipper.pivot[1], tip[0]! - flipper.pivot[0]) }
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

  // 1b. THE OFFICE'S LAMPS FLASH on every blow of a cup: a burst on the Office's bank that dies over FLASH.frames, so the cup's answer is seen at once.
  const last = Math.min(...cupBlows().filter((b) => b.n <= n).map((b) => n - b.n), Infinity)
  if (last < FLASH.frames) fx.lamps(out, { banks: [1, 1, 1], flash: [0, FLASH.most * (1 - last / FLASH.frames), 0] })

  // 2. THE SMOULDER: nothing before the blow he first smokes at; a wisp to the storm; then it rises to the glow he keeps to the slam.
  const smoke = frame('firstSmoke')
  if (n >= smoke) fx.coal(out, { n, ball, was, glow: n < storm ? COAL.wisp : COAL.wisp + (COAL.glow - COAL.wisp) * Math.min(1, (n - storm) / (kick - storm)) })

  // 3. THE STORM: a bolt from the cup that strikes to the next on each blow from the storm's first; the paper blizzard over the Office.
  //    From the triple kick the lightning has stopped and the paper hangs (the kit hangs it once its age is past the storm's length).
  listOf('cupHit').forEach((h, i) => {
    if (h.n >= storm && h.n < kick) fx.bolt(out, { n, id: i, from: h.id, to: nextCup(h.id), age: n - h.n })
  })
  if (n >= storm) fx.paper(out, { at: { x: MID, y: TIER_Y[OFFICE]! + PAPER.down }, age: n - storm, storm: kick - storm })

  // 4. THE TRIPLE KICK: one bolt joining the three cups, a call for each pair.
  cups.forEach((c, i) => fx.bolt(out, { n, id: 1000 + i, from: c.id, to: nextCup(c.id), age: n - kick }))

  // 5. THE POINTER'S RING on the LEFT dead Office flipper (T32, point 3; T33, point 5; rulings 4, L): its first flicker as his point comes onto the
  //    flipper, LIT on the knock's own frame and above him as he falls; it DIES, flickering out, as the lens swings with him at the slingshot's
  //    crack: he did not get hold of it. It lifts nothing. Behind the switch ringBefore: off, these calls alone are left out.
  const crack = frame('crack')
  if (ringBefore && n >= ringFrom() && n < ringLit()) fx.ring(out, { round: flipperBox(n), state: 'flicker', k: (n - ringFrom() + 1) / (ringLit() - ringFrom() + 1), n })
  if (ringBefore && n >= ringLit() && n < crack) fx.ring(out, { round: flipperBox(n), state: 'lit', k: 1, n })
  if (ringBefore && n >= crack && n < ringGone()) fx.ring(out, { round: flipperBox(n), state: 'flicker', k: (ringGone() - n) / RING.die, n })

  // 6. SPARKS where each rail of the chute turns him.
  listOf('chuteRail').forEach((r, i) => {
    const at = ballAt(r.n)
    fx.sparks(out, { id: i, at: { x: at.x, y: at.y }, age: n - r.n })
  })

  // 7. THE RED LIGHT RISING (not the kit's: mine). The firehouse's own red beacon, the Street's, rises from the edge to the slam: the red light
  //    reaches him before the door does. (The dark is the table lights' alone; nothing here darkens the table: T28, point 6.)
  const edge = frame('edge'), slam = frame('slam')
  if (n >= edge) {
    const red = Math.min(1, (n - edge) / (slam - edge))
    const street = out.find((s) => s.id === anchorId('table-lights', TIERS[STREET]!))
    if (street?.v) street.v = street.v.map((v, i) => (i === BEACON.at ? Math.max(v, red) : v))
  }
}
