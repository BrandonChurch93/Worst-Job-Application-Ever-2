// PINBALL SCENE, THE COMET, the effects layer. The effects are the effects builder's (kit/fx.ts); this cell calls them, at the levels and ages
// ../kit/s05-fx.ts gives for the frame. Each thing that breaks is its own call, so each is off alone by its switch (../kit/s05-shape.ts, Breaks).
// A call the kit has not built yet draws nothing and need not change when it is built. What breaks and what pays (shards, the flash, the gold flood,
// the coins) is the pay-out kit's (kit/fx-pay.ts, pin_fx_pay): each blow's own place and his way on its frame, fixed for the event's whole life.
import { since } from '../clock'
import type { Draw } from '../contract'
import * as kit from '../kit/fx'
import * as pay from '../kit/fx-pay'
import { FX, fx, type FxCall } from '../kit/s05-fx'
import { machine } from '../kit/s05-machine'
import { EV, FULL, type BallAt } from '../kit/s05-shape'
import { spanTake } from '../kit/s05-standin-take'

export const calls = (n: number): FxCall[] => fx(n, spanTake)
// The kit's place of a ball: x and y of its middle, z the height it rests at.
const placeOf = (b: BallAt): kit.Place => ({ x: b.x, y: b.y, z: b.z - 0.5 })
// The event he caught fire on, in sequence 3: the kit counts the age of his fire from it.
const LIT = 'houseKick'
// The first of the kit's ids for this span's blows.
const BLOW_ID = 50
const wayOf = (f: number): { x: number; y: number; z: number } => { const p = spanTake.ballAt(f - 1), q = spanTake.ballAt(f); return { x: q.x - p.x, y: q.y - p.y, z: q.z - p.z } }

export const draw: Draw = (a, out) => {
  const n = a.n
  const list = calls(n)
  const level = (name: string): number => list.find((c) => c.name === name)?.level ?? 0
  const age = (name: string): number => list.find((c) => c.name === name)?.age ?? -1
  const b = spanTake.ballAt(n)
  const ball = placeOf(b)
  // Where he was `back` frames ago. Over the cut into the pipe (the one leap of the span) his way is carried back from where he is, so that no fire
  // and no coin is drawn across the leap.
  const ride = spanTake.frameOf(EV.cutRide)
  const lapse = (back: number): number => spanTake.timeAt(n) - spanTake.timeAt(n - back)
  const was = (back: number): kit.Place => (n >= ride && n - back < ride ? { x: ball.x - b.vx * lapse(back), y: ball.y - b.vy * lapse(back), z: ball.z - b.vz * lapse(back) } : placeOf(spanTake.ballAt(n - back)))
  const m = machine(n, spanTake)
  // The lamps and the dark are the light kit's (the table cell's one call); this cell draws only what burns and breaks.
  const fire = level(FX.comet)
  if (fire > 0) {
    kit.comet(out, { n, ball, was, lit: since(n, LIT), air: b.st === 'air' ? n - spanTake.frameOf(n >= spanTake.frameOf(EV.roof) ? EV.roof : EV.throw) : 0, level: fire })
    kit.crown(out, { n, ball, was, k: Math.min(1, b.speed / FULL) })
  }
  if (level(FX.jetFlare) > 0) kit.jet(out, { n, ball, was, age: age(FX.jetFlare), frames: spanTake.frameOf(EV.torn) - spanTake.frameOf(EV.blow) })
  if (level(FX.doorWreck) > 0) pay.shards(out, { id: 1, at: placeOf(spanTake.ballAt(spanTake.frameOf(EV.torn))), way: wayOf(spanTake.frameOf(EV.torn)), age: age(FX.doorWreck), ball })
  const gold = list.find((c) => c.name === FX.goldFlood)
  if (gold?.at) pay.goldFlood(out, { from: { x: gold.at[0] - 1, y: gold.at[1], w: 2, h: 0.1, z: gold.at[2] }, k: gold.level })
  if (level(FX.glow) > 0) kit.glassRing(out, { ball, k: level(FX.glow) })
  // The pay-out is paid to him (ruling T47): the floors pay as he climbs, the roof's burst throws him out and he flies and rolls on its coins to the pipe.
  const seenBall = level(FX.glow) > 0 ? undefined : ball
  pay.jackpotCoins(out, seenBall ? { n, ball: seenBall } : { n })
  pay.streamCoins(out, { n, ball, was: was(1) })
  // Shot 5.6 alone: the coins that go into the pipe behind him, gone before its last six frames (the pay-out kit reads the names itself).
  pay.pipeCoins(out, { n, ball, was: was(1) })
  // THE BLOWS OF THE SPAN, each held on its name's frame and the three after, dying (ruling T48, point 6, made exact 4:13 AM): the ramp's throw, the
  // revolving door, the roof's burst, the gate of Corporate's drain. The kit's blow is full on its own frame; its height is the floor and half a ball.
  const blowAt = (name: string): kit.Place => { const p = spanTake.ballAt(spanTake.frameOf(name)); return { x: p.x, y: p.y, z: p.z } }
  pay.flash(out, { at: placeOf(spanTake.ballAt(spanTake.frameOf(EV.blow))), age: n - spanTake.frameOf(EV.blow), gold: true, ball })
  ;[EV.blow, EV.throw, EV.roof, EV.drain].forEach((name, i) => kit.blow(out, { id: BLOW_ID + i, at: blowAt(name), age: n - spanTake.frameOf(name) }))
  pay.shards(out, { id: 2, at: placeOf(spanTake.ballAt(spanTake.frameOf(EV.doorsIn))), way: wayOf(spanTake.frameOf(EV.doorsIn)), age: n - spanTake.frameOf(EV.doorsIn), ball })
  pay.coins(out, { id: 20, at: placeOf(spanTake.ballAt(spanTake.frameOf(EV.torn))), age: n - spanTake.frameOf(EV.torn), count: 14, ball })
  if (level(FX.works) > 0) for (const id of [0, 1, 2]) kit.fireworks(out, { id, at: { x: 6 + id * 4, y: spanTake.ballAt(spanTake.frameOf(EV.blow)).y + id }, age: age(FX.works) - id * 8, colour: id })
}
