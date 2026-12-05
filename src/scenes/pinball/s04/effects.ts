// PINBALL SCENE, HE PLAYS, the effects layer: which effect is called on which frame, with what numbers. pin_s04's file. A plain function of the frame;
// frames by name. The effects are the effects helper's (kit/fx.ts). Where the kit's call draws nothing yet (the ring, the click's light, the crown, the jet) a plain
// stand-in shape of pin_s04's is drawn beside it, each behind its own word in STAND, to be struck when the kit's is built.
import type { Draw } from '../contract'
import * as fx from '../kit/fx'
import { ballAt, frameOf, hasFrame, namesOf, steelAt, trackAt } from '../kit/standin-s04-take'
import { F2, firedSign, fxShapes, hqDoor, type Fx, type V3 } from '../kit/standin-s04'
import { BALL, FLIP, FLIP_REACH, table } from '../../../table/layout'
import { burnSign, ringSign } from '../switches'
import { lens } from './lens'
import { N, ringFrom } from './table'

// THE THINGS THAT CAN BE SWITCHED OFF ALONE in this sequence are the scene's (../switches, the wiring helper's file, changed on the director's word only):
// ringSign, the pointer's ring round the sign You're Fired and its burst at the hit; burnSign, the sign on fire from his blow.
// pin_s04's stand-in shapes beside the kit's calls that draw nothing yet. Strike a word when the kit's is built. (doorLamp struck: the table lights give HQ's door its warm lamp, their head d66445b7.)
export const STAND = { ring: false, click: false, doorLamp: false, crown: false, jet: false }
// The events of sequences before this one that an effect here counts from, by the take's name.
const BEFORE = { caughtFire: 'houseKick', struckAlight: 'steelHit.1' } as const
// The named numbers of the effects, in frames unless said.
export const E = {
  // The one long body of flame on the wire eases in and out over this many frames.
  wireEase: 6,
  // The ring round the sign flickers on over these frames from the coil's mouth, then it stays; its burst outward at the hit runs this long.
  flicker: 8, burst: 10,
  // The sign's plate leans back by this much from lying flat, its foot toward the player (the table's sign plates all do; the stand-in kit
  // turns its sign shape by the same and does not hand the number out).
  signTurn: Math.PI / 6,
  // The sign's fire stands whole this many frames after his blow. THE HOLD (T88 M): from lampsOut it dies down to the kit's embers, whole by click2,
  // so that HQ's door is the brightest thing in the hold.
  signUp: 8,
  // The coal: its glow as a coal (0 to 1), from click2.
  coal: 0.55,
  // Where the take does not name the event he caught fire on, he is taken as this many frames alight.
  alight: 600,
  // His fire to the kick back: the kit's cap (0 a coal no larger than he, 1 the whole fire). From the kick back he has no flame (T123 s 1).
  // The kicker's flash: its size, how far past the touching point it stands on the kicker (in balls), and on how many frames.
  kicked: 0.3, lipped: 0.5, kickSize: 0.9, kickIn: 0.45, kickFlash: 2,
  // THE STEEL BALL'S BLOW KNOCKS HIS FIRE OFF HIM (T123 g, T123 o 4, T123 t, T123 w a, T123 y 1 and 3). THE RAYS stand on the core: each
  // as its lean across the line where the rims meet (toward him; less than 0 toward the steel ball), its climb (less than 0 down to the
  // floor), its way along that line on the floor (less than 0 up the table, away from the lens) and its length in balls on the blow's own
  // frame; on the next frame each is `rayHalf` of that, and then none; where a ray begins, in shares of its length; how bright on each
  // frame. THE SPARKS are the rays' ends flung on: from the frame after the blow each flies on along its ray's way, losing `sprayDrag`
  // of its speed each frame, as a short streak that keeps `sprayKeep` frames of its flight behind it; from frame `sprayFew` only every
  // second is left; on frame `spray` there is none; how bright on each frame. How far apart the points of a ray or a streak lie, in
  // balls, the most points of a ray and of a streak, and the size of a point (the kit's least). The thread's call of the kit's coal.
  // `steelLamp`: the lamp of the effects kit at the meeting point (its field for a light with no flare drawn); off until that kit stands
  // at the join, for the kit of today would draw its whole flash there.
  rays: [[-0.8, 0.6, -0.3, 1], [-0.1, -0.9, 0.5, 0.7], [-0.35, 0.9, -0.3, 0.8], [-0.7, -0.6, 0.4, 0.95], [0.25, 0.95, -0.2, 0.6], [0.45, -0.8, 0.4, 0.55]] as const,
  rayHalf: 0.5, rayFrom: 0.12, rayLevel: [0.9, 0.6] as const,
  spray: 3, sprayDrag: 0.45, sprayKeep: 0.5, sprayFew: 2, sprayLevel: [0, 0.9, 0.6] as const, sprayStep: 0.03, rayPoints: 34, sprayPoints: 12, sprayPoint: 0.1,
  thread: 0.02, steelLamp: false,
  // THE KICK BACK TEARS HIS FLAME OFF HIM (T123 w c, T123 bb 3): ragged smoke and a few sparks are left at the place he was kicked from,
  // beside him (so many balls from his middle on kickBack's frame: across the page, down it), with A TAIL BACK ALONG THE WAY HE CAME,
  // drifting, on this many frames; how thick the smoke is. Its pieces, from the head down the tail, each: how far down the tail it
  // starts, in balls; how many frames old the kit's smoke is called (older is longer drawn out and thinner); how far it runs, in balls;
  // its share of the thickness; its skew off the tail's line. Where each spark starts from that place, its drift, how bright.
  tornAt: [1.1, -0.5] as const, tornFrames: 3, tornLevel: 0.7, tornPuffs: [[0, 2, 0.3, 1, 0.4], [0.2, 3, 0.35, 0.8, -0.3], [0.38, 4, 0.4, 0.55, 0.25], [0.55, 5, 0.3, 0.3, -0.2]] as const,
  // (T123 dd 2, the cloud's edge torn: TRIED AND LEFT OUT, all three seen on drawn frames. Shreds of the kit's smoke called new and thick came
  // out as pale ovals larger than the lobes; called thin, as pale soft ovals still; the kit's grit, its one dark piece with a hard edge, as a
  // scatter of small red squares. The kit's smoke is soft round pale pieces at any age and any thickness: a torn shred needs a piece the kit
  // does not have. What stands of that ruling: the cloud is moved off his rim, its tail shorter, so no veil lies on his glass.)
  tornSparks: [[-0.15, 0.1], [0.2, -0.1], [0.05, 0.3]] as const, tornDrift: 0.08, tornSpark: 1.5,
  // click3: the wind-up's flame on click3's own frame and the next, as shares of what it was on the last frame before (it falls, T123 d).
  torn: [0.85, 0.65],
  // THE WIND-UP (T88 A 2): the level of the flame on him on windUp's frame and on the last before click3 (no rim light: T117 B 4).
  wind: [0.25, 0.45], rise: 1.2,
  // THE WIND-UP'S FLAME IS ONE FLAME BEHIND HIM, NOT A RING ROUND HIM (T114 c, T103 e; the critic's read of 8:21 AM Dec 4: his flame read as a ring of fire round him).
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
  // (T123 s 5, T123 w b: it is small, its core under half a ball wide, and stands BESIDE the plate, `faceBy` balls past the plate's end on
  // his side, off the plate on every frame; `faceLight` is the share of its light on the roof.)
  face: 0.5, faceBy: 1, faceLevel: 2, faceFull: 2, faceAfter: 0.4, faceLight: 0.4,
  // THE SIGN'S FLASH LIES ON THE PLATE (T123 hh 3; this file's own switch `faceOnPlate`: off, the flash stands beside the plate as above, the
  // frames as they were). A ball past the plate's end it hung in the air with nothing under it wherever the lens stood behind the plate. On:
  // it lies on the plate itself, `faceIn` balls in from the plate's end on his side (the end nearest the wall he rams, two balls under it).
  faceOnPlate: true, faceIn: 0.3,
  // The flash at the wall where he rams the house, round his glass: its size. SMALL (T107 l): in way U's view the wall's point lies behind his
  // glass, and a glare there shows through him; his arrow is read on signHit.
  ram: 0.9,
  // The flash at his rim where the steel ball strikes him (T103 c: seen on steelHit's own film picture): its size and how bright.
  // (T123 y 1 and 4: THE CORE IS THE BLOW'S ONE LIGHT: on the blow's frame its hard white heart is about half a ball across, on the next
  // half that, then gone; it stands AT THE TOUCHING POINT, one place for the whole frame; its light on what stands by is low, so the
  // floor does not blink.)
  steel: [0.65, 0.33] as const, steelLevel: 3, steelLight: 0.3, steelToward: 0.05,
  // THE BLOW'S MARK ON THE HOUSE (T107 j, l): the sign's flash, its ring's burst and its fire BEGIN ON signHit's own frame (none: no wait).
  climb: 0,
  // The jet at click3: its frames.
  jet: 6,
  // THE DOUBLE CLICK (T127 y, T127 dd 4; this file's own switch `doubleClick`, off as committed: off, the two clicks are drawn as two clicks any length apart,
  // as before). Where the take lays click3 fewer than `double` frames after click2, the flipper takes him and throws him at once: two blows
  // of the flipper under him, each with its flash and its line on the flipper's top; no tell before the second (there is no room for one:
  // its flicker would lie over the first blow's line); no wind-up's flame (it needs a hold to rise in); his jet from click3's own frame.
  // The tell before click2 and the wind-up's flame stay as they are behind their names, for a take that gives them room.
  doubleClick: false, double: 8,
  // HIS FIRE IS NEVER OUT (T127 bf order 1, T128 l; switch `unbroken`, off as committed: off, the fire is as the older rulings had it). On, the
  // kit's burn is called on every frame from the border to click3: the house's wall, the kicker and the steel ball each knock it small on
  // the blow's own frame and through its stand (to `knock` of its cap) and it rises back over `knockFrames`; the steel ball's sparks fly off
  // it and the flame stays; from click2 it is whole again (the flipper's blow); after click3 it is the same fire streaming, not lit anew.
  unbroken: false, knock: 0.5, knockFrames: 6,
  // The effects kit's field `soft` on this file's burn, comet and jet calls (T127 aw, T128 l): on only beside a kit that knows the field.
  soft: false,
  // A BLOW'S FLASH IS HELD THROUGH ITS STAND (T128 l; switch `held`, off as committed). Where the take's clock stands on a blow's frame, the
  // flash stays as on its first frame for as long as the clock stands and dies after; and the flash round him at the house's wall is `ramBig`.
  held: false, ramBig: 1.6,
  // THE HOUSE'S BLOW STANDS AT THE PLACE OF CONTACT (T127 bz 1; switch `atWall`, off as committed: off, the flash stands round his glass). He
  // strikes the firehouse's east wall with his rim: the place is read from the take, half a ball from his middle against the turn the wall gives
  // his way. On, the flash stands ON THE WALL: `wallIn` balls past that place and `wallAlong` balls along the wall toward the house's middle,
  // `wallSize` large, with nothing of it over his glass as the lens sees it (the kit's `clear`); sparks fly from the flash's middle (`wallSparks`
  // large, for `wallFrames`; born at the place itself they flew behind his glass and showed through it: SEEN on a drawn frame). Nothing of it lies on his far side, so his own flame is seen there.
  atWall: false, wallIn: 0.3, wallAlong: 0.7, wallSize: 1.6, wallSparks: 0.5, wallFrames: 6, wallQuick: 1.4,
  // HIS FIRE IS WHOLE TO THE WALL (T127 bz 2; switch `wholeToWall`, off as committed: off, the lip's blow halves it). Read on pass 9: no flame was
  // seen on the two pictures before the wall. On, the lip leaves his fire `lippedLate` of its size, and the wall's blow knocks it to `kickedLate`.
  wholeToWall: false, lippedLate: 1, kickedLate: 0.5,
  // THE STEEL BALL IS SEEN COMING OUT AND SEEN KICKED (T130 b; switch `steelSeen`, off as committed). On the frame the firehouse's doors bang open
  // for it (the take's own name, else steelOut) a flash stands in the mouth, at the place the ball starts from, `outSize` large, with nothing of
  // it over the steel ball itself (the kit's `clear`): the dark ball stands out against it as it leaves. On steelKick the kicker that sends it
  // home flashes as the one that kicks him back does: on the kicker, past the point of its face the steel ball touches, on that frame and the next.
  steelSeen: false, outSize: 1.2, outLight: 0.3, outFrames: 6,
  // HIS FLAME DOES NOT STAND OVER THE STEEL BALL THAT STRUCK HIM (T127 bz 2; switches `clearOfSteel` and `standSmall`, off as committed). His way
  // after the blow leads off from the steel ball, so the flame behind his way points at it. `clearOfSteel`: from that blow to the second click
  // the cap on his fire (the kit's `most`) is taken down to what the gap between the two rims has room for: `gapLeast` where they touch, `gapPer`
  // more for every ball of gap. `standSmall`: over the same frames the slow fire that stands on him keeps `standShare` of its size (a field of
  // the kit's burn; a kit that lacks it draws as before). SEEN on drawn frames: the cap clears the steel ball two and three pictures after the
  // stand but leaves him little more than sparks on the stand itself; the small standing fire alone keeps him a flame there.
  clearOfSteel: false, gapLeast: 0.15, gapPer: 0.5, standSmall: false, standShare: 0.2,
  // HIS FIRE'S OWN LIGHT ON THE FLOOR (T130 ab 1; switch `floorLamp`, off as committed): on, the share `lampAt` of it is drawn (a field of the
  // kit's burn; a kit that lacks it draws as before).
  floorLamp: false, lampAt: 0.4,
  // EVERY BLOW THE TAKE NAMES INSIDE THIS SEQUENCE IS SEEN (T131 a; switch `returnSeen`, off as committed). The take's list of names is read:
  // each name of the kind blow between this sequence's two borders that the list below does not already hold gets its flash by the thing it
  // strikes (the take's own id): a steel ball, the touch between the two with its rays; a slingshot, the kicker's flash on its face; anything
  // else, a wall's flash at the place of contact, off his glass. Each such blow also turns his flame onto the way it sends him.
  returnSeen: false,
  // THE TOUCH'S RAYS ON A WALL AND ON A KICKER (T130 bi, T128 l; switch `touchRays`, off as committed): the rays and flung sparks of the steel
  // ball's blow stand at the place of contact of the house's wall, of each kicker and of each wall the take names, fanned toward the struck
  // thing's side and to both sides along it, `touchLong` as long as the steel ball's, none over his glass as the lens sees it (the kit's `clear`,
  // asked with where he is on the frame drawn). The struck thing does not move: the rays stay where the rims met.
  touchRays: false, touchLong: 0.6,
  // THE DARK ON click2 (T131 t; switch `darkOnClick`, off as committed): what this file keyed to lampsOut (the sign's fire dying to embers)
  // is keyed to click2.
  darkOnClick: false,
  // HIS FLAME OFF THE STEEL BALL AT THE BLOW (T131 x; switch `offSteel`, off as committed): a steel ball's blow turns his flame onto the way it
  // sends him only when its stand is over. Through the stand he rests against the steel ball and his flame still lies behind him on the way
  // he came, as it lay on the blow's own frame, away from the ball, so the ball's whole round is clear on the blow's own pictures; it is knocked small from the blow's own frame as before.
  offSteel: false,
  // THE STAR SMALLER THAN HE (the critic's read of 4:13 PM Dec 4; switch `starSmall`, off as committed): a touch's rays are `starLong` as long
  // as the steel ball's, so the whole star from end to end is narrower than his glass.
  starSmall: false, starLong: 0.4,
  // HIS GLASS PALE (T131 ee 2, T131 ey 1; switch `paleGlass`, off as committed): the kit lays a coal and its heart inside his glass while his
  // fire is small. With the switch they are taken out of this sequence's list, so no orange of the fire stands inside his rim; his flame
  // outside his rim is as it was. And the click's light under him is not drawn and the flash of click2 and of click3 throws no light: that light
  // lay on his arrow's edge as orange. The flipper's ring, the flash and the touch's rays tell the click.
  paleGlass: false,
  // THE KIT'S PALE (T131 hd; switch `kitPale`, off as committed): every fire call of this sequence gives the kit's `pale` at `paleShare`, so the
  // fire, its glow and its pool end at his rim as the lens sees him and the kit lays no coal in his glass. With it `paleGlass` no longer takes
  // the coal out of the list by its ids; `paleGlass` keeps the click's light off him. A kit without the word draws as before.
  kitPale: false, paleShare: 1,
  // HIS ARROW WHITE IN THE DARK (T131 ey 2, the critic's read of 5:14 PM Dec 4; switch `arrowLit`, off as committed): from click2 on every fire
  // call gives the kit's `arrow` at `arrowShare`, the least share of the kit's white light on his arrow that is kept while the room is dark.
  arrowLit: false, arrowShare: 1,
  // THE LIP'S FLASH BESIDE HIM (T131 gg; switch `lipBeside`, off as committed): on bank.2 the lip's flash stood where his rim meets the lip, which
  // the lens sees through his glass, so his arrow stood against white. On, the flash stands `lipAlong` balls along the wall from that place, on
  // the side he leaves by (`lipSide` 1) or the side he came from (-1), with nothing of it over his glass (the kit's `clear`). The sparks stay
  // at the place of contact.
  lipBeside: false, lipAlong: 0.8, lipSide: -1,
  // HIS FLAME FROM THE STEEL BALL'S BLOW (T131 hp, T131 hw; switch `flameFromSteel`, off as committed): where the take names the first steel
  // ball's blow on him, his fire counts from that name and not from the firehouse's kick; before its frame no fire of his is called at all.
  flameFromSteel: false,
  // A BLOW JUST BEFORE THE BORDER IS STILL SEEN (T128 l; switch `blowBefore`, off as committed): a blow the take names within the flash's
  // own frames before this sequence's border keeps its flash on this sequence's first frames, by the thing it strikes, as `returnSeen` lays it.
  blowBefore: false,
  // THE WALL ANSWERS (T131 hy 1; switch `wallDust`, off as committed): a blow of the kind wall that the take's list brings (see returnSeen)
  // shakes a thin fall of grit from the wall's top edge over the place of contact, begun on the blow's own frame: the kit's dust, grit, at the
  // wall's face, `dustUp` balls over the floor, `dustHalf` balls to either side, falling no further than the wall is high. Only where the wall
  // runs across the page (the kit's fall lies along a line across it); the wall itself does not move (T130 b).
  wallDust: false, dustUp: 1, dustHalf: 0.6, dustOut: 0.08, dustLevel: 1.5, dustFrames: 8, dustAcross: 0.8,
  // HIS FIRE STAYS SMALL BETWEEN THE TWO CLICKS OF A DOUBLE CLICK (switch `smallBetween`, off as committed: off, his fire is whole from the
  // second click on, as before). On, where the take lays the two clicks as a double click (see `doubleClick`), the second click knocks his fire
  // small and it stays small until the third click throws him: the fire grows once, at the throw. The kit's cap alone does not make a fast
  // ball's fire smaller to the eye (its body of flame is as long as he is fast), so the kit's level of the whole fire is taken down with it:
  // both at `knock`.
  smallBetween: false,
  // THE RING GOES DARK BETWEEN THE TWO CLICKS OF A DOUBLE CLICK (switch `ringGap`, off as committed: off, the ring of the second click dies over
  // `flipDies` frames, as before). On, in a double click the second click's ring dies inside the first half of the frames between the two
  // clicks and the flipper's top carries no ring through the second half: the ring is lit once for each click, with frames of no ring between.
  ringGap: false,
  // The scorch trail on the Street's floor: how many frames of his way it keeps.
  scorch: 90,
  // The stand-ins' own: the jet's width and length in balls.
  wide: 0.42, jetLong: 2.6,
  // The stand-in body of the lamp over HQ's door: its half width in balls.
  lamp: 0.7
}
const clamp = (u: number): number => Math.min(1, Math.max(0, u))
// (A steel ball by the take's id: `steel`, or `steel.` and its number.)
const steely = (x: { id?: string }): boolean => x.id === 'steel' || (x.id ?? '').startsWith('steel.')
// (`paleGlass`: the kit's two shapes that stand inside his glass.)
const IN_GLASS = ['pinball-fx.flare.coal', 'pinball-fx.flare.heart']
// EVERY NAME IS ASKED OF THE TAKE BEFORE IT IS READ (order 698, T127 dd 2): this is the one place in the file that reads a frame. An event the
// take does not name never comes: its frame lies past every frame, so nothing counted from it is drawn and nothing waits on it.
// A RETIRED NAME IS NOT THERE (T131 ht, T131 hw): a take may carry a name it no longer plays, with the kind retired, on its last frame, so that
// files which read it still load. This file takes such a name as one the take does not name. A take with no name of that kind: as before.
const RETIRED = new Set(namesOf('retired').map((x) => x.name))
const there = (name: string): boolean => hasFrame(name) && !RETIRED.has(name)
const when = (name: string): number => (there(name) ? frameOf(name) : Infinity)
// NO SHARE IS COUNTED OVER A SPAN OF NO LENGTH (T127 dd 2): how far along a span between two names, 0 to 1, from the frames gone since its
// first name. Two names on one frame, or the second before the first, or the second not named: the span is taken as one frame.
const over = (gone: number, span: number): number => clamp(gone / (span >= 1 ? span : 1))
const RIGHT = table.flippers.find((x) => x.tier === 2 && x.side === 'right')!

