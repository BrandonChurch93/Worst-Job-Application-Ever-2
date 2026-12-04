// PINBALL SCENE, sequence 1 HIRED, the effects layer: which effect of the effects helper's kit (kit/fx.ts) on which frame. Owner: pin_s01.
// A plain function of the frame; frames are counted from names of the take. Every call stands alone: leave one out and that thing alone is off.
// As the kit stands (25938b76) the ring, the door's streaks, his glass's ring of light, the gold and the coins are stand-ins that draw nothing yet;
// the sparks are real. A call need not change when its effect is built.
import { FLIP, FLIP_REACH, floorZ, table } from '../../../table/layout'
import type { Draw } from '../contract'
import * as fx from '../kit/fx'
import { ballAt, trackAt } from '../kit/path'
import { STREET_FLIPPER } from './hero'
import { ringBefore } from '../switches'
import { f, since } from './table'

// NAMED NUMBERS (frames).
export const FX = {
  // THE RING ON THE RIGHT STREET FLIPPER (rulings 2, T18): it wakes on the take's name ringStreet (lampPlate + 9, the pinball builder's), flickers
  // this long and dies before lampStreet. His tip is over the flipper 19 frames after lampPlate (measured), the middle of the ring. Flicker only: the
  // flipper does not lift. Behind the scene's switch ringBefore (the lead's ruling, 2:20 AM MT Dec 4), as is the echo on the left Corporate flipper.
  streetRing: 20,
  // The slingshot's sparks live this long; this many coins burst from the door on each of its turns.
  sparks: 30,
  coins: 5
}
const DEG = Math.PI / 180
const CORPORATE_FLIPPER = table.flippers.find((x) => x.tier === 0 && x.side === 'left')!
// A flipper's own outline box in balls, as it hangs on this frame (the take's track gives its angle).
const flipperBox = (fl: typeof STREET_FLIPPER, n: number): fx.Box => {
  const a = trackAt(`flipper.${fl.index}`, n) * DEG
  const dir = fl.side === 'left' ? 1 : -1
  const tip = [fl.pivot[0] + dir * FLIP_REACH * Math.cos(a), fl.pivot[1] + FLIP_REACH * Math.sin(a)]
  const wide = FLIP.radius + FLIP.tip
  return { x: (fl.pivot[0] + tip[0]!) / 2 - FLIP_REACH / 2, y: (fl.pivot[1] + tip[1]!) / 2 - wide / 2, w: FLIP_REACH, h: wide, z: floorZ(fl.tier), turn: Math.atan2(tip[1]! - fl.pivot[1], tip[0]! - fl.pivot[0]) }
}
const door = table.holds.find((h) => h.id === 'corporate.revolving')!
const clamp = (v: number): number => Math.max(0, Math.min(1, v))
// The door's rim, in balls a second, from the take's own track of its turn.
const rimSpeed = (n: number): number => (trackAt('door', n + 0.5) - trackAt('door', n - 0.5)) * 60 * door.r

export const draw: Draw = (a, out) => {
  const n = a.n
  const ball = ballAt(n)
  // SHOT 1.1: under his passing point the ring flickers on the right Street flipper and dies. He does not notice. Behind the switch ringBefore.
  const street = since('ringStreet', n)
  if (ringBefore && street >= 0 && street < FX.streetRing) fx.ring(out, { round: flipperBox(STREET_FLIPPER, n), state: 'flicker', k: street / FX.streetRing, n })
  // SHOT 1.2: the left slingshot's kick.
  if (since('sling1', n) >= 0 && since('sling1', n) < FX.sparks) {
    const struck = ballAt(f('sling1'))
    fx.sparks(out, { id: 1, at: { x: struck.x, y: struck.y }, age: since('sling1', n) })
  }
  // SHOT 1.3, THE DOOR (rulings 2, T5 and T21): it stands whole and sharp until he strikes it; while it whirls its wings are streaks with no single
  // wing to count, their angle the take's track and their length its rim's speed, and his glass is the one bright thing going round in it.
  if (since('doorStrike', n) >= 0 && since('doorThrow', n) < 0) {
    const k = clamp(since('doorStrike', n) / (f('doorThrow') - f('doorStrike')))
    const at = { x: door.c[0], y: door.c[1], z: floorZ(door.tier) }
    fx.doorStreaks(out, { at, angle: trackAt('door', n) / DEG, rate: rimSpeed(n), n })
    fx.glassRing(out, { ball, k: 1 })
    fx.goldFlood(out, { from: { x: door.c[0] - door.r, y: door.c[1] - door.r, w: door.r * 2, h: door.r * 2, z: floorZ(door.tier) }, k })
    ;(['doorTurn1', 'doorTurn2', 'doorTurn3'] as const).forEach((turn, i) => {
      if (since(turn, n) >= 0) fx.coins(out, { id: i + 1, at, age: since(turn, n), count: FX.coins })
    })
  }
  // THE RING ON THE LEFT CORPORATE FLIPPER (rulings 2, T16): it wakes at the door's throw, as he is thrown toward the flipper; it is lit as he comes
  // at it, flickers as he clips the tip, and is dying on the limp tip when the cut falls on his landing. He does not notice. Behind the switch ringBefore.
  if (ringBefore && since('doorThrow', n) >= 0 && since('tipTouch', n) < 0) fx.ring(out, { round: flipperBox(CORPORATE_FLIPPER, n), state: 'lit', k: clamp(since('doorThrow', n) / (f('tipTouch') - f('doorThrow'))), n })
  if (ringBefore && since('tipTouch', n) >= 0 && since('until', n) < 0) fx.ring(out, { round: flipperBox(CORPORATE_FLIPPER, n), state: 'flicker', k: clamp(since('tipTouch', n) / (f('until') - f('tipTouch'))), n })
}
