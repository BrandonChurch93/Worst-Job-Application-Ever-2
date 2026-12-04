// scratch, unread (order 715), imported by nothing: would replace src/scenes/pinball/s04/effects.ts (md5 9db813a7490b1b81e9df24ab72357b10 at 7c484154); from t1/src/scenes/pinball/s04/effects.ts on the effects helper's machine; md5 of this file without this line bb433ba61aa8f561c1664134797daf42.
// PINBALL SCENE, HE PLAYS, the effects layer: which effect is called on which frame, with what numbers. pin_s04's file. A plain function of the frame;
// frames by name. The effects are the effects helper's (kit/fx.ts). Where the kit's call draws nothing yet (the ring, the click's light, the crown, the jet) a plain
// stand-in shape of pin_s04's is drawn beside it, each behind its own word in STAND, to be struck when the kit's is built.
import type { Draw } from '../contract'
import * as fx from '../kit/fx'
import { ballAt, frameOf, hasFrame, steelAt, trackAt } from '../kit/standin-s04-take'
import { F2, firedSign, fxShapes, hqDoor, type Fx, type V3 } from '../kit/standin-s04'
import { FLIP, FLIP_REACH, table } from '../../../table/layout'
import { burnSign, ringSign } from '../switches'
import { N, ringFrom } from './table'