// The first frame of the ring on the flipper: the tell before click2 (T67 b). The flipper is DEAD in the drop (T81) and dark until then.
const ringOn = (): number => when(N.click2) - E.tell
// The stand-in shapes of a frame (see STAND), in the order they are drawn.
export const standInsAt = (n: number): Fx[] => {
  const f = when, b = ballAt(n), here: V3 = [b.x, b.y, b.z], out: Fx[] = []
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
  const grow = over(n - f(N.doorLit), f(N.click3) - f(N.doorLit))
  if (STAND.crown && grow > 0 && n < f(N.click3)) out.push({ name: 'crown', at: here, v: [grow, n * 0.35] })
  const d = n - f(N.click3), s = Math.hypot(b.vx, b.vy) || 1
  if (STAND.jet && d >= 0 && d < E.jet) out.push({ name: 'jet', at: here, v: [E.wide * 1.3], trail: Array.from({ length: 12 }, (_, k) => [b.x - (b.vx / s) * E.jetLong * ((k + 1) / 12), b.y - (b.vy / s) * E.jetLong * ((k + 1) / 12), b.z] as V3) })
  return out
}

// The numbers of the flipper's blows on click3 and on click2 among the blows' flashes (the list below holds 0 to 7).
const BLOWS = 8, SAVE = 9, FACE = 10, LAMP = 11, STEEL_OUT = 14, LIP = 16, SPRAY = 20, TORN = 300, MORE = 400, DUST = 40
export const draw: Draw = (at, out) => {
  const n = at.n, f = when, ball = ballAt(n), was = (back: number) => ballAt(n - back)
  // The frames since an event; of one the take does not name, E.alight (he comes into this sequence burning: his fire does not wait on a name).
  const since = (name: string): number => (there(name) ? n - f(name) : E.alight)
  const lit = E.flameFromSteel && there(BEFORE.struckAlight) ? n - f(BEFORE.struckAlight) : since(BEFORE.caughtFire)
  // THE STAND of a blow: how many frames after the blow's own the take's clock stands still (0 where it does not, or with `held` off).
  const stand = (t: number): number => { if (!E.held || !(t < Infinity)) return 0; let j = 0; while (j < 8 && ballAt(t + j).rate === 0) j++; return j }
  // The frames gone since a blow, the stand not counted: 0 on the blow's own frame and all through its stand.
  const after = (name: string): number => { const t = f(name), gone = n - t; return gone <= 0 ? gone : Math.max(0, gone - stand(t)) }
  const soft = { ...(E.soft ? { soft: true } : {}), ...(E.floorLamp ? { lamp: E.lampAt } : {}) } as object
  // (`kitPale`, `arrowLit`: the kit's two words, given in every fire call of a frame alike.)
  const glass = { ...(E.kitPale ? { pale: E.paleShare } : {}), ...(E.arrowLit && there(N.click2) && n >= f(N.click2) ? { arrow: E.arrowShare } : {}) } as object
  // HIS FIRE LIES BEHIND HIM ON THE WAY HE IS STRUCK ALONG, FROM THE BLOW'S OWN FRAME. On the frame of a blow that turns him and the few after
  // it, his real past lies on the OLD way: the kit (which keeps no memory and reads only where he was) lays his flame there, so a ball kicked back
  // flies through his own old flame (the critic's read of 9:14 AM Dec 4: a pale crescent at his left rim on 508, the steel ball not yet
  // there) and a ball thrown from a hold has no way at all. `struck(t)` tells the kit his past: true from the blow's frame t on, and before it the
  // line he LEAVES the blow on, run backward at the speed he leaves with (read from the take: t to three frames on). The blow is the cause seen.
  const struck = (t0: number) => (back: number) => { const t = t0 + stand(t0), m = n - back; if (m >= t) return ballAt(m); const p = ballAt(t), q = ballAt(t + 3), k = (t - m) / 3; return { x: p.x - (q.x - p.x) * k, y: p.y - (q.y - p.y) * k, z: p.z - (q.z - p.z) * k } }
  const sign = firedSign(), signBox: fx.Box = { x: sign.c[0] - sign.w, y: sign.c[1] - sign.h, w: sign.w * 2, h: sign.h * 2, z: sign.c[2] }
  const a = (trackAt('flipper.5', n) * Math.PI) / 180
  // The way the right Street flipper lies from its pivot on this frame (the pivot is at its right end).
  const ux = -Math.cos(a), uy = Math.sin(a)

  // THE DARK (ruling R9) is the table-lights kit's, called by this sequence's table layer: every lamp out at lampsOut in one frame.

  // HIS FIRE. Full from the border to the steel ball's blow, a tail on the board, with the scorch of his way to the sign on the Street's floor
  // (and, while the take still has the wire: one long body of flame on it).
  // WHICH OF HIS FIRES STANDS is picked by the last of its events that has come, each by its name: thrown by click3, else the wind-up, else
  // struck dead by the steel ball, else his whole fire. (The wind-up's flame falls over click3's own frames only where the take names a wind-up.)
  // The steel ball's blow: its rays and its flung sparks (drawn from the blow's frame on, whichever of his fires stands).
  const out2 = after(N.stop)
  const spray = (blow: string = N.stop, place: { x: number; y: number } | null = null): void => {
    const out2 = after(blow)
    if (out2 >= 0 && out2 < E.spray) {
      // THE BLOW'S RAYS AND ITS SPARKS (T123 o 3 and 4, T123 t, T123 w a, T123 y 1 and 3). On the blow's own frame five or six uneven
      // rays about a ball long stand on the core at the touching point; on the next frame they are half as long; then they are gone.
      // They fan upward and downward in the picture, to both sides of the line through the two balls' middles, most toward the steel
      // ball's side, where the gap opens as it leaves; none lies along that line itself (that way is the steel ball's body on one side
      // and his arrow on the other) and none over his crown. From the frame after the blow each ray's end is FLUNG ON along its ray's
      // way as a short streak lying along its own flight, slowing; on the third frame only every second is left; then none: nothing
      // stands where he was and nothing moves with him. Rays and streaks are rows of the kit's smallest points. No light is thrown by
      // them: the core's is the blow's one light. (T123 bb 2: the rays stand on the core, and on the frame after the blow the core is
      // at the middle of the gap between the two balls; the flung streaks start from where the rims met.)
      const t = f(blow), whole = Math.floor(out2 + 1e-6)
      const b = ballAt(t), sb = place ? { x: 2 * place.x - b.x, y: 2 * place.y - b.y } : steelAt(1, t) ?? b, g = Math.hypot(b.x - sb.x, b.y - sb.y) || 1, dx = (b.x - sb.x) / g, dy = (b.y - sb.y) / g
      const met: V3 = [(b.x + sb.x) / 2 + dx * (place ? 0 : E.steelToward), (b.y + sb.y) / 2 + dy * (place ? 0 : E.steelToward), b.z + 0.5]
      const tw = t + (whole > 0 ? stand(t) : 0) + whole, bw = ballAt(tw), sw = steelAt(1, tw) ?? bw
      const gap: V3 = whole < 1 || place ? met : [(bw.x + sw.x) / 2, (bw.y + sw.y) / 2, bw.z + 0.5]
      const flown = (age: number) => (1 - Math.pow(1 - E.sprayDrag, Math.max(0, age))) / E.sprayDrag
      const row = (id: number, o: V3, way: readonly [number, number, number, number], from: number, to: number, most: number, level: number) => {
        const [lean, climb, along, long0] = way, long = long0 * (place ? (E.starSmall ? E.starLong : E.touchLong) : 1), points = Math.min(most, Math.max(2, Math.ceil((long * (to - from)) / E.sprayStep) + 1))
        for (let j = 0; j < points; j++) {
          const d = long * (from + ((to - from) * j) / (points - 1))
          fx.blow(out, { id: id + j, at: { x: o[0] + (dx * lean - dy * along) * d, y: o[1] + (dy * lean + dx * along) * d, z: o[2] + climb * d }, age: 0, frames: 4, size: E.sprayPoint, level: level * (0.4 + (0.6 * j) / (points - 1)), light: 0, ...(place ? ({ clear: [ballAt(n)] } as object) : {}) })
        }
      }
      E.rays.forEach((way, i) => {
        const id = SPRAY + i * (E.rayPoints + E.sprayPoints)
        if (whole < E.rayLevel.length) row(id, gap, way, E.rayFrom, whole < 1 ? 1 : E.rayHalf, E.rayPoints, E.rayLevel[whole]!)
        if (whole >= 1 && !(whole >= E.sprayFew && i % 2)) row(id + E.rayPoints, met, way, flown(out2 + 1 - E.sprayKeep), flown(out2 + 1), E.sprayPoints, E.sprayLevel[whole] ?? 0)
      })
    }
  }
  // (`returnSeen`: the blows the take names inside this sequence beyond those this file knows by name, each with the thing it strikes.)
  const known: string[] = [N.click1, N.bank1, N.bank2, N.signHit, N.kickBack, N.slingWire, ...N.steelHit, N.flipperOn, N.click2, N.click3]
  const more = E.returnSeen ? namesOf('blow').filter((x) => !known.includes(x.name) && f(x.name) >= f(N.in) - (E.blowBefore ? E.blow : 0) && f(x.name) < f(N.out)) : []
  const doubled = E.doubleClick && f(N.click3) >= f(N.click2) && f(N.click3) - f(N.click2) < E.double
  const wound = doubled ? Infinity : f(N.windUp), thrownFrom = f(N.click3) + (wound < Infinity ? E.torn.length : 0)
  if (n < thrownFrom && n < wound && (E.unbroken || n < f(N.stop))) {
    // THE RAM KNOCKS HIS FIRE DOWN, AND IT STAYS DOWN TO THE STEEL BALL'S BLOW (T117 D 3: his fire smaller than he before the steel ball's blow;
    // T107 j, the critic's read of 9:14 AM Dec 4: on 486 to 489 his fire outdid the roof's flash; T107 l: the steel
    // ball is seen coming, not under his flame). On signHit's own frame the kit's cap `most` falls at once (a ball that is struck: the blow is
    // the cause seen). From the kick back its level comes down too (over E.kickEase frames), so the pale crown at his leading rim does not read
    // as a flash before the steel ball has reached him (the critic's read of 9:14 AM Dec 4).
    // THE LIP KNOCKS IT DOWN FIRST (the director's word of 9:19 AM Dec 4: on 486 to 489 the house's blow is the larger thing, his fire the smaller): from the
    // lip's blow on bank.2 (seen struck, T117 D 1) his fire is no more than E.lipped of its size, so he comes to the wall with a flame smaller than he.
    const rammed = there(N.signHit) && n >= f(N.signHit), lipped = there(N.bank2) && n >= f(N.bank2)
    const back = there(N.kickBack) && n >= f(N.kickBack)
    // FROM THE KICK BACK HIS FIRE IS ONE SMALL BODY OF FLAME BEHIND HIM, WITH NOTHING OF IT AHEAD OF HIM (T123 o points 1 and 2; the critic's
    // read of 10:26 AM Dec 4). FOUND by with and without: the pale halo on kickBack's frame and the pale crescent on the next were not the
    // kicker's flash (that flash off: the same picture) but the kit's burn, whose fire hugs his rim on his leading side: as the kick turns him
    // it stood before him, toward the steel ball, and read as a flash before the touch. The kit's comet lays nothing ahead of him.
    // (T123 s 1: FROM THE KICK BACK HE HAS NO FLAME. The kit's body of flame was tried joined to his trailing rim and stood apart from him
    // with floor between; out is the sure way. The kicker's flash below is the cause seen.)
    // (`unbroken`: the last of the blows that turn him, by name; his flame lies back along the way that blow sends him.)
    const turners = [N.kickBack, N.stop, N.click2, ...more.map((x) => x.name)], steels = [N.stop, ...more.filter((x) => steely(x)).map((x) => x.name)]
    const hit = E.unbroken ? turners.reduce((t, name) => (f(name) <= n && f(name) > t ? f(name) : t), -Infinity) : -Infinity
    const turned = E.unbroken ? turners.reduce((t, name) => { const at = f(name), from = E.offSteel && steels.includes(name) ? at + stand(at) : at; return from <= n && at > t ? at : t }, -Infinity) : -Infinity
    if (E.unbroken) {
      const cap = n >= f(N.click2) ? 1 : rammed ? (E.wholeToWall ? E.kickedLate : E.kicked) : lipped ? (E.wholeToWall ? E.lippedLate : E.lipped) : 1
      // (`clearOfSteel`: the gap between his rim and the rim of the steel ball that struck him, in balls, on this frame.)
      const sb = E.clearOfSteel && n >= f(N.stop) && n < f(N.click2) ? steelAt(1, n) : null
      const room = sb ? Math.min(1, E.gapLeast + E.gapPer * Math.max(0, Math.hypot(ball.x - sb.x, ball.y - sb.y) - 1)) : 1
      // (`offSteel`: through a steel ball's stand the picture holds: his past is read as it lay on the blow's own frame, so the flame keeps the
      // shape it had there and does not rise as a standing fire beside the ball.)
      const rest = E.offSteel ? steels.find((name) => n >= f(name) && n < f(name) + stand(f(name))) : undefined, held = rest ? n - f(rest) : 0
      const past = turned > -Infinity ? struck(turned) : was
      const between = E.smallBetween && doubled && n >= f(N.click2)
      const knocked = hit > -Infinity && hit !== f(N.click2) ? E.knock + (1 - E.knock) * over(Math.max(0, n - hit - stand(hit)), E.knockFrames) : 1
      fx.burn(out, { n, ball, was: held ? (back: number) => past(back + held) : past, lit, most: cap * knocked * room * (between ? E.knock : 1), ...(between ? { level: E.knock } : {}), ...(E.standSmall && n >= f(N.stop) && n < f(N.click2) ? { stand: E.standShare } : {}), ...soft, ...glass })
      if (n >= f(N.stop)) spray()
      for (const x of more) if (steely(x)) spray(x.name)
    }
    else if (!back) fx.burn(out, { n, ball, was, lit, most: rammed ? E.kicked : lipped ? E.lipped : 1, ...soft, ...glass })
    // (T123 w c: HIS FLAME IS NOT CUT DEAD. On kickBack the kicker's blow tears it off him: ragged smoke with a tail back along the way he came (T123 bb 3)
    // and a few sparks stay at the place he was kicked from, beside him and not on him, drift, and are gone before the steel ball's blow. Smoke and small pale
    // points only: no flame.)
    else {
      const t = f(N.kickBack), age = n - t, k = ballAt(t), at = { x: k.x + E.tornAt[0], y: k.y + E.tornAt[1], z: k.z }
      if (age < E.tornFrames) {
        // (The tail lies back along the way he came to the kicker: from his place on the frame before to his place on kickBack's.)
        const p = ballAt(t - 1), l = Math.hypot(p.x - k.x, p.y - k.y) || 1, bx = (p.x - k.x) / l, by = (p.y - k.y) / l
        E.tornPuffs.forEach(([down, old, far, share, skew], i) => fx.snuff(out, { id: TORN + 10 + i, at: { x: at.x + bx * down, y: at.y + by * down, z: at.z }, way: { x: bx - by * skew, y: by + bx * skew }, age: age + old, far, level: E.tornLevel * share * (1 - Math.floor(age + 1e-6) / E.tornFrames), frames: E.tornFrames + old + 1 }))
        E.tornSparks.forEach(([x, y], i) => fx.blow(out, { id: TORN + 1 + i, at: { x: at.x + x * (1 + E.tornDrift * age * 4), y: at.y + y * (1 + E.tornDrift * age * 4), z: at.z + 0.5 - 0.1 * age }, age: 0, frames: 4, size: E.sprayPoint, level: E.tornSpark * (1 - age / E.tornFrames), light: 0 }))
      }
    }
    if (there(N.wireOn) && there(N.coilIn)) fx.wireFire(out, Math.min(clamp((n - f(N.wireOn)) / E.wireEase), clamp((f(N.coilIn) - n) / E.wireEase)))
    if (n >= f(ringFrom())) fx.scorch(out, { was, frames: Math.min(E.scorch, n - f(ringFrom())) })
  } else if (n < thrownFrom && n < wound) {
    // Stopped dead by the steel ball: his fire sinks to a coal, and a coal he stays down the slope, onto the dead flipper, through the save and the
    // catch (T81: the scene's low place). T63 a: the coal JUMPS ONCE on the door's light, his answer to it, and falls back.
    const door = n - f(N.doorLit)
    // FROM THE BLOW HE HAS NO FLAME, ONLY HIS ONE THREAD OF SMOKE, UNTIL THE WIND-UP'S FLAME GROWS (T123 g, 10:01 AM Dec 4). The take all but
    // stops him on steelHit: THE DEAD STOP IS SHOWN AS THE BLOW'S. His fire is KNOCKED OFF HIM and flies ON along the way he was going, with the
    // steel ball, as rays and flung sparks that are gone inside E.spray frames (below): never a cloud (no smoke puff), the steel ball sharp and
    // solid. No burn is called from steelHit on.
    // NO GLOW SITS IN HIS GLASS FROM THE BLOW TO click2 (T113 s 2): to click2 the kit's coal is called at E.thread, which is its thread of smoke
    // and no glow that is seen; the flipper's blow on click2 wakes the coal (a cause seen), with ONE jump on the door's light (T63 a).
    // (The thread rises from HIM: the kit lays it along the way he came, and after the flipper's catch it hung in the air where he had been,
    // streaks with no cause, by the critic's read of 9:15 AM Dec 4. So the coal is told he stands.)
    if (out2 >= 1) fx.coal(out, { n, ball, was: () => ball, glow: n < f(N.click2) ? E.thread : Math.min(1, E.coal + (door >= 0 ? E.jump * Math.max(0, 1 - door / E.jumpDies) : 0)), ...glass })
    spray()
  } else if (n < thrownFrom) {
    // THE WIND-UP (T88 A 2): his fire rises with the wind-up, and with nothing else, a little more on every frame (T43): ONE FLAME standing behind
    // and over him, taller on every frame. HIS GLASS IS NOT FILLED (T114 r 4, the critic's read of 8:53 AM Dec 4:
    // his glass filled with orange from 556 on; T117 B 4: his glass is glass): no glow is laid in it; his arrow stands white on clear glass.
    // click3 DOES NOT PUT THAT FLAME OUT IN ONE FRAME (T123 d, the critic's read of 9:56 AM Dec 4: the flame went out between 559 and 560
    // and he stood faint on 560, 561: FOUND by with and without, the kit's jet is a pale body that stood
    // behind his clear glass and shone through it). The same flame stays on him on click3's frame and the next, falling by E.torn as he is
    // thrown out from under it; the jet is not called here. pin_s05's fire takes it on from s05.
    // (n may lie between two frames, a moment of the open shutter: the frame it lies in is asked.)
    const torn = n >= f(N.click3) ? E.torn[Math.floor(n - f(N.click3) + 1e-6)] ?? 0 : 1
    const up = over(n - f(N.windUp) + 1, f(N.click3) - f(N.windUp))
    // (click3's way; where the take names no click3, his own way on this frame)
    const t3 = there(N.click3) ? f(N.click3) : n, p0 = ballAt(t3), p1 = ballAt(t3 + 3)
    const reach = (E.tail[0]! + (E.tail[1]! - E.tail[0]!) * up) * torn
    // (the kit's way he came is laid from over and beyond him: `rise` parts up to one part of click3's way along the floor)
    const fl = Math.hypot(p1.x - p0.x, p1.y - p0.y) || 1, wl = Math.hypot(E.rise, 1)
    const wx = (p1.x - p0.x) / fl / wl, wy = (p1.y - p0.y) / fl / wl, wz = E.rise / wl
    const behind = (back: number) => { const d = Math.min(reach, (E.lean / 60) * back) + E.creep * back; return { x: ball.x + wx * d, y: ball.y + wy * d, z: ball.z + wz * d } }
    const level = (E.wind[0]! + (E.wind[1]! - E.wind[0]!) * up) * torn
    fx.comet(out, { n, ball, was: behind, lit, level, long: reach / level, near: [0, 0], ...glass })
    // NO RING ROUND HIS GLASS (T117 B 4, the director's word of 9:32 AM Dec 4: the white ring on 546 to 560 was this file's own call of the kit's glass ring, and it is off): the kit's rim
    // light is not called in the wind-up, and not on click3's two frames after it.
  } else {
    // After click3's two frames (pin_s05's span; drawn here only if this cell is asked for a frame past its own): the comet's fire behind him on
    // the line he is thrown along (`struck`, above).
    const d = n - f(N.click3), thrown = struck(f(N.click3))
    if (d < E.jet) fx.jet(out, { n, ball, was: thrown, age: d, frames: E.jet, ...soft, ...glass })
    fx.comet(out, { n, ball, was: thrown, lit: E.unbroken ? lit : since(N.doorLit), air: d, ...soft, ...glass })
  }

  // EVERY BLOW HAS ITS FLASH (the kit's blow: full on its own frame and in the picture on the next, the law of two frames): small at the two banks
  // and the kick back, a ball and a half at the sign and at each steel ball, where the two meet.
  // (name, size, the steel ball that strikes him there or 0)
  const base: [string, number, number][] = [[N.bank1, E.crack, 0], [N.bank2, 0, 0], [N.signHit, E.held ? E.ramBig : E.ram, 0], [N.kickBack, E.kickSize, 0], [N.slingWire, E.sling, 0], ...N.steelHit.map((x, i): [string, number, number] => [x, E.steel[0], i + 1])]
  const how = (x: { id?: string }): string => (steely(x) ? 'steel' : (x.id ?? '').includes('sling') ? 'kick' : 'wall')
  const blows: [string, number, number, string][] = [...base.map(([a, b, c]): [string, number, number, string] => [a, b, c, '']), ...more.map((x): [string, number, number, string] => [x.name, how(x) === 'steel' ? E.steel[0] : how(x) === 'kick' ? E.kickSize : E.wallSize, how(x) === 'steel' ? 1 : 0, how(x)])]
  blows.forEach(([name, size, steel, kind], i) => {
    const id = i < base.length ? i : MORE + 2 * (i - base.length)
    if (!there(name) || size <= 0) return
    const age = after(name)
    if (E.wallDust && kind === 'wall' && age >= 0 && age < E.dustFrames) {
      const t = f(name), b = ballAt(t); let still = 0; while (still < 8 && ballAt(t + still).rate === 0) still++
      const p = ballAt(t - 1), q = ballAt(t + still + 1), tx = q.x - 2 * b.x + p.x, ty = q.y - 2 * b.y + p.y, tl = Math.hypot(tx, ty) || 1
      if (Math.abs(ty) / tl >= E.dustAcross) {
        const cx = b.x - (0.5 * tx) / tl, cy = b.y - (0.5 * ty) / tl
        fx.dust(out, { id: DUST + i, from: { x0: cx - E.dustHalf, x1: cx + E.dustHalf, y: cy + (E.dustOut * ty) / tl, z: b.z + E.dustUp }, age, level: E.dustLevel, grit: true, drop: E.dustUp, frames: E.dustFrames })
      }
    }
    // The steel ball's blow (T117 D 3, T48 point 6): its flash stands between the two balls on its own frame and three after, and is gone.
    const frames = steel ? E.steelDies : E.blow
    if (age < 0 || age >= frames) return
    const b = ballAt(f(name)), s = steel ? steelAt(steel, f(name)) : null
    // (On signHit the flash at him stands behind and around his glass, never over it: his arrow is read in the ram; the sign's face has its own below.)
    // THE TOUCH (T121 C, T113 s 2, u 2; the critic's read of 8:53 AM Dec 4: a gap of a quarter of the steel ball's width between the rims,
    // with the flash's core lying in it): the flash had a white heart half a ball wide, drawn before both balls, over the place where their rims meet.
    // Now it is ONE SMALL HARD POINT at the point of touch, its core no wider than a quarter of a ball, so both rims are seen meeting in it, and
    // its light is thrown outward on the steel ball and the floor (the kit's `light`); nothing of it lies over either ball.
    // (T123 o point 3: the flare stands where the two rims meet AT THE MOMENT ASKED, between the two as they part, not where they met at the
    // frame's start: within one frame the steel ball has left, and a flare left behind lay on its shoulder.)
    // (T123 s 2, T123 t: the core stands E.steelToward balls on HIS side of the meeting point, so the steel ball's rim is clear of it, and it
    // is gone by the second frame after the blow.)
    if (s) {
      // (The core stands where the two rims met on the blow's own frame; on the next frame, the two having parted, at the middle of the
      // gap between them (T123 bb 2), not inside his rim. The frame asked is taken whole, so the open shutter's two moments lay it once.)
      const w = Math.floor(n + 1e-6), since0 = Math.floor(age + 1e-6), first = since0 === 0, bn = first ? b : ballAt(w), sn = first ? s : steelAt(steel, w) ?? s
      const g = Math.hypot(bn.x - sn.x, bn.y - sn.y) || 1, toward = first ? E.steelToward : 0, mx = (bn.x + sn.x) / 2, my = (bn.y + sn.y) / 2, mz = (bn.z + sn.z) / 2 + 0.5
      const core = E.steel[since0]
      // (T123 t: the lamp at the meeting point is the effects kit's, a light with nothing drawn, on the blow's frame and the two after.)
      if (E.steelLamp && age < 3) fx.blow(out, { id: LAMP + steel - 1, at: { x: mx, y: my, z: mz }, age, size: E.steel[0], frames, level: E.steelLevel, light: 0.5, ...({ flare: false, reach: 3 } as object) })
      if (core) fx.blow(out, { id, at: { x: mx + ((bn.x - sn.x) / g) * toward, y: my + ((bn.y - sn.y) / g) * toward, z: mz }, age: 0, size: core, frames, level: E.steelLevel, light: E.steelLight })
    }
    // THE KICK BACK'S FLASH IS THE KICKER'S OWN (T123 o 1, T123 s 3): it stands ON THE KICKER, past the point of its face that he touches
    // (the nearest point of the nearest slingshot's long face), E.kickIn balls further in, clear of his glass, larger than a bank's crack,
    // on kickBack's frame and the next, as bright on the second as on the first, and on no other. It stays on the kicker as he leaves.
    else if (name === N.kickBack || kind === 'kick') {
      let best: { x: number; y: number; d: number } | null = null
      for (const sl of table.slings) {
        const ex = sl.c[0] - sl.a[0], ey = sl.c[1] - sl.a[1], k = clamp(((b.x - sl.a[0]) * ex + (b.y - sl.a[1]) * ey) / (ex * ex + ey * ey))
        const x = sl.a[0] + ex * k, y = sl.a[1] + ey * k, d = Math.hypot(x - b.x, y - b.y)
        if (!best || d < best.d) best = { x, y, d }
      }
      if (!best) return
      if (E.touchRays) spray(name, best)
      if (age >= E.kickFlash) return
      const d = best.d || 1
      fx.blow(out, { id, at: { x: best.x + ((best.x - b.x) / d) * E.kickIn, y: best.y + ((best.y - b.y) / d) * E.kickIn, z: b.z + 0.5 }, age: 0, size, frames })
    }
    else if ((name === N.signHit && E.atWall) || kind === 'wall') {
      // (The place of contact: half a ball from his middle against the turn the wall gives his way; the way in is read on the frame before
      // the blow, the way out on the frame after its stand.)
      const t = f(name); let still = 0; while (still < 8 && ballAt(t + still).rate === 0) still++
      const p = ballAt(t - 1), q = ballAt(t + still + 1), tx = q.x - 2 * b.x + p.x, ty = q.y - 2 * b.y + p.y, tl = Math.hypot(tx, ty) || 1
      const cx = b.x - (0.5 * tx) / tl, cy = b.y - (0.5 * ty) / tl
      const house = table.models.find((m) => m.id === 'street.firehouse'), hx = house ? house.box[0] + house.box[2] / 2 - cx : 0, hy = house ? house.box[1] + house.box[3] / 2 - cy : 0
      const side = Math.sign(hx * (-ty / tl) + hy * (tx / tl)) || 1, along = name === N.signHit ? E.wallAlong : 0, ax = (-ty / tl) * side * along, ay = (tx / tl) * side * along
      // (A wall's rays stand on the flash's own middle, on the wall beside him: the place where the rims meet lies behind his glass as the lens sees it.)
      if (E.touchRays) spray(name, { x: cx - (E.wallIn * tx) / tl + ax, y: cy - (E.wallIn * ty) / tl + ay })
      fx.blow(out, { id, at: { x: cx - (E.wallIn * tx) / tl + ax, y: cy - (E.wallIn * ty) / tl + ay, z: b.z + 0.5 }, age, size: E.wallSize, frames, ...({ clear: [b] } as object) })
      if (E.wallSparks > 0 && age < E.wallFrames) fx.sparks(out, { id: name === N.signHit ? 1 : 2, at: { x: cx - (E.wallIn * tx) / tl + ax, y: cy - (E.wallIn * ty) / tl + ay, z: b.z + 0.5 }, age, frames: E.wallFrames, size: E.wallSparks, quick: E.wallQuick })
    }
    else fx.blow(out, { id, at: { x: b.x, y: b.y, z: b.z + 0.5 }, age, size, frames, around: name === N.signHit })
  })

  // THE RAM (T102 g; through way U's view, T107 j, l): IT IS THE HOUSE HE RAMS. He strikes the firehouse's wall under the sign. On signHit's own
  // frame a SMALL flash stands round his glass (above, in the list of blows: nothing of it over him, his arrow read), dust is shaken from the wall
  // at his rim, and THE BLOW'S MARK is the house's own: the sign's flash, its ring's burst and its fire begin on that frame, over him, and the
  // fire stays. Nothing new stands at rest.
  { const age = after(N.signHit); if (age >= 0 && age < E.blow + E.climb) {
    const b = ballAt(f(N.signHit))
    fx.dust(out, { id: 0, from: { x0: b.x - 0.75, x1: b.x - 0.35, y: b.y, z: b.z + 1.6 }, age, level: 1.5, grit: true, drop: 1 })
    fx.blow(out, { id: FACE, at: { x: sign.c[0] + sign.w + (E.faceOnPlate ? -E.faceIn : E.faceBy), y: sign.c[1], z: sign.c[2] }, age: age - E.climb, size: E.face, frames: E.blow, level: age - E.climb < E.faceFull ? E.faceLevel : E.faceAfter, light: E.faceLight })
  } }

  // The steel ball's own two moments (`steelSeen`): the doors' bang as it comes out, and the kicker's flash as it is sent home.
  if (E.steelSeen) {
    const doors = there('houseDoors') ? 'houseDoors' : N.steelOut[0]!
    if (there(doors)) {
      const t = f(doors), age = n - t, from = steelAt(1, t), now = steelAt(1, n)
      if (from && age >= 0 && age < E.outFrames) fx.blow(out, { id: STEEL_OUT, at: { x: from.x, y: from.y, z: from.z + 0.5 }, age, size: E.outSize, frames: E.outFrames, light: E.outLight, ...(now ? { clear: [now] } : {}) })
    }
    if (there('steelKick')) {
      const t = f('steelKick'), age = n - t, sb = steelAt(1, t)
      if (sb && age >= 0 && age < E.kickFlash) {
        let best: { x: number; y: number; d: number } | null = null
        for (const sl of table.slings) {
          const ex = sl.c[0] - sl.a[0], ey = sl.c[1] - sl.a[1], k = clamp(((sb.x - sl.a[0]) * ex + (sb.y - sl.a[1]) * ey) / (ex * ex + ey * ey))
          const x = sl.a[0] + ex * k, y = sl.a[1] + ey * k, d = Math.hypot(x - sb.x, y - sb.y)
          if (!best || d < best.d) best = { x, y, d }
        }
        if (best) { const d = best.d || 1; fx.blow(out, { id: STEEL_OUT + 1, at: { x: best.x + ((best.x - sb.x) / d) * E.kickIn, y: best.y + ((best.y - sb.y) / d) * E.kickIn, z: sb.z + 0.5 }, age: 0, size: E.kickSize, frames: E.blow }) }
      }
    }
  }

  // bank.2 is the lip of the chute's mouth in the top wall (T91 A 3): the lip is SEEN struck, sparks at it with the flash.
  if (there(N.bank2)) {
    const t = f(N.bank2), age = n - t, b = ballAt(t), p = ballAt(t - 1), q = ballAt(t + 1)
    // Where his rim meets the lip: half a ball from his middle, against the turn the lip gives his way.
    const tx = q.x - 2 * b.x + p.x, ty = q.y - 2 * b.y + p.y, tl = Math.hypot(tx, ty) || 1
    const lip = { x: b.x - (0.5 * tx) / tl, y: b.y - (0.5 * ty) / tl }
    if (age >= 0 && age < E.lip) fx.sparks(out, { id: 0, at: lip, age, frames: E.lip, size: E.lipSparks, quick: E.lipQuick })
    if (age >= 0 && age < E.blow) {
      // (`lipBeside`: along the wall, which runs square to the turn it gives his way.)
      const ux = -ty / tl, uy = tx / tl, by = (Math.sign(ux * (q.x - b.x) + uy * (q.y - b.y)) || 1) * E.lipSide * (E.lipBeside ? E.lipAlong : 0)
      fx.blow(out, { id: LIP, at: { x: lip.x + ux * by, y: lip.y + uy * by, z: b.z + 0.5 }, age, size: E.lipFlash, frames: E.blow, level: E.lipLevel, ...(E.lipBeside ? ({ clear: [b] } as object) : {}) })
      const lamp = table.lamps.filter((l) => l.tier === 2).map((l) => ({ l, d: Math.hypot(l.c[0] - lip.x, l.c[1] - lip.y) })).sort((u, v) => u.d - v.d)[0]
      if (lamp && lamp.d < E.lampNear) fx.blow(out, { id: LIP + 1, at: { x: lamp.l.c[0], y: lamp.l.c[1], z: b.z + 0.1 }, age, size: E.lampFlash, frames: E.blow, light: 0.3, level: E.lampLevel })
    }
  }

  // HE CALLS HIS SHOT: the pointer's ring flickers on round the sign from the first frame of his way to it, stays, bursts outward at the hit.
  // THE RING IS DRAWN ONLY WHERE THE LENS SEES THE PLATE'S FACE (T123 cc 1): seen from the plate's back it reads as a hoop over the roof with no
  // cause. The frames are picked by the lens of the frame itself (this sequence's lens cell), by no name of a cut: the eye is on the face's side
  // of the plate or it is not. No lens from the cell (the scene's standing lens has the frame): the ring as it was.
  // (The lens is asked only on the ring's own frames: on no other frame does this layer read it.)
  // (No ring where the take names no blow on the sign: a shot that is not played is not called.)
  if (ringSign && there(N.signHit) && n >= f(ringFrom()) && after(N.signHit) < E.climb + E.burst) {
    const eye = lens(at)?.eye
    const faced = !eye || (eye[1] - (540 - sign.c[1] * BALL)) * -Math.sin(E.signTurn) + (eye[2] - sign.c[2] * BALL) * Math.cos(E.signTurn) > 0
    const d = n - f(ringFrom()), gone = after(N.signHit) - E.climb
    if (!faced) { /* the plate's back: no ring */ }
    else if (gone >= 0) fx.ring(out, { round: signBox, state: 'burst', k: gone / E.burst, n })
    else if (d < E.flicker) fx.ring(out, { round: signBox, state: 'flicker', k: d / E.flicker, n })
    else fx.ring(out, { round: signBox, state: 'lit', k: 1, n })
  }
  // The sign burns from his blow: alone until the kick back; from lampsOut it dies and by click2 it is embers (T88 M), a plain function of n.
  if (burnSign && n >= f(N.signHit) + E.climb) {
    // THE HOLD (T88 M): the sign's fire DIES DOWN TO EMBERS by the kit's own call, it is not put out and its level does not fall: the embers rise
    // evenly from lampsOut to click2 and are held.
    const dark = E.darkOnClick && there(N.click2) ? f(N.click2) : f(N.lampsOut)
    fx.roofFire(out, { n, model: 'street.firehouse', age: n - f(N.signHit) - E.climb, level: clamp((n - f(N.signHit) - E.climb + 1) / E.signUp), embers: over(n - dark, f(N.click2) - dark), edge: over(n - dark, f(N.click2) - dark) })
  }

  // The pointer's ring on the right Street flipper (the kit's ring on a flipper, ruling T39: one closed line round its top). THE CLICK IS TOLD
  // (T67 b, T77 g): the ring flickers under him on the `tell` frames before each click, is solid on the click's own frame and dies on the flipper
  // over the frames after (T114 c: no ring opens from it). At no
  // other time is it lit: the flipper is dead in the drop (T81), and in the hold HQ's door is the only thing that lights (T88 A 2).
  {
    const c2 = n - f(N.click2), c3 = n - f(N.click3), bat = { flipper: RIGHT, deg: trackAt('flipper.5', n), n }
    if (c3 >= 0 && c3 < E.flipDies) fx.flipperRing(out, { ...bat, state: 'lit', k: 1 - c3 / E.flipDies })
    else if (!doubled && c3 >= -E.tell && c3 < 0) fx.flipperRing(out, { ...bat, state: 'flicker', k: (c3 + E.tell) / E.tell })
    else if (E.ringGap && doubled && c2 >= 0) { const dies = Math.min(E.flipDies, (f(N.click3) - f(N.click2)) / 2); if (c2 < dies) fx.flipperRing(out, { ...bat, state: 'lit', k: 1 - c2 / dies, wide: E.thin * 2.2 }) }
    else if (c2 >= 0 && c2 < E.flipDies) fx.flipperRing(out, { ...bat, state: 'lit', k: 1 - c2 / E.flipDies, wide: E.thin * 2.2 })
    else if (c2 >= -E.tell && c2 < 0) fx.flipperRing(out, { ...bat, state: 'flicker', k: (c2 + E.tell) / E.tell })
  }
  // The click's light lies ON the flipper where he is struck (T31 b, point 4): the place on the flipper's middle line nearest him, on its top.
  const along = (ball.x - RIGHT.pivot[0]) * ux + (ball.y - RIGHT.pivot[1]) * uy
  const under = { x: RIGHT.pivot[0] + ux * along, y: RIGHT.pivot[1] + uy * along, z: F2 + E.top }
  // click2 and click3: he is thrown by what he clicked: the flipper's blow UNDER him, a thing and no lift of the picture (the flipper's top is never
  // whiter than he; on click2 the flash stands under and beside him and does not wash him pale: the director, 5:13 AM).
  // (`touchRays`: each click's rays stand on its own frame at the flipper's edge where he is struck, beside him, so the blow is seen on the
  // frame it falls on; the flash under him is hidden by his own glass on that frame.)
  if (E.touchRays) for (const name of [N.click2, N.click3]) { if (!there(name)) continue
    const c = ballAt(f(name)), k = (c.x - RIGHT.pivot[0]) * ux + (c.y - RIGHT.pivot[1]) * uy, px = RIGHT.pivot[0] + ux * k - c.x, py = RIGHT.pivot[1] + uy * k - c.y, pl = Math.hypot(px, py) || 1
    spray(name, { x: c.x + (px / pl) * 0.5, y: c.y + (py / pl) * 0.5 })
  }
  if (n >= f(N.click2)) fx.blow(out, { id: SAVE, at: under, age: n - f(N.click2), size: E.crack, frames: E.blow, light: E.paleGlass ? 0 : E.under })
  if (n >= f(N.click3)) fx.blow(out, { id: BLOWS, at: under, age: n - f(N.click3), size: E.crack, frames: E.blow, light: E.paleGlass ? 0 : E.under })
  // The click's light snaps on two frames before each click (T67 b 2; on click3 his point stays on the door, T77 g). IT LIES ON THE FLIPPER under
  // him, as the kit draws it (the critic, 8:21 AM Dec 4: held a ball over his glass it lay in the picture as a flat orange oval on the floor behind
  // him, like paint).
  ;[N.click2, N.click3].forEach((name, i) => { const age = n - f(name) + E.jab; if (age >= 0 && !E.paleGlass) fx.clickLight(out, { id: i + 1, at: under, age }) })

  standInsAt(n).forEach((s, i) => fxShapes(out, s, i))
  if (E.paleGlass && !E.kitPale) for (let i = out.length - 1; i >= 0; i--) if (IN_GLASS.includes(out[i]!.id)) out.splice(i, 1)
}
