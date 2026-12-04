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
import { THROWER, TOWER, spanTake } from '../kit/s05-standin-take'

export const calls = (n: number): FxCall[] => fx(n, spanTake)
// The kit's place of a ball: x and y of its middle, z the height it rests at.
const placeOf = (b: BallAt): kit.Place => ({ x: b.x, y: b.y, z: b.z - 0.5 })
// The event he caught fire on, in sequence 3: the kit counts the age of his fire from it.
const LIT = 'houseKick'
// The first of the kit's ids for this span's blows.
const BLOW_ID = 50
// THE RAMP'S THROW (rulings T60 E, T73 a): the frames his fire is let go behind him as a jet; how large the sparks at the ramp's lip are (a share of
// the kit's burst) and in how many frames they are past their peak; the level of the puff of dust at the ramp's foot.
const THROW = { jet: 4, sparks: 0.6, quick: 3, dust: 1.5, flash: 1.5, light: 0.2 }
// hqStrike's flare round him: its size against the kit's flare, and the share of its light on what stands by (the scene's largest lift).
const STRIKE = { size: 1.8, light: 3 }
// In the pipe his fire streaks the whole length of the frame (ruling T66 l): the most his fire's body is long there, in balls.
const PIPE = { long: 16 }
// HIS LIGHT CLIMBING HQ (ruling T66 a and c): while HQ carries him a core of light is seen behind the panes at his own height, by light only; and each
// floor is a blow on its own frame, each larger than the last, the roof's the largest. Sizes are shares of the kit's flare (1 is a ball and a half).
const CLIMB = { core: 0.6, light: 0.5, first: 1, step: 0.2, roof: 2.6, before: 0.1 }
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
    kit.comet(out, { n, ball, was, lit: since(n, LIT), air: b.st === 'air' ? n - spanTake.frameOf(n >= spanTake.frameOf(EV.roof) ? EV.roof : EV.throw) : 0, level: fire, ...(n >= ride ? { long: PIPE.long, near: [0, 0] as const } : {}) })
    kit.crown(out, { n, ball, was, k: Math.min(1, b.speed / FULL) })
  }
  if (level(FX.jetFlare) > 0) kit.jet(out, { n, ball, was, age: age(FX.jetFlare), frames: spanTake.frameOf(EV.torn) - spanTake.frameOf(EV.blow) })
  if (level(FX.doorWreck) > 0) pay.shards(out, { id: 1, at: placeOf(spanTake.ballAt(spanTake.frameOf(EV.torn))), way: wayOf(spanTake.frameOf(EV.torn)), age: age(FX.doorWreck), ball })
  const gold = list.find((c) => c.name === FX.goldFlood)
  if (gold?.at) pay.goldFlood(out, { from: { x: gold.at[0] - 1, y: gold.at[1], w: 2, h: 0.1, z: gold.at[2] }, k: gold.level })
  // No ring of his glass stands in the doorway once HQ has him (ruling T76 a): inside he is told by his light climbing behind the panes, below.
  // The pay-out is paid to him (ruling T47): the floors pay as he climbs, the roof's burst throws him out and he flies and rolls on its coins to the pipe.
  const seenBall = level(FX.glow) > 0 ? undefined : ball
  pay.jackpotCoins(out, seenBall ? { n, ball: seenBall } : { n })
  pay.streamCoins(out, { n, ball, was: was(1) })
  // Shot 5.6 alone: the coins that go into the pipe behind him, gone before its last six frames (the pay-out kit reads the names itself).
  pay.pipeCoins(out, { n, ball, was: was(1) })
  // THE BLOWS OF THE SPAN, each held on its name's frame and the three after, dying (ruling T48, point 6, made exact 4:13 AM): the ramp's throw, the
  // revolving door, the roof's burst, the gate of Corporate's drain. The kit's blow is full on its own frame; its height is the floor and half a ball.
  const blowAt = (name: string): kit.Place => { const p = spanTake.ballAt(spanTake.frameOf(name)); return { x: p.x, y: p.y, z: p.z } }
  // hqStrike, the scene's largest (rulings T66 e, T67 a): the pay-out's gold flash at the door, and the kit's flare as a halo BEHIND AND ROUND his
  // glass, nothing of it over him, its light on all that stands by.
  pay.flash(out, { at: placeOf(spanTake.ballAt(spanTake.frameOf(EV.blow))), age: n - spanTake.frameOf(EV.blow), gold: true, ball })
  // The flash lies over the whole frame on the name's own frame and dies on the three after, open round his glass (ruling T66 e).
  pay.flash(out, { at: placeOf(spanTake.ballAt(spanTake.frameOf(EV.blow))), age: n - spanTake.frameOf(EV.blow), gold: true, ball, fill: 0, life: 1, fade: 3 })
  kit.blow(out, { id: BLOW_ID, at: blowAt(EV.blow), age: n - spanTake.frameOf(EV.blow), size: STRIKE.size, around: true, light: STRIKE.light })
  // The ramp's throw (rulings T73 a, T76 b): a flash at the ramp's lip, a thing there and no lift of the whole picture's light.
  kit.blow(out, { id: BLOW_ID + 1, at: { x: THROWER.lip[0], y: THROWER.lip[1], z: THROWER.lip[2] }, age: n - spanTake.frameOf(EV.throw), size: 1, level: THROW.flash, light: THROW.light })
  kit.blow(out, { id: BLOW_ID + 2, at: blowAt(EV.roof), age: n - spanTake.frameOf(EV.roof), size: CLIMB.roof })
  kit.blow(out, { id: BLOW_ID + 3, at: blowAt(EV.drain), age: n - spanTake.frameOf(EV.drain) })
  // THE CUT INTO THE PIPE COMES OUT OF A FLASH (ruling T64 d, on drainIn by the director's word of 4:25): the white grows from the blow at the
  // drain's gate over the whole frame in two frames, holds to the cut and dies in the pipe's first two. By light only; he stands open in it.
  const gate = spanTake.frameOf(EV.drain)
  pay.flash(out, { at: placeOf(spanTake.ballAt(gate)), age: n - gate, ball, fill: 2, life: ride - gate, fade: 2 })
  // THE RAMP THROWS HIM (ruling T73 a): on the throw's frame and the three after his fire is let go behind him as a jet, sparks leave the ramp's lip
  // and a puff of dust its foot. The ramp's own snap is the parts builder's.
  const thrown = n - spanTake.frameOf(EV.throw)
  kit.jet(out, { n, ball, was, age: thrown, frames: THROW.jet })
  kit.sparks(out, { id: BLOW_ID + 4, at: { x: THROWER.lip[0], y: THROWER.lip[1] }, age: thrown, quick: THROW.quick, size: THROW.sparks })
  kit.dust(out, { id: BLOW_ID + 5, from: { x0: THROWER.foot[0], x1: THROWER.foot[0], y: THROWER.foot[1], z: THROWER.foot[2] - 0.5 }, age: thrown, level: THROW.dust, puff: true })
  // He comes down on the red carpet (winLand): a puff of dust where he lands, the cause of what the landing costs him.
  const land = spanTake.ballAt(spanTake.frameOf(EV.winLand))
  kit.dust(out, { id: BLOW_ID + 6, from: { x0: land.x, x1: land.x, y: land.y, z: land.z - 0.5 }, age: n - spanTake.frameOf(EV.winLand), level: THROW.dust, puff: true })
  // THE LIFT'S SEVEN BLOWS (rulings T66 c, T75 i): each floor is a blow on its own frame before the panes at his height, larger floor by floor, the
  // roof's the largest. His light climbing behind the panes is the light kit's (ruling T66 a); no arrow is drawn there.
  const first = spanTake.frameOf(EV.window), roof = spanTake.frameOf(EV.roof)
  // Where he is on every picture of the tower (ruling T79 b): one small white core before the panes at his own height, climbing with him, by light only.
  if (n >= spanTake.frameOf(EV.doorsIn) && n < roof && b.y < TOWER.front) kit.blow(out, { id: BLOW_ID + 10, at: { x: b.x, y: TOWER.front + CLIMB.before, z: b.z - 0.5 }, age: 0, size: CLIMB.core, light: CLIMB.light })
  for (let k = 0; k < TOWER.floors; k++) {
    const on = first + k * TOWER.floor
    const p = spanTake.ballAt(on)
    kit.blow(out, { id: BLOW_ID + 11 + k, at: { x: p.x, y: TOWER.front + CLIMB.before, z: p.z - 0.5 }, age: n - on, size: CLIMB.first + CLIMB.step * k })
  }
  // The glass of HQ's front flies ahead of him as the roof's burst throws him out through it (rulings T75 h, T80 c; the pay-out kit's, behind its switch).
  const outAt = spanTake.frameOf(EV.roof)
  pay.shards(out, { id: 3, at: pay.hqPanes.at, way: wayOf(outAt + 2), age: n - outAt, ball })
  pay.shards(out, { id: 2, at: placeOf(spanTake.ballAt(spanTake.frameOf(EV.doorsIn))), way: wayOf(spanTake.frameOf(EV.doorsIn)), age: n - spanTake.frameOf(EV.doorsIn), ball })
  pay.coins(out, { id: 20, at: placeOf(spanTake.ballAt(spanTake.frameOf(EV.torn))), age: n - spanTake.frameOf(EV.torn), count: 14, ball })
  if (level(FX.works) > 0) for (const id of [0, 1, 2]) kit.fireworks(out, { id, at: { x: 6 + id * 4, y: spanTake.ballAt(spanTake.frameOf(EV.blow)).y + id }, age: age(FX.works) - id * 8, colour: id })
}
