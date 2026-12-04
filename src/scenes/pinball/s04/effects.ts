// PINBALL SCENE, HE PLAYS, the effects layer: which effect is called on which frame, with what numbers. pin_s04's file. A plain function of the frame;
// frames by name. The effects are the effects helper's (kit/fx.ts). Where the kit's call draws nothing yet (the ring, the click's light, the crown, the jet) a plain
// stand-in shape of pin_s04's is drawn beside it, each behind its own word in STAND, to be struck when the kit's is built.
import type { Draw } from '../contract'
import * as fx from '../kit/fx'
import { ballAt, frameOf, hasFrame, steelAt, trackAt } from '../kit/standin-s04-take'
import { F2, firedSign, fxShapes, hqDoor, type Fx, type V3 } from '../kit/standin-s04'
import { FLIP, FLIP_REACH, table } from '../../../table/layout'
import { burnSign, ringSign } from '../switches'
import { N } from './table'

// THE THINGS THAT CAN BE SWITCHED OFF ALONE in this sequence are the scene's (../switches, the wiring helper's file, changed on the director's word only):
// ringSign, the pointer's ring round the sign You're Fired and its burst at the hit; burnSign, the sign on fire from his blow.
// pin_s04's stand-in shapes beside the kit's calls that draw nothing yet. Strike a word when the kit's is built.
export const STAND = { ring: false, click: false, doorLamp: true, crown: false, jet: false }
// The events of sequences before this one that an effect here counts from, by the take's name.
const BEFORE = { caughtFire: 'houseKick' } as const
// The named numbers of the effects, in frames unless said.
export const E = {
  // The one long body of flame on the wire eases in and out over this many frames.
  wireEase: 6,
  // The ring round the sign flickers on over these frames from the coil's mouth, then it stays; its burst outward at the hit runs this long.
  flicker: 8, burst: 10,
  // The sign's fire stands whole this many frames after his blow.
  signUp: 8,
  // The coal: its glow as a coal (0 to 1), and the frames over which his fire sinks to it after the third blow.
  coal: 0.55, sink: 6,
  // In the hold his fire has risen this far (0 to 1) by the time the door's lamp lights.
  early: 0.35,
  // The ring on the flipper flickers awake under his tip over this many frames, and is lit this long before he is on the flipper.
  wake: 8, ahead: 6,
  // The click's light over his glass: its frames, and its width in balls as it opens and as it goes.
  click: 5, clickWide: [0.16, 0.42],
  // The ring's burst on the flipper runs this many frames from the click (the effects kit's number); the flipper's top lies this high over the floor.
  flipBurst: 8, top: 0.6,
  // The ring flickers this many frames before a click; the light over his glass comes on this many before it; the share of light the flipper's
  // blow under him throws on what stands by.
  tell: 6, jab: 2, under: 0.3,
  // A blow's flash: its frames, and the size of a small one (a slingshot's crack), of a ball and a half.
  blow: 6, crack: 0.5, sling: 0.8, jump: 0.35, jumpDies: 6, holdFire: [0.24, 0.38],
  // The jet at click3: its frames.
  jet: 6,
  // The scorch trail on the Street's floor: how many frames of his way it keeps.
  scorch: 90,
  // The stand-ins' own: the jet's width and length in balls.
  wide: 0.42, jetLong: 2.6,
  // The stand-in body of the lamp over HQ's door: its half width in balls.
  lamp: 0.7
}
const clamp = (u: number): number => Math.min(1, Math.max(0, u))
const RIGHT = table.flippers.find((x) => x.tier === 2 && x.side === 'right')!

// The first frame of the ring on the flipper.
const ringOn = (): number => frameOf(N.flipperOn) - E.ahead - E.wake
// The stand-in shapes of a frame (see STAND), in the order they are drawn.
export const standInsAt = (n: number): Fx[] => {
  const f = frameOf, b = ballAt(n), here: V3 = [b.x, b.y, b.z], out: Fx[] = []
  const sign = firedSign()
  if (STAND.ring && ringSign && n >= f(N.coilOut) && n < f(N.signHit) + E.burst) {
    const d = n - f(N.coilOut), gone = n - f(N.signHit)
    if (gone >= 0) out.push({ name: 'burst.sign', at: sign.c, v: [sign.w, sign.h, 1.6 * (gone / E.burst)] })
    else if (d >= E.flicker || Math.floor(d) % 4 < 2) out.push({ name: 'ring.sign', at: sign.c, v: [sign.w, sign.h, 0] })
  }
  for (const name of [N.click2, N.click3]) {
    const age = n - f(name)
    if (STAND.click && age >= 0 && age < E.click) out.push({ name: 'click', at: here, v: [E.clickWide[0]! + (E.clickWide[1]! - E.clickWide[0]!) * (age / E.click)] })
  }
  if (STAND.ring && n >= ringOn() && n < f(N.click3) + E.jet && (n >= ringOn() + E.wake || Math.floor(n - ringOn()) % 4 < 2)) out.push({ name: 'ring.flipper', at: [RIGHT.pivot[0], RIGHT.pivot[1], F2], v: [trackAt('flipper.5', n), FLIP_REACH] })
  // The lamp over HQ's door has a light (the table-lights kit's) and no body yet: a small red body, so that what he points at is seen to light.
  if (STAND.doorLamp && n >= f(N.doorLit)) out.push({ name: 'door.lamp', at: hqDoor, v: [E.lamp] })
  const grow = clamp((n - f(N.doorLit)) / (f(N.click3) - f(N.doorLit)))
  if (STAND.crown && grow > 0 && n < f(N.click3)) out.push({ name: 'crown', at: here, v: [grow, n * 0.35] })
  const d = n - f(N.click3), s = Math.hypot(b.vx, b.vy) || 1
  if (STAND.jet && d >= 0 && d < E.jet) out.push({ name: 'jet', at: here, v: [E.wide * 1.3], trail: Array.from({ length: 12 }, (_, k) => [b.x - (b.vx / s) * E.jetLong * ((k + 1) / 12), b.y - (b.vy / s) * E.jetLong * ((k + 1) / 12), b.z] as V3) })
  return out
}

