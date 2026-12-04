// PINBALL SCENE, FIRED (shots 3.1 to 3.3), the effects layer, by pin_s03: which effect of the kit is called on which frame, and how far. The effects are the
// effects helper's; this file says which, when and with what. A plain function of n; no memory. Everything of the world (steam, fire, embers, the
// scorch) is handed the take's true seconds, so it slows with the film; the pointer's ring and the click's ring of light are his and run on n.
import { FPS } from '../clock'
import { BALL, FLIP, FLIP_REACH, TIER_Y, floorZ, table } from '../../../table/layout'
import type { Draw } from '../contract'
import * as fx from '../kit/fx'
import { at, fall, since, within, ballAt, rateAt, timeAt, trackAt } from '../kit/s03-names'
import { ringBefore } from '../switches'
import { FLIPPER_ID, FLIPPER_INDEX, wakeAt } from './hero'

export const FX = {
  steamClear: 6, // frames the steam takes to clear after the kick
  steamThin: 0.25, // how thick the steam stands in the hold, 0 to 1: thin enough that the house, its door and its sign are read through it (ruling T28, point 1)
  clickRing: 9, // frames the click's ring of light takes to run out over the glass: done before the next sequence
  shake: 6, // frames a thump shakes the lens (for the lens builder: the shake rides on the two thumps only)
  flash: 8, // frames a red flash of the firehouse's windows and lamps takes to die: on the slam and on each thump (rulings 4, N)
  flicker: 0.5 // how far the pointer's ring is lit while it only flickers on the flipper, before his point is on it (ruling T34, point 2)
}
// The four things of the scene that break or burn can each be switched off alone (order 679, point 5). Sequence 3 has none of the four: the sign
// You're Fired does not burn here (it catches fire in shot 4.3); the fire of this sequence is on the ball.
export interface FxCalls {
  steam: { level: number; seconds: number } // from the firehouse's eaves, rising through the hold, cleared at the kick
  fire: { on: boolean; seconds: number; lean: [number, number]; speed: number } // the burning ball: true seconds since it caught, the way the flames lean (against his way), his speed
  scorch: { on: boolean; from: number } // the scorch trail on the floor: drawn along his path from the frame `from`
  embers: { on: boolean; seconds: number } // embers off him in shots 3.2 and 3.3; they hang as the film slows
  rate: number // the film's rate: 1, down to a tenth in the one slow motion
  // The pointer's ring round the flipper, the orange outline of the active Email field, 0 to 1. It FLICKERS on the flipper from the first picture of the
  // one view (the kick) until his point is on the flipper: those flickers sit behind the switch ringBefore (rulings 4, M). From the frame his point is
  // on the flipper it is the first click's own ring, behind no switch: lit, and bursting outward at the click.
  ring: { id: string; level: number; state: 'off' | 'flicker' | 'lit' | 'burst' }
  clickRing: { on: boolean; k: number; from: [number, number, number] } // the ring of light over the glass from his tip: k 0 to 1 as it runs out
  shake: number // 0 to 1, for the lens: on the two thumps only
  flash: number // 0 to 1, the red flash of the firehouse's windows and lamps: on the slam's own frame and on each thump; the house's body does not move
}
/** The effects called on frame n of the scene. */
export function fxAt(n: number): FxCalls {
  const b = ballAt(n), kick = at('kick'), click = at('click')
  const lit = n >= kick, held = within(n, 'slam', 'kick')
  const c = ballAt(click), wake = wakeAt(n)
  const state = n >= click ? 'burst' : wake > 0 ? 'lit' : lit && ringBefore ? 'flicker' : 'off'
  return {
    steam: { level: held ? (since(n, 'slam') + 1) / (kick - at('slam')) : fall(since(n, 'kick'), FX.steamClear), seconds: Math.max(0, timeAt(n) - timeAt(at('slam'))) },
    fire: { on: lit, seconds: lit ? timeAt(n) - timeAt(kick) : 0, lean: b.speed > 0 ? [-b.vx / b.speed, -b.vy / b.speed] : [0, 0], speed: b.speed },
    scorch: { on: lit, from: kick },
    embers: { on: n >= at('sling'), seconds: Math.max(0, timeAt(n) - timeAt(at('sling'))) },
    rate: rateAt(n),
    ring: { id: FLIPPER_ID, state, level: state === 'burst' ? fall(since(n, 'click'), FX.clickRing) : state === 'lit' ? wake : state === 'flicker' ? FX.flicker : 0 },
    clickRing: { on: n >= click && n < click + FX.clickRing, k: Math.min(1, Math.max(0, (n - click) / FX.clickRing)), from: [c.x, c.y, c.z] },
    shake: held ? Math.max(fall(since(n, 'thump1'), FX.shake), fall(since(n, 'thump2'), FX.shake)) : 0,
    flash: held ? Math.max(fall(since(n, 'slam'), FX.flash), fall(since(n, 'thump1'), FX.flash), fall(since(n, 'thump2'), FX.flash)) : 0
  }
}

