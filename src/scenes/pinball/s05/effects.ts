// PINBALL SCENE, THE COMET, the effects layer. The effects are the effects builder's (kit/fx.ts); this cell calls them, at the levels and ages
// ../kit/s05-fx.ts gives for the frame. Each thing that breaks is its own call, so each is off alone by its switch (../kit/s05-shape.ts, Breaks).
// A call the kit has not built yet draws nothing and need not change when it is built. What breaks and what pays (shards, the flash, the gold flood,
// the coins) is the pay-out kit's (kit/fx-pay.ts, pin_fx_pay): each blow's own place and his way on its frame, fixed for the event's whole life.
import { at, has, since } from '../clock'
import type { Draw } from '../contract'
import * as kit from '../kit/fx'
import * as pay from '../kit/fx-pay'
import { FX, fx, type FxCall } from '../kit/s05-fx'
import { machine } from '../kit/s05-machine'
import { EV, FULL, type BallAt } from '../kit/s05-shape'
import { THROWER, spanTake } from '../kit/s05-standin-take'

export const calls = (n: number): FxCall[] => fx(n, spanTake)
// The kit's place of a ball: x and y of its middle, z the height it rests at.
const placeOf = (b: BallAt): kit.Place => ({ x: b.x, y: b.y, z: b.z - 0.5 })
// The event he caught fire on, in sequence 3: the kit counts the age of his fire from it.
const LIT = 'houseKick'
// HIS STATE IS ONE ACROSS THE BORDER (the director's ruling of 6:09 AM MT Dec 4): sequence 4 hands him over off the last flip (click3) with his
// glass full of his fire's glow, its rim white-gold and the jet of the flip behind him; this span takes him up so and lets it fall only with a
// cause the viewer sees: the ramp throws him and his fire is let go behind him. `jet`: the frames of the flip's jet, counted from click3;
// `glow`, `rim`: his glass as sequence 4 leaves it; `fall`: the frames from the ramp's throw over which the two fall away in the air.
// The comet counts his frames off the flipper as sequence 4 does while he rolls to the ramp.
const HANDED = { click: 'click3', lit: 'doorLit', jet: 6, glow: 1, rim: 0.8, fall: 8 }
// The first of the kit's ids for this span's blows.
const BLOW_ID = 50
// THE RAMP'S THROW (rulings T60 E, T73 a): the frames his fire is let go behind him as a jet; how large the sparks at the ramp's lip are (a share of
// the kit's burst) and in how many frames they are past their peak; the level of the puff of dust at the ramp's foot.
const THROW = { jet: 4, sparks: 0.6, quick: 3, dust: 1.5, flash: 1.5, light: 0.2 }
// hqStrike's flare round him: its size against the kit's flare, and the share of its light on what stands by (the scene's largest lift).
const STRIKE = { size: 1.8, light: 3 }
// In the pipe his fire streaks the whole length of the frame (ruling T66 l): the most his fire's body is long there, in balls.
const PIPE = { long: 16 }
// HE CLIMBING HQ (rulings T85 b 4, T93 a): the white halo round his glass on every frame of the climb: its size against the kit's flare (1 is a ball
// and a half), how bright, and the share of its light on what stands by; `glow`: how full his glass is of his fire's glow there. The floors' white
// flashes round him and their gold are the pay-out kit's and the light kit's (T85 b 2); the roof's burst is the largest blow of the tower.
const CLIMB = { core: 0.9, level: 2, light: 0.3, roof: 2.6, glow: 1 }
// THE DRAIN'S WHITE (rulings T88 E, T93 e): it begins on drainIn, never before its cause, rises over the frames to the cut and stands across it:
// the share of its run it has on drainIn's own frame (a film picture: so the white is seen on its cause's frame and the cut itself lifts little),
// the frames of the pipe it still stands white, and the frames it falls in after them. Before drainIn only his own light lies on the mouth's rim.
const WHITE = { lead: 0.5, stand: 2, fade: 2 }
// The join with Thursday's film: his glass's glow holds until `hold` frames before the span's end and falls evenly over them to none on the last frame, with his fire.
const JOIN = { hold: 4 }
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
  // Frames since the last flip (sequence 4's click3), by the take's name.
  const flip = has(HANDED.click) ? n - at(HANDED.click) : HANDED.jet
  const fire = level(FX.comet)
  if (fire > 0) {
    kit.comet(out, { n, ball, was, lit: has(HANDED.lit) ? n - at(HANDED.lit) : since(n, LIT), air: b.st === 'air' ? n - spanTake.frameOf(n >= spanTake.frameOf(EV.roof) ? EV.roof : EV.throw) : b.st === 'roll' && n < spanTake.frameOf(EV.throw) ? Math.max(0, flip) : 0, level: fire, ...(n >= spanTake.frameOf(EV.winLand) && n < ride ? { under: true } : {}), ...(n >= ride ? { long: PIPE.long, near: [0, 0] as const } : {}) })
    kit.crown(out, { n, ball, was, k: Math.min(1, b.speed / FULL) })
  }
  // The flip's jet runs out behind him, and his glass is held as sequence 4 hands it over, until the ramp throws him.
  if (flip >= 0 && flip < HANDED.jet) kit.jet(out, { n, ball, was, age: flip, frames: HANDED.jet })
  const held = Math.max(0, Math.min(1, 1 - (n - spanTake.frameOf(EV.throw)) / HANDED.fall))
  if (held > 0) {
    kit.glow(out, { n, ball, level: HANDED.glow * held })
    kit.glassRing(out, { ball, k: HANDED.rim * held })
  }
  if (level(FX.jetFlare) > 0) kit.jet(out, { n, ball, was, age: age(FX.jetFlare), frames: spanTake.frameOf(EV.torn) - spanTake.frameOf(EV.blow) })
  if (level(FX.doorWreck) > 0) pay.shards(out, { id: 1, at: placeOf(spanTake.ballAt(spanTake.frameOf(EV.torn))), way: wayOf(spanTake.frameOf(EV.torn)), age: age(FX.doorWreck), ball })
  const gold = list.find((c) => c.name === FX.goldFlood)
  if (gold?.at) pay.goldFlood(out, { from: { x: gold.at[0] - 1, y: gold.at[1], w: 2, h: 0.1, z: gold.at[2] }, k: gold.level })
  // No ring of his glass stands in the doorway once HQ has him (ruling T76 a): inside he is told by his light climbing behind the panes, below.
  // The pay-out is paid to him (ruling T47): the floors pay as he climbs, the roof's burst throws him out and he flies and rolls on its coins to the pipe.
  // His place on every frame of the climb is handed to the pay-out (ruling T85 b): the gold is open round him, each floor's white flash stands round
  // him, and no coin leaves from his column.
  const climbs = n >= spanTake.frameOf(EV.window) && n < spanTake.frameOf(EV.roof)
  pay.jackpotCoins(out, { n, ball, ...(climbs ? { column: ball } : {}) })
  // His column of HQ's front breaks one floor ahead of him (ruling T95): its small shards are the pay-out kit's, by the take's names.
  pay.columnShards(out, { n, ball })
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
  // The roof's burst stands round his glass and not on him (ruling T102 i 5): he is read in it.
  kit.blow(out, { id: BLOW_ID + 2, at: blowAt(EV.roof), age: n - spanTake.frameOf(EV.roof), size: CLIMB.roof, around: true })
  kit.blow(out, { id: BLOW_ID + 3, at: blowAt(EV.drain), age: n - spanTake.frameOf(EV.drain) })
  // THE CUT INTO THE PIPE COMES OUT OF THE DRAIN'S WHITE (rulings T64 d, T88 E, T93 e): the white begins on drainIn, is whole on the cut, stands
  // on the pipe's first frames and falls from it. By light only; he stands open in it.
  const gate = spanTake.frameOf(EV.drain)
  const run = (ride - gate) / (1 - WHITE.lead)
  // From the cut on the white has no hole (the director's ruling of 7:20 AM MT Dec 4): he is behind the pipe's lid on the pipe's first frames, and a
  // hole at his place showed the unlit lid as a dark disc, read as a ball with no arrow.
  if (n >= gate) pay.flash(out, { at: placeOf(spanTake.ballAt(gate)), age: n - gate + run * WHITE.lead, ...(n < ride ? { ball } : {}), fill: run, life: run + WHITE.stand, fade: WHITE.fade })
  // IN THE PIPE HIS GLASS IS FULL OF HIS FIRE'S GLOW (ruling T79 d): his arrow white on the orange of his own glass, from the cut on. It holds until
  // `JOIN.hold` frames before the span's end and falls evenly to none on the last frame, with his fire (the director's ruling of 6:29 AM MT Dec 4): the
  // white arrow in clear glass is what Thursday's film takes over.
  const embers = Math.max(0, Math.min(1, (spanTake.frameOf(EV.cutPage) - 1 - n) / (JOIN.hold - 1)))
  if (n >= ride && embers > 0) kit.glow(out, { n, ball, level: embers })
  // THE RAMP THROWS HIM (ruling T73 a): on the throw's frame and the three after his fire is let go behind him as a jet, sparks leave the ramp's lip
  // and a puff of dust its foot. The ramp's own snap is the parts builder's.
  const thrown = n - spanTake.frameOf(EV.throw)
  kit.jet(out, { n, ball, was, age: thrown, frames: THROW.jet })
  kit.sparks(out, { id: BLOW_ID + 4, at: { x: THROWER.lip[0], y: THROWER.lip[1] }, age: thrown, quick: THROW.quick, size: THROW.sparks })
  kit.dust(out, { id: BLOW_ID + 5, from: { x0: THROWER.foot[0], x1: THROWER.foot[0], y: THROWER.foot[1], z: THROWER.foot[2] - 0.5 }, age: thrown, level: THROW.dust, puff: true })
  // He comes down on the red carpet (winLand): a puff of dust where he lands, the cause of what the landing costs him.
  const land = spanTake.ballAt(spanTake.frameOf(EV.winLand))
  kit.dust(out, { id: BLOW_ID + 6, from: { x0: land.x, x1: land.x, y: land.y, z: land.z - 0.5 }, age: n - spanTake.frameOf(EV.winLand), level: THROW.dust, puff: true })
  // WHERE HE IS ON EVERY PICTURE OF THE TOWER (rulings T85 b 4, T93 a): he is drawn, his glass and his arrow, behind HQ's front; his glass is full
  // of his fire's glow, his arrow white on it, and one white halo stands round his glass, nothing of it over him, climbing with him.
  if (climbs) {
    kit.glow(out, { n, ball, level: CLIMB.glow })
    kit.blow(out, { id: BLOW_ID + 10, at: { x: b.x, y: b.y, z: b.z }, age: 0, size: CLIMB.core, level: CLIMB.level, light: CLIMB.light, around: true })
  }
  // The glass of HQ's front flies ahead of him as the roof's burst throws him out through it (rulings T75 h, T80 c; the pay-out kit's, behind its switch).
  const outAt = spanTake.frameOf(EV.roof)
  pay.shards(out, { id: 3, at: pay.hqPanes.at, way: wayOf(outAt + 2), age: n - outAt, ball })
  pay.shards(out, { id: 2, at: placeOf(spanTake.ballAt(spanTake.frameOf(EV.doorsIn))), way: wayOf(spanTake.frameOf(EV.doorsIn)), age: n - spanTake.frameOf(EV.doorsIn), ball })
  pay.coins(out, { id: 20, at: placeOf(spanTake.ballAt(spanTake.frameOf(EV.torn))), age: n - spanTake.frameOf(EV.torn), count: 6, size: 0.45, life: 9, ball })
  if (level(FX.works) > 0) for (const id of [0, 1, 2]) kit.fireworks(out, { id, at: { x: 6 + id * 4, y: spanTake.ballAt(spanTake.frameOf(EV.blow)).y + id }, age: age(FX.works) - id * 8, colour: id })
}
