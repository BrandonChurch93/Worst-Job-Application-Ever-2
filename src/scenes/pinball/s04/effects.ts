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
  // The sign's fire stands whole this many frames after his blow. THE HOLD (T88 M): from lampsOut it dies down to the kit's embers, whole by click2,
  // so that HQ's door is the brightest thing in the hold.
  signUp: 8,
  // The coal: its glow as a coal (0 to 1), from click2.
  coal: 0.55,
  // His fire from the kick back to the steel ball's blow: the kit's cap (0 a coal no larger than he, 1 the whole fire) the frames its level
  // eases down over from the kick back, and that level (from the blow's own frame on there is none: T123 g).
  kicked: 0.3, lipped: 0.5, kickEase: 2, kickLevel: 0.3,
  // THE STEEL BALL'S BLOW KNOCKS HIS FIRE OFF HIM (T123 g): the sparks live this many frames, are this large (the kit's share), lose this share of
  // their speed each frame, are born this many balls over his middle; each burst: its share of the speed he came with, its climb in balls a
  // frame, its size (the kit's share). The thread's call of the kit's coal.
  spray: 5, sprayDrag: 0.3, sprayUp: 0.95, sprays: [[1, 0.16, 0.4], [0.65, 0.1, 0.3], [0.35, 0.2, 0.3]] as const, thread: 0.02,
  // click3: the wind-up's flame on click3's own frame and the next, as shares of what it was on the last frame before (it falls, T123 d).
  torn: [0.85, 0.65],
  // THE WIND-UP (T88 A 2): the level of the flame on him on windUp's frame and on the last before click3 (no rim light: T117 B 4).
  wind: [0.25, 0.45], rise: 1.2,
  // THE WIND-UP'S FLAME IS ONE FLAME BEHIND HIM, NOT A RING ROUND HIM (T114 c, T103 e; the critic, 8:21 AM Dec 4: "a burning ring round him").
  // FOUND 8:50 AM Dec 4: held, the kit's burn stands on him as a crown of tongues with its white-gold corona round his rim: the ring. And the way
  // against click3's throw lies TOWARD THE LENS in the hold's view, where the kit rightly draws no flame (T103 e): a tail laid there is not seen.
  // So the kit's ONE BODY of flame (its comet, small) is laid from him UP AND BEYOND him: `rise` parts up to one part of click3's way along the
  // floor, as if he had come down that way at `lean` balls a second; `tail` balls long on windUp's frame and on the last before click3. It grows
  // with the wind-up and falls over click3's own frame and the next (E.torn). He is not moved.
  // (The kit takes a fire down when its ball has stood within its last five frames; so past `tail` the way creeps on, `creep` balls a frame.)
  lean: 12, tail: [0.4, 1.5], creep: 0.006,
  // The click's light over his glass: its frames, and its width in balls as it opens and as it goes.
  click: 5, clickWide: [0.16, 0.42],
  // THE CLICK'S SIGN ON THE FLIPPER (T114 c): no ring opens from it (the opening ring read as drawn loops, and lay across his glass): the line on
  // the flipper's top is solid on the click's own frame and dies over this many frames, on the flipper as it swings. The flipper's top lies this
  // high over the floor.
  flipDies: 3, top: 0.6,
  // The ring flickers this many frames before a click; the light over his glass comes on this many before it; the share of light the flipper's
  // blow under him throws on what stands by.
  tell: 6, jab: 2, under: 0.3,
  // A blow's flash: its frames, and the size of a small one (a slingshot's crack), of a ball and a half.
  blow: 6, steelDies: 4, crack: 0.5, sling: 0.8, jump: 0.35, jumpDies: 6,
  // On click2 the ring's line is this thick against the kit's own (the director, 5:13 AM: the flipper's flash does not wash him pale).
  thin: 0.5,
  // The sparks at the lip of the chute's mouth on bank.2 live this many frames. THE LIP IS SEEN STRUCK (T117 D 1): the blow's flash stands AT THE
  // LIP, where his rim meets it (not at his middle), this large and this bright; and the lip's own lamp (the table's lamp nearest that place, within
  // `lampNear` balls) flares with it, this large and this bright.
  lip: 10, lipSparks: 0.5, lipQuick: 3, lipFlash: 0.6, lipLevel: 1, lampNear: 1.2, lampFlash: 0.35, lampLevel: 2,
  // The flash on the sign's face at signHit: its size (1 is about a ball and a half across) and how bright.
  face: 2.8, faceLevel: 2,
  // The flash at the wall where he rams the house, round his glass: its size. SMALL (T107 l): in way U's view the wall's point lies behind his
  // glass, and a glare there shows through him; his arrow is read on signHit.
  ram: 0.9,
  // The flash at his rim where the steel ball strikes him (T103 c: seen on steelHit's own film picture): its size and how bright.
  // (`steel`: 0.2 is a flare under a third of a ball across, its white heart under a quarter; `steelLight`: the share of its light on what stands by.)
  steel: 0.2, steelLevel: 2, steelLight: 3,
  // THE BLOW'S MARK ON THE HOUSE (T107 j, l): the sign's flash, its ring's burst and its fire BEGIN ON signHit's own frame (none: no wait).
  climb: 0,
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
const BLOWS = 8, SAVE = 9, FACE = 10, LIP = 16, SPRAY = 4
export const draw: Draw = (at, out) => {
  const n = at.n, f = frameOf, ball = ballAt(n), was = (back: number) => ballAt(n - back)
  const lit = n - f(BEFORE.caughtFire), fire = { n, ball, was }
  // HIS FIRE LIES BEHIND HIM ON THE WAY HE IS STRUCK ALONG, FROM THE BLOW'S OWN FRAME. On the frame of a blow that turns him and the few after
  // it, his real past lies on the OLD way: the kit (which keeps no memory and reads only where he was) lays his flame there, so a ball kicked back
  // flies through his own old flame (the critic 9:14 AM Dec 4: "on 508 a pale crescent already glows at his left rim", the steel ball not yet
  // there) and a ball thrown from a hold has no way at all. `struck(t)` tells the kit his past: true from the blow's frame t on, and before it the
  // line he LEAVES the blow on, run backward at the speed he leaves with (read from the take: t to three frames on). The blow is the cause seen.
  const struck = (t: number) => (back: number) => { const m = n - back; if (m >= t) return ballAt(m); const p = ballAt(t), q = ballAt(t + 3), k = (t - m) / 3; return { x: p.x - (q.x - p.x) * k, y: p.y - (q.y - p.y) * k, z: p.z - (q.z - p.z) * k } }
  const sign = firedSign(), signBox: fx.Box = { x: sign.c[0] - sign.w, y: sign.c[1] - sign.h, w: sign.w * 2, h: sign.h * 2, z: sign.c[2] }
  const a = (trackAt('flipper.5', n) * Math.PI) / 180
  // The way the right Street flipper lies from its pivot on this frame (the pivot is at its right end).
  const ux = -Math.cos(a), uy = Math.sin(a)

  // THE DARK (ruling R9) is the table-lights kit's, called by this sequence's table layer: every lamp out at lampsOut in one frame.

  // HIS FIRE. Full from the border to the steel ball's blow, a tail on the board, with the scorch of his way to the sign on the Street's floor
  // (and, while the take still has the wire: one long body of flame on it).
  if (n < f(N.stop)) {
    // THE RAM KNOCKS HIS FIRE DOWN, AND IT STAYS DOWN TO THE STEEL BALL'S BLOW (T117 D 3: his fire smaller than he before the steel ball's blow;
    // T107 j, the critic 9:14 AM Dec 4: "his own fire at his right on 486 to 489 is larger and brighter than the roof's flash"; T107 l: the steel
    // ball is seen coming, not under his flame). On signHit's own frame the kit's cap `most` falls at once (a ball that is struck: the blow is
    // the cause seen). From the kick back its level comes down too (over E.kickEase frames), so the pale crown at his leading rim does not read
    // as a flash before the steel ball has reached him (the critic 9:14: "on 508 a pale crescent already glows at his left rim").
    // THE LIP KNOCKS IT DOWN FIRST (the director 9:19 AM Dec 4: "on 486 to 489 his fire is the smaller and the house's blow the larger"): from the
    // lip's blow on bank.2 (seen struck, T117 D 1) his fire is no more than E.lipped of its size, so he comes to the wall with a flame smaller than he.
    const rammed = hasFrame(N.signHit) && n >= f(N.signHit), lipped = hasFrame(N.bank2) && n >= f(N.bank2)
    const back = hasFrame(N.kickBack) && n >= f(N.kickBack)
    const kicked = hasFrame(N.kickBack) ? clamp((n - f(N.kickBack) + 1) / E.kickEase) : 0
    fx.burn(out, { n, ball, was: back ? struck(f(N.kickBack)) : was, lit, most: rammed ? E.kicked : lipped ? E.lipped : 1, level: 1 - (1 - E.kickLevel) * kicked })
    if (hasFrame(N.wireOn) && hasFrame(N.coilIn)) fx.wireFire(out, Math.min(clamp((n - f(N.wireOn)) / E.wireEase), clamp((f(N.coilIn) - n) / E.wireEase)))
    if (n >= f(ringFrom())) fx.scorch(out, { was, frames: Math.min(E.scorch, n - f(ringFrom())) })
  } else if (n < f(N.windUp)) {
    // Stopped dead by the steel ball: his fire sinks to a coal, and a coal he stays down the slope, onto the dead flipper, through the save and the
    // catch (T81: the scene's low place). T63 a: the coal JUMPS ONCE on the door's light, his answer to it, and falls back.
    const door = n - f(N.doorLit)
    // FROM THE BLOW HE HAS NO FLAME, ONLY HIS ONE THREAD OF SMOKE, UNTIL THE WIND-UP'S FLAME GROWS (T123 g, 10:01 AM Dec 4). The take all but
    // stops him on steelHit: THE DEAD STOP IS SHOWN AS THE BLOW'S. His fire is KNOCKED OFF HIM and flies ON along the way he was going, with the
    // steel ball, as sparks that die over E.spray frames: never a cloud (no smoke puff), never over the steel ball's body (they are born at his
    // top and climb over it), the steel ball sharp and solid. No burn is called from steelHit on.
    // NO GLOW SITS IN HIS GLASS FROM THE BLOW TO click2 (T113 s 2): to click2 the kit's coal is called at E.thread, which is its thread of smoke
    // and no glow that is seen; the flipper's blow on click2 wakes the coal (a cause seen), with ONE jump on the door's light (T63 a).
    // (The thread rises from HIM: the kit lays it along the way he came, and after the flipper's catch it hung in the air where he had been,
    // "grey streaks with nothing making them", the critic 9:15 AM Dec 4. So the coal is told he stands.)
    const out2 = n - f(N.stop)
    if (out2 >= 1) fx.coal(out, { n, ball, was: () => ball, glow: n < f(N.click2) ? E.thread : Math.min(1, E.coal + (door >= 0 ? E.jump * Math.max(0, 1 - door / E.jumpDies) : 0)) })
    if (out2 < E.spray) {
      const b = ballAt(f(N.stop)), q = ballAt(f(N.stop) - 1), l = Math.hypot(b.x - q.x, b.y - q.y) || 1
      // The sparks' places fly on at shares of the speed he came with, slowing, and climb: over the steel ball, not across it. A few small
      // bursts strung along his way, the fastest the highest: a spray, not one star.
      E.sprays.forEach(([share, rise, size], i) => {
        const run = l * share * (1 - Math.pow(1 - E.sprayDrag, out2)) / E.sprayDrag
        fx.sparks(out, { id: SPRAY + i, at: { x: b.x + ((b.x - q.x) / l) * (0.35 + run), y: b.y + ((b.y - q.y) / l) * (0.35 + run), z: b.z + E.sprayUp + rise * out2 }, age: out2, frames: E.spray, size, quick: 2 })
      })
    }
  } else if (n < f(N.click3) + E.torn.length) {
    // THE WIND-UP (T88 A 2): his fire rises with the wind-up, and with nothing else, a little more on every frame (T43): ONE FLAME standing behind
    // and over him, taller on every frame. HIS GLASS IS NOT FILLED (T114 r 4, the critic 8:53 AM Dec 4:
    // "from 556 his glass fills with orange"; T117 B 4: his glass is glass): no glow is laid in it; his arrow stands white on clear glass.
    // click3 DOES NOT PUT THAT FLAME OUT IN ONE FRAME (T123 d, the critic 9:56 AM Dec 4: "the orange flame is gone in one frame, 1,469 orange
    // pixels on 559, 10 on 560; he is faint and see-through on 560, 561": FOUND by with and without, the kit's jet is a pale body that stood
    // behind his clear glass and shone through it). The same flame stays on him on click3's frame and the next, falling by E.torn as he is
    // thrown out from under it; the jet is not called here. pin_s05's fire takes it on from s05.
    // (n may lie between two frames, a moment of the open shutter: the frame it lies in is asked.)
    const torn = n >= f(N.click3) ? E.torn[Math.floor(n - f(N.click3) + 1e-6)] ?? 0 : 1
    const up = clamp((n - f(N.windUp) + 1) / (f(N.click3) - f(N.windUp)))
    const t3 = f(N.click3), p0 = ballAt(t3), p1 = ballAt(t3 + 3)
    const reach = (E.tail[0]! + (E.tail[1]! - E.tail[0]!) * up) * torn
    // (the kit's "way he came" is laid from over and beyond him: `rise` parts up to one part of click3's way along the floor)
    const fl = Math.hypot(p1.x - p0.x, p1.y - p0.y) || 1, wl = Math.hypot(E.rise, 1)
    const wx = (p1.x - p0.x) / fl / wl, wy = (p1.y - p0.y) / fl / wl, wz = E.rise / wl
    const behind = (back: number) => { const d = Math.min(reach, (E.lean / 60) * back) + E.creep * back; return { x: ball.x + wx * d, y: ball.y + wy * d, z: ball.z + wz * d } }
    const level = (E.wind[0]! + (E.wind[1]! - E.wind[0]!) * up) * torn
    fx.comet(out, { n, ball, was: behind, lit, level, long: reach / level, near: [0, 0] })
    // NO RING ROUND HIS GLASS (T117 B 4, the director 9:32 AM Dec 4: "the white ring 546 to 560 = your own fx.glassRing: OFF"): the kit's rim
    // light is not called in the wind-up, and not on click3's two frames after it.
  } else {
    // After click3's two frames (pin_s05's span; drawn here only if this cell is asked for a frame past its own): the comet's fire behind him on
    // the line he is thrown along (`struck`, above).
    const d = n - f(N.click3), thrown = struck(f(N.click3))
    if (d < E.jet) fx.jet(out, { n, ball, was: thrown, age: d, frames: E.jet })
    fx.comet(out, { n, ball, was: thrown, lit: n - f(N.doorLit), air: d })
  }

  // EVERY BLOW HAS ITS FLASH (the kit's blow: full on its own frame and in the picture on the next, the law of two frames): small at the two banks
  // and the kick back, a ball and a half at the sign and at each steel ball, where the two meet.
  // (name, size, the steel ball that strikes him there or 0)
  const blows: [string, number, number][] = [[N.bank1, E.crack, 0], [N.bank2, 0, 0], [N.signHit, E.ram, 0], [N.kickBack, E.crack, 0], [N.slingWire, E.sling, 0], ...N.steelHit.map((x, i): [string, number, number] => [x, E.steel, i + 1])]
  blows.forEach(([name, size, steel], id) => {
    if (!hasFrame(name) || size <= 0) return
    const age = n - f(name)
    // The steel ball's blow (T117 D 3, T48 point 6): its flash stands between the two balls on its own frame and three after, and is gone.
    const frames = steel ? E.steelDies : E.blow
    if (age < 0 || age >= frames) return
    const b = ballAt(f(name)), s = steel ? steelAt(steel, f(name)) : null
    // (On signHit the flash at him stands behind and around his glass, never over it: his arrow is read in the ram; the sign's face has its own below.)
    // THE TOUCH (T121 C, T113 s 2, u 2; the critic 8:53 AM Dec 4: "a gap of about a quarter of the steel ball's width lies between the rims,
    // filled by the flash's core"): the flash had a white heart half a ball wide, drawn before both balls, over the place where their rims meet.
    // Now it is ONE SMALL HARD POINT at the point of touch, its core no wider than a quarter of a ball, so both rims are seen meeting in it, and
    // its light is thrown outward on the steel ball and the floor (the kit's `light`); nothing of it lies over either ball.
    if (s) fx.blow(out, { id, at: { x: (b.x + s.x) / 2, y: (b.y + s.y) / 2, z: b.z + 0.5 }, age, size, frames, level: E.steelLevel, light: E.steelLight })
    // THE KICK BACK'S FLASH STANDS AT THE KICKER'S SIDE OF HIM (the critic 9:56 AM Dec 4: "on 507 a pale flare with rays stands at his left rim
    // while the ball is still its own width away: a flash before the touch"; the director 9:58: at the kicker's side, a cause the viewer sees):
    // at his rim on the side he is kicked FROM, half a ball against the way the kick sends him.
    else if (name === N.kickBack) { const q = ballAt(f(name) + 1), l = Math.hypot(q.x - b.x, q.y - b.y) || 1; fx.blow(out, { id, at: { x: b.x - ((q.x - b.x) / l) * 0.5, y: b.y - ((q.y - b.y) / l) * 0.5, z: b.z + 0.5 }, age, size, frames }) }
    else fx.blow(out, { id, at: { x: b.x, y: b.y, z: b.z + 0.5 }, age, size, frames, around: name === N.signHit })
  })

  // THE RAM (T102 g; through way U's view, T107 j, l): IT IS THE HOUSE HE RAMS. He strikes the firehouse's wall under the sign. On signHit's own
  // frame a SMALL flash stands round his glass (above, in the list of blows: nothing of it over him, his arrow read), dust is shaken from the wall
  // at his rim, and THE BLOW'S MARK is the house's own: the sign's flash, its ring's burst and its fire begin on that frame, over him, and the
  // fire stays. Nothing new stands at rest.
  { const age = n - f(N.signHit); if (age >= 0 && age < E.blow + E.climb) {
    const b = ballAt(f(N.signHit))
    fx.dust(out, { id: 0, from: { x0: b.x - 0.75, x1: b.x - 0.35, y: b.y, z: b.z + 1.6 }, age, level: 1.5, grit: true, drop: 1 })
    fx.blow(out, { id: FACE, at: { x: sign.c[0], y: sign.c[1], z: sign.c[2] }, age: age - E.climb, size: E.face, frames: E.blow, level: E.faceLevel })
  } }

  // bank.2 is the lip of the chute's mouth in the top wall (T91 A 3): the lip is SEEN struck, sparks at it with the flash.
  if (hasFrame(N.bank2)) {
    const t = f(N.bank2), age = n - t, b = ballAt(t), p = ballAt(t - 1), q = ballAt(t + 1)
    // Where his rim meets the lip: half a ball from his middle, against the turn the lip gives his way.
    const tx = q.x - 2 * b.x + p.x, ty = q.y - 2 * b.y + p.y, tl = Math.hypot(tx, ty) || 1
    const lip = { x: b.x - (0.5 * tx) / tl, y: b.y - (0.5 * ty) / tl }
    if (age >= 0 && age < E.lip) fx.sparks(out, { id: 0, at: lip, age, frames: E.lip, size: E.lipSparks, quick: E.lipQuick })
    if (age >= 0 && age < E.blow) {
      fx.blow(out, { id: LIP, at: { x: lip.x, y: lip.y, z: b.z + 0.5 }, age, size: E.lipFlash, frames: E.blow, level: E.lipLevel })
      const lamp = table.lamps.filter((l) => l.tier === 2).map((l) => ({ l, d: Math.hypot(l.c[0] - lip.x, l.c[1] - lip.y) })).sort((u, v) => u.d - v.d)[0]
      if (lamp && lamp.d < E.lampNear) fx.blow(out, { id: LIP + 1, at: { x: lamp.l.c[0], y: lamp.l.c[1], z: b.z + 0.1 }, age, size: E.lampFlash, frames: E.blow, light: 0.3, level: E.lampLevel })
    }
  }

  // HE CALLS HIS SHOT: the pointer's ring flickers on round the sign from the first frame of his way to it, stays, bursts outward at the hit.
  if (ringSign && n >= f(ringFrom()) && n < f(N.signHit) + E.climb + E.burst) {
    const d = n - f(ringFrom()), gone = n - f(N.signHit) - E.climb
    if (gone >= 0) fx.ring(out, { round: signBox, state: 'burst', k: gone / E.burst, n })
    else if (d < E.flicker) fx.ring(out, { round: signBox, state: 'flicker', k: d / E.flicker, n })
    else fx.ring(out, { round: signBox, state: 'lit', k: 1, n })
  }
  // The sign burns from his blow: alone until the kick back; from lampsOut it dies and by click2 it is embers (T88 M), a plain function of n.
  if (burnSign && n >= f(N.signHit) + E.climb) {
    // THE HOLD (T88 M): the sign's fire DIES DOWN TO EMBERS by the kit's own call, it is not put out and its level does not fall: the embers rise
    // evenly from lampsOut to click2 and are held.
    fx.roofFire(out, { n, model: 'street.firehouse', age: n - f(N.signHit) - E.climb, level: clamp((n - f(N.signHit) - E.climb + 1) / E.signUp), embers: clamp((n - f(N.lampsOut)) / Math.max(1, f(N.click2) - f(N.lampsOut))), edge: clamp((n - f(N.lampsOut)) / Math.max(1, f(N.click2) - f(N.lampsOut))) })
  }

  // The pointer's ring on the right Street flipper (the kit's ring on a flipper, ruling T39: one closed line round its top). THE CLICK IS TOLD
  // (T67 b, T77 g): the ring flickers under him on the `tell` frames before each click, is solid on the click's own frame and dies on the flipper
  // over the frames after (T114 c: no ring opens from it). At no
  // other time is it lit: the flipper is dead in the drop (T81), and in the hold HQ's door is the only thing that lights (T88 A 2).
  {
    const c2 = n - f(N.click2), c3 = n - f(N.click3), bat = { flipper: RIGHT, deg: trackAt('flipper.5', n), n }
    if (c3 >= 0 && c3 < E.flipDies) fx.flipperRing(out, { ...bat, state: 'lit', k: 1 - c3 / E.flipDies })
    else if (c3 >= -E.tell && c3 < 0) fx.flipperRing(out, { ...bat, state: 'flicker', k: (c3 + E.tell) / E.tell })
    else if (c2 >= 0 && c2 < E.flipDies) fx.flipperRing(out, { ...bat, state: 'lit', k: 1 - c2 / E.flipDies, wide: E.thin * 2.2 })
    else if (c2 >= -E.tell && c2 < 0) fx.flipperRing(out, { ...bat, state: 'flicker', k: (c2 + E.tell) / E.tell })
  }
  // The click's light lies ON the flipper where he is struck (T31 b, point 4): the place on the flipper's middle line nearest him, on its top.
  const along = (ball.x - RIGHT.pivot[0]) * ux + (ball.y - RIGHT.pivot[1]) * uy
  const under = { x: RIGHT.pivot[0] + ux * along, y: RIGHT.pivot[1] + uy * along, z: F2 + E.top }
  // click2 and click3: he is thrown by what he clicked: the flipper's blow UNDER him, a thing and no lift of the picture (the flipper's top is never
  // whiter than he; on click2 the flash stands under and beside him and does not wash him pale: the director, 5:13 AM).
  if (n >= f(N.click2)) fx.blow(out, { id: SAVE, at: under, age: n - f(N.click2), size: E.crack, frames: E.blow, light: E.under })
  if (n >= f(N.click3)) fx.blow(out, { id: BLOWS, at: under, age: n - f(N.click3), size: E.crack, frames: E.blow, light: E.under })
  // The click's light snaps on two frames before each click (T67 b 2; on click3 his point stays on the door, T77 g). IT LIES ON THE FLIPPER under
  // him, as the kit draws it (the critic, 8:21 AM Dec 4: held a ball over his glass it lay in the picture as a flat orange oval on the floor behind
  // him, like paint).
  ;[N.click2, N.click3].forEach((name, i) => { const age = n - f(name) + E.jab; if (age >= 0) fx.clickLight(out, { id: i + 1, at: under, age }) })

  standInsAt(n).forEach((s, i) => fxShapes(out, s, i))
}