// THE CALLS, MADE: each effect of the kit (kit/fx.ts, the effects helper's) with what this sequence hands it. The kit draws; this file only calls.
// A call the kit has as a stand-in (the ring, the click's light) draws nothing today and need not change when it is built.
const EAVES = [{ x: 3.35, y: TIER_Y[2]! + 3.75 }, { x: 5.65, y: TIER_Y[2]! + 3.75 }] // the two outer ends of the firehouse's front eaves, in balls: clear of the door and of the sign
const RED = 0.8 // how far the slam and each thump flash the Street's lamps, 0 to 1
// The right Street flipper's own outline box, in balls, a hair wider than the flipper, flat on its top face, turned about its middle as the flipper
// hangs on frame n (the box the kit's ring is laid round).
const TOP = 44 / BALL // the flipper's height over its floor, as the old table draws it
const PAD = 0.1
const flipperBox = (n: number): fx.Box => {
  const f = table.flippers[FLIPPER_INDEX]!, a = (trackAt(`flipper.${FLIPPER_INDEX}`, n) * Math.PI) / 180
  const tip = [f.pivot[0] - FLIP_REACH * Math.cos(a), f.pivot[1] + FLIP_REACH * Math.sin(a)], mid = [(f.pivot[0] + tip[0]!) / 2, (f.pivot[1] + tip[1]!) / 2]
  const w = FLIP_REACH + 2 * FLIP.radius + 2 * PAD, h = 2 * FLIP.radius + 2 * PAD
  return { x: mid[0]! - w / 2, y: mid[1]! - h / 2, w, h, z: floorZ(2) + TOP, turn: Math.atan2(tip[1]! - f.pivot[1], tip[0]! - f.pivot[0]) }
}
export const draw: Draw = (c, out) => {
  const n = c.n, f = fxAt(n), ball = ballAt(n), click = at('click')
  const was: fx.Was = (back) => ballAt(n - back)
  const clock = timeAt(n) * FPS // the take's slowed clock, in frames: flames, steam and lamps run on it (ruling R8)
  // Steam from the eaves while the house holds him, blown away at the bang.
  if (f.steam.level > 0) EAVES.forEach((e, i) => fx.steam(out, { id: i, at: e, age: since(n, 'slam'), thin: FX.steamThin * (n < at('kick') ? 1 : f.steam.level) }))
  // The windows and lamps flash red on the slam's own frame and on the two thumps.
  fx.lamps(out, { banks: [1, 1, 1], flash: [0, 0, RED * f.flash] })
  // He burns from the bang on, and his fire draws the scorch trail where he rolls.
  if (f.fire.on) fx.burn(out, { n, clock, ball, was, lit: f.fire.seconds * FPS })
  if (f.scorch.on) fx.scorch(out, { was, frames: n - f.scorch.from })
  // The pointer's ring round the flipper: flickering from the kick, lit while his point is on the flipper, bursting outward at the click. The click's
  // ring of light over the glass.
  if (f.ring.state !== 'off' && f.ring.level > 0) fx.ring(out, { round: flipperBox(n), state: f.ring.state, k: f.ring.state === 'burst' ? 1 - f.ring.level : f.ring.level, n, of: f.ring.state === 'flicker' ? 'before' : 'click' })
  if (f.clickRing.on) fx.clickLight(out, { at: { x: f.clickRing.from[0], y: f.clickRing.from[1], z: f.clickRing.from[2] }, age: n - click })
}