// How far his fire has gathered in the hold, 0 to 1: from the cut to the door's light it rises to E.early, then to full at click3.
const gather = (n: number): number => {
  const cut = frameOf(N.cutShoulder), door = frameOf(N.doorLit), click = frameOf(N.click3)
  // T63 a: his fire JUMPS ONCE on the door's light and falls back onto its rise.
  const jump = n >= door ? E.jump * Math.max(0, 1 - (n - door) / E.jumpDies) : 0
  return Math.min(1, (n < door ? E.early * clamp((n - cut + 1) / (door - cut)) : E.early + (1 - E.early) * clamp((n - door + 1) / (click - door))) + jump)
}
// The number of the flipper's blow on click3 among the blows' flashes (the list below holds 0 to 7).
const BLOWS = 8
export const draw: Draw = (at, out) => {
  const n = at.n, f = frameOf, ball = ballAt(n), was = (back: number) => ballAt(n - back)
  const lit = n - f(BEFORE.caughtFire), fire = { n, ball, was }
  const sign = firedSign(), signBox: fx.Box = { x: sign.c[0] - sign.w, y: sign.c[1] - sign.h, w: sign.w * 2, h: sign.h * 2, z: sign.c[2] }
  const a = (trackAt('flipper.5', n) * Math.PI) / 180
  // The way the right Street flipper lies from its pivot on this frame (the pivot is at its right end).
  const ux = -Math.cos(a), uy = Math.sin(a)

  // THE DARK (ruling R9) is the table-lights kit's, called by this sequence's table layer: every lamp out at lampsOut in one frame.

  // HIS FIRE. Full from the border to the third steel ball's blow: one long body of flame on the wire (4.1), a helix on the coil's glass (4.2, the
  // fire's own trail round the turns), a tail on the board, with the scorch of his way on the Street's floor.
  if (n < f(N.stop)) {
    fx.burn(out, { ...fire, lit })
    fx.wireFire(out, Math.min(clamp((n - f(N.wireOn)) / E.wireEase), clamp((f(N.coilIn) - n) / E.wireEase)))
    if (n >= f(N.coilOut)) fx.scorch(out, { was, frames: Math.min(E.scorch, n - f(N.coilOut)) })
  } else if (n < f(N.cutShoulder)) {
    // Stopped dead by the third: his fire sinks to a coal, and a coal he stays down the slope, onto the flipper and through the catch.
    const sunk = clamp((n - f(N.stop)) / E.sink)
    if (sunk < 1) { fx.burn(out, { ...fire, lit, level: 1 - sunk }); fx.calm(out, sunk) }
    fx.coal(out, { ...fire, glow: E.coal * sunk })
  } else if (n < f(N.click3)) {
    // THE DECISION (T43): his fire rises from the FIRST frame of the hold, slowly to the door's light and then faster to full at click3, with its
    // crown of flame on the rim: something gathers on every frame.
    const grow = gather(n)
    fx.coal(out, { ...fire, glow: E.coal + (1 - E.coal) * grow })
    // T63 k: before the jet his fire is never wider than one and a half of his width: the flame is held under `holdFire`, which itself rises a little on every frame.
    const held = Math.min(grow, E.holdFire[0]! + (E.holdFire[1]! - E.holdFire[0]!) * clamp((n - f(N.cutShoulder)) / (f(N.click3) - f(N.cutShoulder))))
    fx.burn(out, { ...fire, lit: n - f(N.cutShoulder), level: held })
    fx.crown(out, { ...fire, k: held })
  } else {
    // click3: the gathered fire lets go backward as a jet; then the comet's fire behind him to the wire.
    const d = n - f(N.click3)
    if (d < E.jet) fx.jet(out, { ...fire, age: d, frames: E.jet })
    fx.comet(out, { ...fire, lit: n - f(N.doorLit), air: d })
  }

  // EVERY BLOW HAS ITS FLASH (the kit's blow: full on its own frame and in the picture on the next, the law of two frames): small at the two banks
  // and the kick back, a ball and a half at the sign and at each steel ball, where the two meet.
  // (name, size, the steel ball that strikes him there or 0)
  const blows: [string, number, number][] = [[N.bank1, E.crack, 0], [N.bank2, E.crack, 0], [N.signHit, 1, 0], [N.kickBack, E.crack, 0], [N.slingWire, E.sling, 0], ...N.steelHit.map((x, i): [string, number, number] => [x, 1, i + 1])]
  blows.forEach(([name, size, steel], id) => {
    if (!hasFrame(name)) return
    const age = n - f(name)
    if (age < 0 || age >= E.blow) return
    const b = ballAt(f(name)), s = steel ? steelAt(steel, f(name)) : null
    fx.blow(out, { id, at: s ? { x: (b.x + s.x) / 2, y: (b.y + s.y) / 2, z: b.z + 0.5 } : { x: b.x, y: b.y, z: b.z + 0.5 }, age, size, frames: E.blow })
  })

  // HE CALLS HIS SHOT: the pointer's ring flickers on round the sign from the coil's mouth, stays through both banks, bursts outward at the hit.
  if (ringSign && n >= f(N.coilOut) && n < f(N.signHit) + E.burst) {
    const d = n - f(N.coilOut), gone = n - f(N.signHit)
    if (gone >= 0) fx.ring(out, { round: signBox, state: 'burst', k: gone / E.burst, n })
    else if (d < E.flicker) fx.ring(out, { round: signBox, state: 'flicker', k: d / E.flicker, n })
    else fx.ring(out, { round: signBox, state: 'lit', k: 1, n })
  }
  // The sign burns from his blow: alone until the kick back, and on through the dark.
  if (burnSign && n >= f(N.signHit)) fx.roofFire(out, { n, model: 'street.firehouse', age: n - f(N.signHit), level: clamp((n - f(N.signHit)) / E.signUp) })

  // The pointer's ring on the right Street flipper (the kit's ring on a flipper, ruling T39: one closed line round its top): it wakes under his tip,
  // is lit to click2, bursts on the click's frame, is lit again through the hold and bursts at click3.
  if (n >= ringOn() && n < f(N.click3) + E.flipBurst) {
    const d = n - ringOn(), c2 = n - f(N.click2), c3 = n - f(N.click3), bat = { flipper: RIGHT, deg: trackAt('flipper.5', n), n }
    // The click is TOLD (T67 b, T77 g): the ring flickers under him on the `tell` frames before each click and is solid on the click's own frame.
    if (c3 >= 0) fx.flipperRing(out, { ...bat, state: 'burst', k: c3 / E.flipBurst })
    else if (c3 >= -E.tell) fx.flipperRing(out, { ...bat, state: 'flicker', k: (c3 + E.tell) / E.tell })
    else if (c2 >= 0 && c2 < E.flipBurst) fx.flipperRing(out, { ...bat, state: 'burst', k: c2 / E.flipBurst })
    else if (c2 >= -E.tell && c2 < 0) fx.flipperRing(out, { ...bat, state: 'flicker', k: (c2 + E.tell) / E.tell })
    else if (d < E.wake) fx.flipperRing(out, { ...bat, state: 'flicker', k: d / E.wake })
    else fx.flipperRing(out, { ...bat, state: 'lit', k: 1 })
  }
  // The click's light lies ON the flipper where he is struck (T31 b, point 4): the place on the flipper's middle line nearest him, on its top.
  const along = (ball.x - RIGHT.pivot[0]) * ux + (ball.y - RIGHT.pivot[1]) * uy
  const under = { x: RIGHT.pivot[0] + ux * along, y: RIGHT.pivot[1] + uy * along, z: F2 + E.top }
  // click2: its light on the flipper. click3: he is thrown by what he clicked: the flipper's blow UNDER him, a thing and no lift of the picture
  // (the flipper's top is never whiter than he).
  if (n >= f(N.click2)) fx.clickLight(out, { id: 0, at: under, age: n - f(N.click2) })
  if (n >= f(N.click3)) fx.blow(out, { id: BLOWS, at: under, age: n - f(N.click3), size: E.crack, frames: E.blow, light: E.under })
  // The light over his glass snaps on two frames before each click (T67 b 2; on click3 his point stays on the door, T77 g).
  ;[N.click2, N.click3].forEach((name, i) => { const age = n - f(name) + E.jab; if (age >= 0) fx.clickLight(out, { id: i + 1, at: { x: ball.x, y: ball.y, z: ball.z + 1 }, age }) })

  standInsAt(n).forEach((s, i) => fxShapes(out, s, i))
}
