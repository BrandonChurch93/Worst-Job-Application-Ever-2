// PINBALL SCENE, HE PLAYS, the effects layer: which effect is called on which frame, with what numbers. pin_s04's file. A plain function of the frame;
// frames by name. The calls draw on stand-ins (kit/standin-s04.ts) until the effects helper's kit/fx.ts is there.
import type { Draw } from '../contract'
import { ballAt, frameOf, trackAt } from '../kit/standin-s04-take'
import { F2, firedSign, fxShapes, type Fx, type V3 } from '../kit/standin-s04'
import { FLIP_REACH, table } from '../../../table/layout'
import { N } from './table'

// THE THINGS THAT CAN BE SWITCHED OFF ALONE (the brief's four that break or burn; lens notes 2, point 13): each off by one word here, nothing else changes.
export const ON = {
  // The sign You're Fired catches fire at his blow and burns on.
  signFire: true,
  // The pointer's ring round the sign while he calls his shot, and its burst at the hit.
  signRing: true
}
// The named numbers of the effects, in frames unless said.
export const E = {
  // The fire behind him: how many frames back its body reaches on the board, on the wire (one long body) and in the coil (the helix), and its width in balls.
  tail: 9, wireTail: 22, coilTail: 34, wide: 0.42,
  // The ring round the sign flickers on: lit on these frames from coil.out, then it stays. Its burst outward at the hit: frames, and how far in balls.
  flicker: [0, 1, 4, 5], steady: 8, burst: 10, reach: 1.6,
  // The jet at click.3: its frames and its length in balls.
  jet: 6, jetLong: 2.6,
  // The coal: its size as a coal (0 to 1) before the door lights.
  coal: 0.35
}
const clamp = (u: number): number => Math.min(1, Math.max(0, u))
const RIGHT = table.flippers.find((x) => x.tier === 2 && x.side === 'right')!

// The effects of a frame, in the order they are drawn.
export const effectsAt = (n: number): Fx[] => {
  const f = frameOf, b = ballAt(n), here: V3 = [b.x, b.y, b.z], out: Fx[] = []
  const behind = (frames: number, step: number): V3[] => Array.from({ length: Math.ceil(frames / step) }, (_, k) => { const p = ballAt(n - (k + 1) * step); return [p.x, p.y, p.z] as V3 })
  // 4.1: the wires glow behind him, from where he came on to where he is.
  if (n >= f(N.wireOn) && n < f(N.coilOut)) out.push({ name: 'wire.glow', at: here, v: [0.12], trail: behind(Math.min(n - f(N.wireOn), 60), 1.5) })
  // His fire: one long body on the wire, a helix on the coil's glass, a tail on the board; a coal from the third steel ball's blow; full again from the door's light.
  if (b.fire === 'roar' && n < f(N.steelHit[2])) out.push({ name: 'fire', at: here, v: [E.wide], trail: behind(n < f(N.coilIn) ? E.wireTail : n < f(N.coilOut) ? E.coilTail : E.tail, 1) })
  if (n >= f(N.steelHit[2]) && n < f(N.click3)) {
    const grow = clamp((n - f(N.doorLit)) / (f(N.click3) - f(N.doorLit)))
    out.push({ name: 'coal', at: here, v: [E.coal + (1 - E.coal) * grow] })
    // The crown of flame on the ball's rim, from the door's light to the click.
    if (grow > 0) out.push({ name: 'crown', at: here, v: [grow, n * 0.35] })
  }
  if (n >= f(N.click3)) {
    const d = n - f(N.click3), s = Math.hypot(b.vx, b.vy) || 1
    // The gathered fire lets go backward as a jet; then the full fire behind him up the wire.
    if (d < E.jet) out.push({ name: 'jet', at: here, v: [E.wide * 1.3], trail: Array.from({ length: 12 }, (_, k) => [b.x - (b.vx / s) * E.jetLong * ((k + 1) / 12), b.y - (b.vy / s) * E.jetLong * ((k + 1) / 12), b.z] as V3) })
    else out.push({ name: 'fire', at: here, v: [E.wide], trail: behind(E.wireTail, 1) })
  }
  // HE CALLS HIS SHOT: the pointer's ring flickers on round the sign from the coil's mouth, stays through both banks, bursts outward at the hit.
  const sign = firedSign()
  if (ON.signRing && n >= f(N.coilOut) && n < f(N.signHit) + E.burst) {
    const d = n - f(N.coilOut), gone = n - f(N.signHit)
    if (gone >= 0) out.push({ name: 'burst.sign', at: sign.c, v: [sign.w, sign.h, E.reach * (gone / E.burst)] })
    else if (d >= E.steady || E.flicker.includes(Math.floor(d))) out.push({ name: 'ring.sign', at: sign.c, v: [sign.w, sign.h, 0] })
  }
  // The sign burns from his blow: alone until the kick back, and on through the dark.
  if (ON.signFire && n >= f(N.signHit)) out.push({ name: 'sign.fire', at: sign.c, v: [sign.w, sign.h, n, clamp((n - f(N.signHit)) / 8)] })
  // The pointer's ring on the right Street flipper: it wakes under his tip, and stays to the shot.
  if (n >= f(N.flipperOn) && n < f(N.click3) + E.jet) out.push({ name: 'ring.flipper', at: [RIGHT.pivot[0], RIGHT.pivot[1], F2], v: [trackAt('flipper.5', n), FLIP_REACH] })
  return out
}
export const draw: Draw = (at, out) => effectsAt(at.n).forEach((fx, i) => fxShapes(out, fx, i))
