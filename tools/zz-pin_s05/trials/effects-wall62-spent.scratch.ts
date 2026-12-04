// scratch, unread: would replace src/scenes/pinball/s05/effects.ts (md5 bbbe5b478963422279689e1dbbe6c130); under this line the trial byte for byte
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
import { glassOf } from '../kit/poses-2'
import { SPEND_OVER, spending, sub, unit, type V3 } from '../kit/seat'
import * as switches from '../switches'
import { lens } from './lens'
import { floorZ, table } from '../../../table/layout'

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
// THE BORDER WITH SEQUENCE 4 (ruling T119 b, f): three things of the last flip (click3) still live on this span's first frames, and they are
// sequence 4's own calls, taken as he gave them and nothing added: the flipper's line, lit, falling to none over `ring` frames from the flip; the
// flipper's blow under him (`blowId`, `size`, `frames`, `light`: his figures, so that the kit's shape is the same on both sides), `top` over the
// Street's floor; the click's glow over his glass (`glowId`), `jab` frames ahead of the flip. `track`: the flipper's track in the take.
const BORDER = { track: 'flipper.5', tier: 2, ring: 3, blowId: 8, size: 0.5, frames: 6, light: 0.3, top: 0.6, glowId: 2, jab: 2 }
const FLIPPER = table.flippers.find((x) => x.tier === BORDER.tier && x.side === 'right')!
// The first of the kit's ids for this span's blows.
const BLOW_ID = 50
// THE RAMP'S THROW (rulings T60 E, T73 a): the frames his fire is let go behind him as a jet; how large the sparks at the ramp's lip are (a share of
// the kit's burst) and in how many frames they are past their peak; the level of the puff of dust at the ramp's foot.
const THROW = { jet: 4, sparks: 0.6, quick: 3, dust: 0.6, flash: 1.5, light: 0.2 }
// hqStrike's flare round him: its size against the kit's flare, and the share of its light on what stands by (the scene's largest lift).
const STRIKE = { size: 1.8, light: 3 }
// In the pipe his fire streaks the whole length of the frame (ruling T66 l): the most his fire's body is long there, in balls.
// `piece`: how long one piece of that body is, in balls: short, so the fire follows the tube round its bends. `flash`, `light`: the flare of the lid's blow against the kit's, and
// the share of its light on what stands by.
// `down`: the frames from the lid's blow over which ALL his fire goes down, the fire behind him with the glow, evenly to none (ruling T118 Q3: one
// event, no relighting); `thread`, `smoke`: the coal's least glow, which leaves only its thread of smoke, and the frames that thread stands after
// the fire is down; `out`: the frames after the blow at which his rim comes out from under the cap, the thread with it. `sparks`, `quick`, `dust`: what flies off the cap's inside at his crown on that blow, as the ramp's throw has them.
// `wall`: how far from his middle the last bend's flare lies, on the bend's outer wall, in balls; `knock`, `dim`: that flare's size against the kit's
// and the share of its light on what stands by. `flash` and `light` are the lid's alone: he is under the cap there.
const PIPE = { long: 16, piece: 0.7, flash: 2, light: 0.6, down: 4, out: 2, thread: 0.02, smoke: 4, sparks: 0.6, quick: 3, dust: 1, wall: 0.62, knock: 0.4, dim: 0.15 }
// HE CLIMBING HQ (rulings T85 b 4, T93 a, T117 B 4). The floors' white flashes round him and their gold are the pay-out kit's and the light kit's
// (T85 b 2); the roof's burst is the largest blow of the tower: `roof`, its size against the kit's flare (1 is a ball and a half).
// `behind`: how far behind his middle, away from the lens, the roof's burst is laid, in balls: behind him, not round him with a hole (ruling
// T117 B 4).
const CLIMB = { roof: 2.6, behind: 3 }
// THE DRAIN'S WHITE (rulings T88 E, T117 A 4, T118 Q5, T120 R2): a torn round burst at the mouth, never a card. It begins on drainIn, never
// before its cause, rises over the frames to the cut and is GONE on the cut: `stand`, the frames of the pipe it still stands, is none.
// `lead`: the share of its run it has on drainIn's own frame (none: the pay-out kit's fill holds the lead). `life`: the frames past its run the
// kit measures the flash's own light over (shorter is brighter on the last frame before the cut). Before drainIn only his own light lies on the
// mouth's rim. `tail`: the white stands open along his fire from his glass back to where he was so many frames before (ruling T115 g): his fire
// is seen going into the mouth on the last frame before the cut.
const WHITE = { lead: 0, stand: 0, life: 2, tail: 2 }
// IN THE RISER (rulings T118 beside, T120 R2): on the pipe's first frames he is under the old page's riser cap, unseen, and what stands is that cap
// with HIS LIGHT COMING UP IN IT: a small flare at his own place, whole on each frame, rising to the lid's blow. `size` against the kit's flare,
// `from` and `to` its level on the cut's frame and on the last before the blow, `light` the share of its light on the cap round it.
const RISER = { size: 0.6, from: 0.4, to: 0.8, light: 0.6 }
// The join with Thursday's film: his glass's glow holds until `hold` frames before the span's end and falls evenly over them to none on the last frame, with his fire.
const JOIN = { hold: 4 }
// THE WAY DOWN (ruling T121 B 3): he rolls at the lens, so a long fire behind him stands far up the table over HQ's door, loose from him. From
// the landing his fire's body is no longer than `long` balls: it stands at his back, over his glass.
const DOWN = { long: 2.5 }
// WAY 1 (rulings T91 C 19, C 24 (2); the scene's switch `pipeSpent`, on where the word is not there): he spends himself from the lid's blow, and the
// orange in his glass falls with that same share (the pose kit's `spending`), none left when he is wholly spent. `rise`: the frames over which it
// comes up as he comes out from under the cap, so that it does not stand whole on its first frame. `seen`: the kit's glow is not seen under about
// this level (SEEN on the drawn frames: a fifth of it left no orange), so what is left of it is laid over the levels that are seen and it steps
// down frame by frame to the last.
const SPENT = { rise: 2, seen: 0.2 }
const spentOn = (): boolean => (switches as Record<string, unknown>).pipeSpent !== false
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
  // The lid's blow puts all his fire down (ruling T118 Q3): whole on the blow's own frame, none `PIPE.down` frames after it and never again.
  // IN THE RISER AND UNDER ITS CAP HE IS UNSEEN, AND SO IS HIS FIRE (the critic's read of sheet be29a560: a flame on the cap before anything
  // strikes it reads as a cap that burns, and his fire over the cap's wall makes the steel see-through): from the cut no fire of his is drawn
  // over the cap; the blow is told by the flash and the sparks out of the cap, and he comes out with his fire down.
  const put = has(EV.turn1) ? (n >= ride ? 0 : 1) : 1
  const fire = level(FX.comet) * put
  // WAY 1: in the pipe, from the frame his rim comes out from under the cap, the orange of his fire stands in his glass and falls with his spending.
  // The fire behind him stays down from the lid's blow (ruling T118 Q3: one event, no relighting): the kit's shortest body of fire is longer than
  // his way out of the cap until he is nearly spent, so it would lie on the cap's steel or light anew.
  const lidAt = has(EV.turn1) ? at(EV.turn1) : n + 1
  const left = spentOn() && n >= lidAt + PIPE.out ? (1 - spending(n, lidAt)) * Math.min(1, (n - lidAt - PIPE.out + 1) / SPENT.rise) : 0
  if (left > 0) kit.glow(out, { n, ball, level: SPENT.seen + (1 - SPENT.seen) * left })
  if (fire > 0) {
    kit.comet(out, { n, ball, was, lit: has(HANDED.lit) ? n - at(HANDED.lit) : since(n, LIT), air: b.st === 'air' ? n - spanTake.frameOf(n >= spanTake.frameOf(EV.roof) ? EV.roof : EV.throw) : b.st === 'roll' && n < spanTake.frameOf(EV.throw) ? Math.max(0, flip) : 0, level: fire, ...(n >= spanTake.frameOf(EV.winLand) && n < ride ? { under: true, long: DOWN.long } : {}), ...(n >= ride ? { long: PIPE.long, piece: PIPE.piece, near: [0, 0] as const } : {}) })
    // The crown burns at his fire's own level (the kit writes his fire anew on this call: one level for both).
    kit.crown(out, { n, ball, was, k: Math.min(1, b.speed / FULL), level: fire })
  }
  // The flip's jet runs out behind him, and his glass is held as sequence 4 hands it over, until the ramp throws him.
  if (flip >= 0 && flip < HANDED.jet) kit.jet(out, { n, ball, was, age: flip, frames: HANDED.jet })
  if (flip >= 0 && flip < BORDER.frames) {
    const deg = spanTake.trackAt(BORDER.track, n)
    if (flip < BORDER.ring) kit.flipperRing(out, { flipper: FLIPPER, deg, n, state: 'lit', k: 1 - flip / BORDER.ring })
    // The way the flipper lies from its pivot on this frame, and the place on its middle line nearest him, on its top.
    // The track is in degrees: a quarter turn is 90 of them.
    const turn = (deg / 90) * (Math.PI / 2)
    const ux = -Math.cos(turn), uy = Math.sin(turn)
    const along = (b.x - FLIPPER.pivot[0]) * ux + (b.y - FLIPPER.pivot[1]) * uy
    kit.blow(out, { id: BORDER.blowId, at: { x: FLIPPER.pivot[0] + ux * along, y: FLIPPER.pivot[1] + uy * along, z: floorZ(BORDER.tier) + BORDER.top }, age: flip, size: BORDER.size, frames: BORDER.frames, light: BORDER.light })
    if (flip + BORDER.jab < BORDER.frames) kit.clickLight(out, { id: BORDER.glowId, at: { x: b.x, y: b.y, z: b.z + 0.5 }, age: flip + BORDER.jab })
  }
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
  // The roof's burst lies BEHIND him, away from the lens, and not round him with a hole (rulings T102 i 5, T117 B 4): he is read before it.
  const eye = lens(a)?.eye as V3 | undefined
  const roofAt = spanTake.ballAt(spanTake.frameOf(EV.roof))
  const away = eye ? unit(sub(glassOf({ ...roofAt, z: roofAt.z - 0.5 }).at, eye)) : ([0, 0, 0] as V3)
  kit.blow(out, { id: BLOW_ID + 2, at: { x: roofAt.x + away[0] * CLIMB.behind, y: roofAt.y - away[1] * CLIMB.behind, z: roofAt.z + away[2] * CLIMB.behind }, age: n - spanTake.frameOf(EV.roof), size: CLIMB.roof })
  kit.blow(out, { id: BLOW_ID + 3, at: blowAt(EV.drain), age: n - spanTake.frameOf(EV.drain) })
  // THE CUT INTO THE PIPE COMES OUT OF THE DRAIN'S WHITE (rulings T64 d, T88 E, T117 A 4, T120 R2): the white begins on drainIn, is at its largest
  // on the last frame before the cut and does not stand in the pipe. By light only; he stands open in it.
  const gate = spanTake.frameOf(EV.drain)
  const run = (ride - gate) / (1 - WHITE.lead)
  if (n >= gate && n < ride + WHITE.stand) pay.flash(out, { at: placeOf(spanTake.ballAt(gate)), age: n - gate + run * WHITE.lead, ball, tail: was(WHITE.tail), fill: run, life: run + WHITE.life, fade: 0 })
  // IN THE PIPE HIS GLASS IS FULL OF HIS FIRE'S GLOW (ruling T79 d): his arrow white on the orange of his own glass, from the cut on. It holds until
  // `JOIN.hold` frames before the span's end and falls evenly to none on the last frame, with his fire (the director's ruling of 6:29 AM MT Dec 4): the
  // white arrow in clear glass is what Thursday's film takes over.
  // ON A TAKE WITH THE PIPE'S TWO BLOWS (rulings T116 e, T118 Q3): the glow stands at half its level from the cut to the lid's blow and goes down
  // from that blow with his fire: the lid puts it down, a cause seen, and from there his arrow is read in clear glass.
  const embers = Math.max(0, Math.min(1, (spanTake.frameOf(EV.cutPage) - 1 - n) / (JOIN.hold - 1)))
  const lit = has(EV.turn1) ? 0 : embers
  if (n >= ride && lit > 0) kit.glow(out, { n, ball, level: lit })
  // THE PIPE'S TWO BLOWS ARE SEEN (ruling T106 h): a flash where he strikes the lid, and one where he strikes the last bend's wall, each on its
  // name's frame and the three after, a thing at his rim and no lift of the whole picture.
  if (has(EV.turn1)) kit.blow(out, { id: BLOW_ID + 11, at: blowAt(EV.turn1), age: n - at(EV.turn1), size: PIPE.flash, light: PIPE.light })
  if (has(EV.turn2)) {
    // THE LAST BEND'S BLOW LIGHTS THE PIPE, NOT HIS FACE (ruling T91 C 24 (1)): its flare lies on the bend's outer wall, on the side his way turns
    // away from on that frame, clear of his glass, small and with little light on what stands by.
    const t = at(EV.turn2), p = spanTake.ballAt(t), a = spanTake.ballAt(t - 1), c = spanTake.ballAt(t + 1)
    const inward = unit([c.vx - a.vx, c.vy - a.vy, c.vz - a.vz])
    kit.blow(out, { id: BLOW_ID + 12, at: { x: p.x - inward[0] * PIPE.wall, y: p.y - inward[1] * PIPE.wall, z: p.z - inward[2] * PIPE.wall }, age: n - t, size: PIPE.knock, light: PIPE.dim })
  }
  // His light comes up in the riser from the cut to the lid's blow (ruling T120 R2): the flare stands at his place, whole on each frame.
  if (has(EV.turn1) && n >= ride && n < at(EV.turn1)) {
    const up = at(EV.turn1) - ride > 1 ? (n - ride) / (at(EV.turn1) - ride - 1) : 1
    kit.blow(out, { id: BLOW_ID + 15, at: { x: b.x, y: b.y, z: b.z }, age: 0, size: RISER.size, level: RISER.from + (RISER.to - RISER.from) * up, light: RISER.light })
  }
  // The lid's blow is seen while the cap still covers him (ruling T118, beside): sparks and dust off the cap at his crown, and after his fire is
  // down its one thread of smoke.
  if (has(EV.turn1)) {
    const lid = blowAt(EV.turn1)
    const struck = n - at(EV.turn1)
    kit.sparks(out, { id: BLOW_ID + 13, at: { x: lid.x, y: lid.y }, age: struck, quick: PIPE.quick, size: PIPE.sparks, frames: PIPE.down })
    kit.dust(out, { id: BLOW_ID + 14, from: { x0: lid.x, x1: lid.x, y: lid.y, z: lid.z }, age: struck, level: PIPE.dust, puff: true })
    // With way 1 the thread stands after his spending is whole; without it, after the lid has put his fire down.
    const smokes = spentOn() ? struck >= SPEND_OVER && struck < SPEND_OVER + PIPE.smoke : struck >= PIPE.out && struck < PIPE.down + PIPE.smoke
    if (smokes) kit.coal(out, { n, ball, was, glow: PIPE.thread })
  }
  // THE RAMP THROWS HIM (ruling T73 a): on the throw's frame and the three after his fire is let go behind him as a jet, sparks leave the ramp's lip
  // and a puff of dust its foot. The ramp's own snap is the parts builder's.
  const thrown = n - spanTake.frameOf(EV.throw)
  kit.jet(out, { n, ball, was, age: thrown, frames: THROW.jet })
  kit.sparks(out, { id: BLOW_ID + 4, at: { x: THROWER.lip[0], y: THROWER.lip[1] }, age: thrown, quick: THROW.quick, size: THROW.sparks })
  kit.dust(out, { id: BLOW_ID + 5, from: { x0: THROWER.foot[0], x1: THROWER.foot[0], y: THROWER.foot[1], z: THROWER.foot[2] - 0.5 }, age: thrown, level: THROW.dust, puff: true })
  // He comes down on the red carpet (winLand): a puff of dust where he lands, the cause of what the landing costs him.
  const land = spanTake.ballAt(spanTake.frameOf(EV.winLand))
  kit.dust(out, { id: BLOW_ID + 6, from: { x0: land.x, x1: land.x, y: land.y, z: land.z - 0.5 }, age: n - spanTake.frameOf(EV.winLand), level: THROW.dust, puff: true })
  // WHERE HE IS ON EVERY PICTURE OF THE TOWER (rulings T85 b 4, T93 a): he is drawn, his glass and his arrow, behind HQ's front, his arrow white
  // in clear glass. No halo and no glow is drawn round him (rulings T117 B 4, T121 B 1: each read as a drawn disc, a badge on the building).
  // The glass of HQ's front flies ahead of him as the roof's burst throws him out through it (rulings T75 h, T80 c; the pay-out kit's, behind its switch).
  const outAt = spanTake.frameOf(EV.roof)
  pay.shards(out, { id: 3, at: pay.hqPanes.at, way: wayOf(outAt + 2), age: n - outAt, ball })
  pay.shards(out, { id: 2, at: placeOf(spanTake.ballAt(spanTake.frameOf(EV.doorsIn))), way: wayOf(spanTake.frameOf(EV.doorsIn)), age: n - spanTake.frameOf(EV.doorsIn), ball })
  pay.coins(out, { id: 20, at: placeOf(spanTake.ballAt(spanTake.frameOf(EV.torn))), age: n - spanTake.frameOf(EV.torn), count: 6, size: 0.45, life: 9, ball })
  if (level(FX.works) > 0) for (const id of [0, 1, 2]) kit.fireworks(out, { id, at: { x: 6 + id * 4, y: spanTake.ballAt(spanTake.frameOf(EV.blow)).y + id }, age: age(FX.works) - id * 8, colour: id })
}