// THE THINGS THAT CAN BE SWITCHED OFF ALONE in this sequence are the scene's (../switches, the wiring helper's file, changed on the director's word only):
// ringSign, the pointer's ring round the sign You're Fired and its burst at the hit; burnSign, the sign on fire from his blow.
// pin_s04's stand-in shapes beside the kit's calls that draw nothing yet. Strike a word when the kit's is built. (doorLamp struck: the table lights give HQ's door its warm lamp, their head d66445b7.)
export const STAND = { ring: false, click: false, doorLamp: false, crown: false, jet: false }
// The events of sequences before this one that an effect here counts from, by the take's name.
const BEFORE = { caughtFire: 'houseKick' } as const
// The named numbers of the effects, in frames unless said.
export const E = {
  // The one long body of flame on the wire eases in and out over this many frames.
  wireEase: 6,
  // The ring round the sign flickers on over these frames from the coil's mouth, then it stays; its burst outward at the hit runs this long.
  flicker: 8, burst: 10,
  // The sign's fire stands whole this many frames after his blow. THE HOLD (T88 M): from lampsOut it dies, and by click2 it is embers at this level,
  // so that HQ's door is the brightest thing in the hold.
  signUp: 8, signEmber: 0.12,
  // The coal: its glow as a coal (0 to 1), and the frames over which his fire sinks to it after the third blow.
  coal: 0.55, sink: 6,
  // THE WIND-UP (T88 A 2): the level of the flame on him on windUp's frame and on the last before click3, and how bright his glass's rim goes.
  wind: [0.35, 0.7], rim: 0.8,
  // THE HOLD: the level of the flame on him from click2 to doorLit, and from doorLit to windUp (the wind-up starts where the second stands).
  hold: [0.2, 0.35],
  // The click's light over his glass: its frames, and its width in balls as it opens and as it goes.
  click: 5, clickWide: [0.16, 0.42],
  // The ring's burst on the flipper runs this many frames from the click (the effects kit's number); the flipper's top lies this high over the floor.
  flipBurst: 8, top: 0.6,
  // The ring flickers this many frames before a click; the light over his glass comes on this many before it; the share of light the flipper's
  // blow under him throws on what stands by.
  tell: 6, jab: 2, under: 0.3,
  // A blow's flash: its frames, and the size of a small one (a slingshot's crack), of a ball and a half.
  blow: 6, crack: 0.5, sling: 0.8, jump: 0.35, jumpDies: 6,
  // On click2 the ring's line is this thick against the kit's own (the director, 5:13 AM: the flipper's flash does not wash him pale).
  thin: 0.5,
  // The sparks at the lip of the chute's mouth on bank.2 live this many frames.
  lip: 10,
  // The flash on the sign's face at signHit: its size (1 is about a ball and a half across) and how bright.
  face: 1.8, faceLevel: 1.6,
  // The run of flash up the wall from his strike to the sign's face: where each stands on that way (0 he, 1 the sign) and its size.
  join: [0.3, 0.55, 0.78], joinSize: [0.8, 1, 1.2],
  // The flash at the wall where he rams the house, round his glass: its size (the house takes a harder blow than a slingshot gives).
  ram: 1.8,
  // The flash at his rim where the steel ball strikes him (T103 c: seen on steelHit's own film picture): its size and how bright.
  steel: 1.3, steelLevel: 1.6,
  // The blow climbs the wall from his strike to the sign in this many frames: the sign's flash, its ring's burst and its fire wait for it.
  climb: 2,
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

// The first frame of the ring on the flipper: the tell before click2 (T67 b). The flipper is DEAD in the drop (T81) and dark until then.
const ringOn = (): number => frameOf(N.click2) - E.tell
// The stand-in shapes of a frame (see STAND), in the order they are drawn.
export const standInsAt = (n: number): Fx[] => {
  const f = frameOf, b = ballAt(n), here: V3 = [b.x, b.y, b.z], out: Fx[] = []
  const sign = firedSign()
  if (STAND.ring && ringSign && n >= f(ringFrom()) && n < f(N.signHit) + E.burst) {
    const d = n - f(ringFrom()), gone = n - f(N.signHit)
    if (gone >= 0) out.push({ name: 'burst.sign', at: sign.c, v: [sign.w, sign.h, 1.6 * (gone / E.burst)] })
    else if (d >= E.flicker || Math.floor(d) % 4 < 2) out.push({ name: 'ring.sign', at: sign.c, v: [sign.w, sign.h, 0] })
  }
  for (const name of [N.click2, N.click3]) {
    const age = n - f(name)
    if (STAND.click && age >= 0 && age < E.click) out.push({ name: 'click', at: here, v: [E.clickWide[0]! + (E.clickWide[1]! - E.clickWide[0]!) * (age / E.click)] })
  }
  if (STAND.ring && n >= ringOn() && n < f(N.click3) + E.jet && (n >= ringOn() + E.tell || Math.floor(n - ringOn()) % 4 < 2)) out.push({ name: 'ring.flipper', at: [RIGHT.pivot[0], RIGHT.pivot[1], F2], v: [trackAt('flipper.5', n), FLIP_REACH] })
  // The lamp over HQ's door has a light (the table-lights kit's) and no body yet: a small red body, so that what he points at is seen to light.
  if (STAND.doorLamp && n >= f(N.doorLit)) out.push({ name: 'door.lamp', at: hqDoor, v: [E.lamp] })
  const grow = clamp((n - f(N.doorLit)) / (f(N.click3) - f(N.doorLit)))
  if (STAND.crown && grow > 0 && n < f(N.click3)) out.push({ name: 'crown', at: here, v: [grow, n * 0.35] })
  const d = n - f(N.click3), s = Math.hypot(b.vx, b.vy) || 1
  if (STAND.jet && d >= 0 && d < E.jet) out.push({ name: 'jet', at: here, v: [E.wide * 1.3], trail: Array.from({ length: 12 }, (_, k) => [b.x - (b.vx / s) * E.jetLong * ((k + 1) / 12), b.y - (b.vy / s) * E.jetLong * ((k + 1) / 12), b.z] as V3) })
  return out
}

// The numbers of the flipper's blows on click3 and on click2 among the blows' flashes (the list below holds 0 to 7).
const BLOWS = 8, SAVE = 9, FACE = 10, JOIN = 11
export const draw: Draw = (at, out) => {
  const n = at.n, f = frameOf, ball = ballAt(n), was = (back: number) => ballAt(n - back)
  const lit = n - f(BEFORE.caughtFire), fire = { n, ball, was }
  const sign = firedSign(), signBox: fx.Box = { x: sign.c[0] - sign.w, y: sign.c[1] - sign.h, w: sign.w * 2, h: sign.h * 2, z: sign.c[2] }
  const a = (trackAt('flipper.5', n) * Math.PI) / 180
  // The way the right Street flipper lies from its pivot on this frame (the pivot is at its right end).
  const ux = -Math.cos(a), uy = Math.sin(a)

  // THE DARK (ruling R9) is the table-lights kit's, called by this sequence's table layer: every lamp out at lampsOut in one frame.

  // HIS FIRE. Full from the border to the steel ball's blow, a tail on the board, with the scorch of his way to the sign on the Street's floor
  // (and, while the take still has the wire: one long body of flame on it).
  if (n < f(N.stop)) {
    fx.burn(out, { ...fire, lit })
    if (hasFrame(N.wireOn) && hasFrame(N.coilIn)) fx.wireFire(out, Math.min(clamp((n - f(N.wireOn)) / E.wireEase), clamp((f(N.coilIn) - n) / E.wireEase)))
    if (n >= f(ringFrom())) fx.scorch(out, { was, frames: Math.min(E.scorch, n - f(ringFrom())) })
  } else if (n < f(N.windUp)) {
    // Stopped dead by the steel ball: his fire sinks to a coal, and a coal he stays down the slope, onto the dead flipper, through the save and the
    // catch (T81: the scene's low place). T63 a: the coal JUMPS ONCE on the door's light, his answer to it, and falls back.
    const sunk = clamp((n - f(N.stop)) / E.sink), door = n - f(N.doorLit)
    const gone = n - f(N.stop); { const b0 = ballAt(f(N.stop)), b1 = ballAt(f(N.stop) + 4); fx.snuff(out, { id: 1, at: b0, way: { x: b1.x - b0.x, y: b1.y - b0.y }, age: gone }) }
    if (gone < 3) { fx.burn(out, { ...fire, lit, level: gone < 1 ? 1 : gone < 2 ? 0.6 : 0.3, most: gone < 1 ? 1 : 0.5 }) } if (sunk < 1) fx.calm(out, sunk)
    if (false) {}
    // THE HOLD'S LEVELS (the picture and the sound's roar go by one list): a coal from the steel ball's blow to click2; the flipper's blow wakes a
    // small flame (E.hold[0]) from click2; ONE jump (E.hold[1]) on the door's light; the wind-up takes it on from there.
    else if (n >= f(N.click2)) fx.burn(out, { ...fire, lit, level: door >= 0 ? E.hold[1]! : E.hold[0]! })
    fx.coal(out, { ...fire, glow: Math.min(1, E.coal * sunk + (door >= 0 ? E.jump * Math.max(0, 1 - door / E.jumpDies) : 0)) })
  } else if (n < f(N.click3)) {
    // THE WIND-UP (T88 A 2): his fire rises with the wind-up, and with nothing else, a little more on every frame (T43): the coal's glow to full,
    // his glass filling with the fire's glow behind his arrow, its rim going white-gold, and a flame no larger than he (the kit's fire follows his
    // speed, and he is held). T63 k: before the jet his fire is never wider than one and a half of his width.
    const up = clamp((n - f(N.windUp) + 1) / (f(N.click3) - f(N.windUp)))
    fx.coal(out, { ...fire, glow: E.coal + (1 - E.coal) * up })
    fx.glow(out, { n, ball, level: up })
    fx.burn(out, { ...fire, lit, level: E.wind[0]! + (E.wind[1]! - E.wind[0]!) * up })
    fx.glassRing(out, { ball, k: E.rim * up })
  } else {
    // click3: the gathered fire lets go backward as a jet; then the comet's fire behind him to the wire.
    const d = n - f(N.click3)
    if (d < E.jet) fx.jet(out, { ...fire, age: d, frames: E.jet })
    fx.comet(out, { ...fire, lit: n - f(N.doorLit), air: d })
    // T88 A 3: what click3 buys is SEEN: his glass stays full of the fire's glow behind his arrow and its rim white-gold, so he is no dark ball
    // before his own jet and his arrow is read.
    fx.glow(out, { n, ball, level: 1 })
    fx.glassRing(out, { ball, k: E.rim })
  }

  // EVERY BLOW HAS ITS FLASH (the kit's blow: full on its own frame and in the picture on the next, the law of two frames): small at the two banks
  // and the kick back, a ball and a half at the sign and at each steel ball, where the two meet.
  // (name, size, the steel ball that strikes him there or 0)
  const blows: [string, number, number][] = [[N.bank1, E.crack, 0], [N.bank2, E.crack, 0], [N.signHit, E.ram, 0], [N.kickBack, E.crack, 0], [N.slingWire, E.sling, 0], ...N.steelHit.map((x, i): [string, number, number] => [x, E.steel, i + 1])]
  blows.forEach(([name, size, steel], id) => {
    if (!hasFrame(name)) return
    const age = n - f(name)
    if (age < 0 || age >= E.blow) return
    const b = ballAt(f(name)), s = steel ? steelAt(steel, f(name)) : null
    // (On signHit the flash at him stands behind and around his glass, never over it: his arrow is read in the ram; the sign's face has its own below.)
    fx.blow(out, { id, at: s ? { x: (b.x + s.x) / 2, y: (b.y + s.y) / 2, z: b.z + 0.5 } : { x: b.x, y: b.y, z: b.z + 0.5 }, age, size, frames: E.blow, around: name === N.signHit, level: s ? E.steelLevel : 1 })
  })

  // THE RAM (T102 g, way A): IT IS THE HOUSE HE RAMS. He strikes the firehouse's wall under the sign, some three balls from the sign's middle. On
  // signHit's own frame the blow's flash stands at the wall where he strikes (above, round his glass) with dust shaken from the wall over him; the
  // blow then RUNS UP THE WALL as a run of the same flash, each later than the one below it, and the sign's own flash, its ring's burst and its fire
  // FOLLOW it, E.climb frames after the blow. Nothing new stands at rest.
  { const age = n - f(N.signHit); if (age >= 0 && age < E.blow + E.climb) {
    const b = ballAt(f(N.signHit)), from = { x: b.x, y: b.y, z: b.z + 0.5 }
    fx.dust(out, { id: 0, from: { x0: b.x - 0.5, x1: b.x + 0.3, y: b.y, z: b.z + 1.6 }, age, level: 1.5 })
    E.join.forEach((t, i) => fx.blow(out, { id: JOIN + i, at: { x: from.x + (sign.c[0] - from.x) * t, y: from.y + (sign.c[1] - from.y) * t, z: from.z + (sign.c[2] - from.z) * t }, age: age - t * E.climb, size: E.joinSize[i] ?? 1, frames: E.blow, light: 0.3 }))
    fx.blow(out, { id: FACE, at: { x: sign.c[0], y: sign.c[1], z: sign.c[2] }, age: age - E.climb, size: E.face, frames: E.blow, level: E.faceLevel })
  } }

  // bank.2 is the lip of the chute's mouth in the top wall (T91 A 3): the lip is SEEN struck, sparks at it with the flash.
  if (hasFrame(N.bank2)) { const age = n - f(N.bank2), b = ballAt(f(N.bank2)); if (age >= 0 && age < E.lip) fx.sparks(out, { id: 0, at: { x: b.x, y: b.y }, age, frames: E.lip }) }

  // HE CALLS HIS SHOT: the pointer's ring flickers on round the sign from the first frame of his way to it, stays, bursts outward at the hit.
  if (ringSign && n >= f(ringFrom()) && n < f(N.signHit) + E.climb + E.burst) {
    const d = n - f(ringFrom()), gone = n - f(N.signHit) - E.climb
    if (gone >= 0) fx.ring(out, { round: signBox, state: 'burst', k: gone / E.burst, n })
    else if (d < E.flicker) fx.ring(out, { round: signBox, state: 'flicker', k: d / E.flicker, n })
    else fx.ring(out, { round: signBox, state: 'lit', k: 1, n })
  }
  // The sign burns from his blow: alone until the kick back; from lampsOut it dies and by click2 it is embers (T88 M), a plain function of n.
  if (burnSign && n >= f(N.signHit) + E.climb) {
    const die = clamp((n - f(N.lampsOut)) / Math.max(1, f(N.click2) - f(N.lampsOut))), fall = die * die * (3 - 2 * die)
    fx.roofFire(out, { n, model: 'street.firehouse', age: n - f(N.signHit) - E.climb, level: 1, embers: 1, edge: 1 })
  }

  // The pointer's ring on the right Street flipper (the kit's ring on a flipper, ruling T39: one closed line round its top). THE CLICK IS TOLD
  // (T67 b, T77 g): the ring flickers under him on the `tell` frames before each click, is solid on the click's own frame and bursts from it. At no
  // other time is it lit: the flipper is dead in the drop (T81), and in the hold HQ's door is the only thing that lights (T88 A 2).
  {
    const c2 = n - f(N.click2), c3 = n - f(N.click3), bat = { flipper: RIGHT, deg: trackAt('flipper.5', n), n }
    if (c3 >= 0 && c3 < 4) fx.flipperRing(out, { ...bat, state: 'streak', k: c3 / 4 })
    else if (c3 >= -E.tell && c3 < 0) fx.flipperRing(out, { ...bat, state: 'flicker', k: (c3 + E.tell) / E.tell })
    else if (c2 >= 0 && c2 < 4) fx.flipperRing(out, { ...bat, state: 'streak', k: c2 / 4 })
    else if (c2 >= -E.tell && c2 < 0) fx.flipperRing(out, { ...bat, state: 'flicker', k: (c2 + E.tell) / E.tell })
  }
  // The click's light lies ON the flipper where he is struck (T31 b, point 4): the place on the flipper's middle line nearest him, on its top.
  const along = (ball.x - RIGHT.pivot[0]) * ux + (ball.y - RIGHT.pivot[1]) * uy
  const under = { x: RIGHT.pivot[0] + ux * along, y: RIGHT.pivot[1] + uy * along, z: F2 + E.top }
  // click2 and click3: he is thrown by what he clicked: the flipper's blow UNDER him, a thing and no lift of the picture (the flipper's top is never
  // whiter than he; on click2 the flash stands under and beside him and does not wash him pale: the director, 5:13 AM).
  if (n >= f(N.click2)) fx.blow(out, { id: SAVE, at: under, age: n - f(N.click2), size: E.crack, frames: E.blow, light: E.under })
  if (n >= f(N.click3)) fx.blow(out, { id: BLOWS, at: under, age: n - f(N.click3), size: E.crack, frames: E.blow, light: E.under })
  // The light over his glass snaps on two frames before each click (T67 b 2; on click3 his point stays on the door, T77 g).
  ;[N.click2, N.click3].forEach((name, i) => { const age = n - f(name) + E.jab; if (age >= 0) fx.clickLight(out, { id: i + 1, at: { x: ball.x, y: ball.y, z: ball.z + 1 }, age }) })

  standInsAt(n).forEach((s, i) => fxShapes(out, s, i))
}
