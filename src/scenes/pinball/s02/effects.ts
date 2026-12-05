// PINBALL SCENE, THE GRIND (sequence 2, pin_s02): the effects layer. Which effect on which frame; the effects themselves are the kit's (kit/fx.ts, the
// effects helper's). Every frame is a name of the take, or a name and a named number of my own. Each call below is off alone by leaving it out.
import { BALL, MID, TIER_Y, floorZ } from '../../../table/layout'
import { at, has } from '../clock'
import type { Cell, Draw } from '../contract'
import * as fx from '../kit/fx'
import * as switches from '../switches'
import * as lensCell from './lens'
import { NAMES, RING, ballAt, cupBlows, cups, flipperDeg, flipperOf, frame, listOf, ringFrom, ringGone, ringLit } from './table'

const OFFICE = 1, STREET = 2
// WHERE HE TOUCHES A THING (rulings 4, L; T48, points 1, 4 and 6): the kit's flash of a blow (fx.blow: full on the blow's own frame and in the
// picture on the next) and, on a slingshot's kick, the kit's quick burst of sparks after it. For each: its number on the list, the flash's size
// (a share, 1 about a ball and a half across) and how many frames the flash and the burst are drawn; no speck drifts on after. The Street
// slingshot's is the crack's cause seen; the Office slingshots throw a smaller one on each kick on the way round the cups; the dead flipper's
// knock, the triple's kick and the wire's foot get the small flash alone. EVERY flash holds on the blow's own frame and the three after, dying
// (ruling T48 point 6 made exact: the film shows the scene's even frames, so a flash of two frames can be one picture of the film).
const HIT = {
  quick: 3,
  // How far from his middle the flash lies, toward the thing that struck him (past his own half width: on its own frame the flash is beside him
  // on the thing, its heart clear of his glass: no burst is brighter than he, ruling T51).
  off: 0.8,
  // How high over the floor he rolls on the flash stands (his own middle; the kit's flare takes its height from this).
  high: 0.5,
  // The wire's spark: how high over the floor he rolls on it stands (at his foot, on the wire).
  foot: 0.05,
  // `spark`: the burst's size (a share; 1 is the burst as it was); `clear`: no spark is born nearer his middle than so many balls (none over him).
  crack: { id: 901, size: 1, flash: 6, burst: 12, spark: 1, clear: 0 }, // spark 1 and clear 0: the burst as it was, SEEN good from the frame after the crack
  office: { id: 910, size: 0.6, flash: 4, burst: 8, spark: 0.6, clear: 0.55 },
  knock: { id: 902, size: 0.8, flash: 4, burst: 4, spark: 0.3, clear: 0 },
  kick: { id: 904, size: 0.6, flash: 4 },
  wire: { id: 900, size: 0.7, flash: 4, level: 1.4, burst: 4, spark: 0.3, clear: 0.55 }, // `level`: how bright the flare itself is (the kit's 1 to 2)
  // His landing on the Street: the kit's puff of dust on the floor under him, spreading low: how strong (the kit's 1 was SEEN whiter than he),
  // and gone in so many frames (the blow's own frame and the three after). `on`: back ON by ruling T113 p: the kit's puff was cut square by
  // the floor it stood on (SEEN as a pale block with straight edges behind his glass on streetLand's frame; off by T113 g); the kit now fades
  // it out over the floor, and the critic has read it round. Off, the landing keeps its cause seen without it.
  dust: { id: 903, level: 0.6, frames: 4, on: true as boolean },
  // A CUP'S BLOW (T127 bc, T128 l): the flash at the place of contact, on the cup's rim where he struck it: its size, how bright the flare is, and
  // the share of its light on what stands by (low: a thing at his rim, no lift of the whole picture). From the storm's first blow the cups strike
  // every other frame, so the flash jumps from his one side to his other; there it GROWS from the storm's first blow to its last (T127 bi 1):
  // `storm` gives its size and its brightness on the first and on the last, so that the storm is seen rising at him; none outshines him.
  // The cup blow on the triple kick keeps the kick's own flash. `on`: off, a cup's blow shows the coffee and the bolts alone, as before.
  // `high`: how high over his floor the flash stands; `out`: how far outside the cup's own rim, toward him, in balls. The cup's lid is wider than
  // the cup, and the Office's lens looks up the table from above: where he lies beside or beyond the cup the lid lies over the place they touch,
  // so the flash stands at the lid's rim on his side (the second height); where he lies on the cup's near side it stands at his own middle (the
  // first), on the place itself. Between the two it goes evenly, by how far down the table from the cup's middle he lies (`near`, a share).
  cup: { id: 930, size: 0.5, flash: 4, level: 1, light: 0.3, high: [0.5, 1.4] as const, near: 0.5, out: 0.2, storm: { size: [0.55, 0.9] as const, level: [0.85, 1] as const }, on: true as boolean },
  // HIS KNOCKS ON THE TOP WALL AND THE TARGET (the take's ricochets): the same small flash on the thing, beside him. `on`: off, nothing is drawn.
  wall: { id: 970, size: 0.5, flash: 4, level: 1, light: 0.3, on: true as boolean },
  // A touch falls inside the frame before the one that carries its name: his place at the touch is sought on so many steps of that frame.
  steps: 8
}
// THE STORM RISES IN A STEP (T130 y; the sheet critic's read of the short rattle: the flashes were one size until its last blows, and the first stood a
// gap away from his glass). In the storm the flash sits `out` balls outside the cup's rim, on his glass; the last flash is `last` in size; and
// from the blow `from` of the way through the storm on, the growth jumps at once by the share `up` of the whole. `on`: off, as before.
const RISE = { on: true as boolean, out: 0.3, last: 1.05, from: 0.45, up: 0.35 }
// THE LONE CUP BLOWS BEFORE THE STORM ARE SEEN (T128 l): each is a kick of its own, and its flash was small and stood off his glass under the
// lid. The flash is `size` and sits `out` balls outside the cup's rim, on his glass. `on`: off, as before.
const LONE = { on: true as boolean, size: 0.8, out: 0.3 }
// LESSER LIGHT BESIDE HIM WHERE IT DIMMED HIM (T130 bi, T131 m). `knock`: the sparks of an Office slingshot's blow are smaller and die sooner.
// `crack`: the Street slingshot's flash is smaller and so are its sparks, born where they were. Each `on`: off, as before.
const LESS = { knock: { on: true as boolean, spark: 0.4, burst: 6 }, crack: { on: true as boolean, size: 0.8, spark: 0.6 } }
// The coins a cup pays on a blow: how many, and their size against the table's coin.
const COIN = { count: 4, size: 0.7 }
// A COIN FLIES ONLY FROM A BLOW THAT IS SEEN (T131 ah, T131 as): a cup's coins are seen `life` frames after they have left it (the kit lets them
// out over `burst` frames), and those of the last blows before the storm less, so that none is left when the storm starts. `on`: off, the kit's
// own long life, as before.
const PAID = { on: true as boolean, life: 24, burst: 3 }
// THE COINS ARE THROWN BY THE BLOW (the sheet critic on PAID: the few coins sat over the lid as if lying on it): they leave the lid's rim on the
// side he struck, `high` over the floor, thrown outward at `way` balls a frame, and are `lead` frames out on the blow's own frame.
// `others`: false, only the blow he lands on throws coins and the other lone blows throw none (T131 hd: on those the coins were one or two and
// passed as marks); true, every lone blow throws them. `on`: off, from the cup's middle on the floor, as before.
const THROWN = { on: true as boolean, high: 1, way: 0.1, lead: 2, others: false as boolean }
// A SMALL HARD FLASH WITH SPARKS (the sheet critic on SEEN and EDGE: a soft bloom as wide as he is lit the floor and the cup more than him):
// on the lone cup blows and on the last cup blow before the triple kick the flash is `size` (under half his width), at `level`, its light on
// what stands by lowered to `light`, and a small burst of sparks (`spark`, `burst` frames) is born at its place. On a lone blow it is lifted as
// far as `high`, the lid's rim, where the lens sees it when he strikes the cup's far side (lower, the lid hid it). On the last cup blow before the kick it is
// drawn in to `rim` balls from his middle (at SEEN.rim it stood a little clear of his glass as it is drawn). `on`: off, as before.
const HARD = { on: true as boolean, size: 0.3, level: 1.6, light: 0.15, spark: 0.3, burst: 6, high: 1.15, rim: 0.43 }
// THE FLASH ON THE PICTURE THAT SHOWS THE TOUCH (T131 aa), for the storm's blows: he touches a cup between two frames, and on the blow's own frame he may be most of
// his width past the place. Where the flash would lie farther than `rim` from his middle across the table on the blow's own frame (his own
// radius in the table's measure; his middle rides that high over his floor), it is drawn along the line to his middle until it is on his rim,
// on the cup's side, and not clear of him. A flash that is only lifted over him is left where it is. `on`: off, at the
// place of the touch alone, as before.
const SEEN = { on: true as boolean, rim: 0.5 }
// THE SLINGSHOT'S FLASH IS SEEN ON ITS OWN FRAME (T131 as): from the street's view the slingshot's standing sign lies between the lens and the
// place of the crack, and hides a flash that lies there. With this the flash sits on his rim on the slingshot's side (`off` from his middle)
// and at his crown's height (`high` over his floor), where the sign does not cover it, at `level` (the critic: about twice as bright). `on`: off, at HIT.off and HIT.high, as before.
// A LONE CUP BLOW'S FLASH OFF HIS GLASS (the sheet critic on the lone blows: he stood pale grey under the flash where the cup lies nearer the
// lens than he): the more a flash is lifted over the cup's lid, the less it stands off the cup's rim toward him (down to `out` at the full
// lift), so that it lies on the lid's edge between them and not over his glass; and it is lifted no higher than `high`. `on`: off, off the rim by LONE.out or HIT.cup.out, as before.
const EDGE = { on: true as boolean, out: 0, high: 0.9 }
const OVER = { on: true as boolean, off: 0.5, high: 1.2, level: 2 }
// THE SLINGSHOT'S FLASH IN THE NEAR RIDE (T131 ji): on the Street as laid anew the lens rides near and low with him down to the crack, and
// nothing stands between it and the place; lifted to his crown (OVER) the flash stood half his width over his rim there. With this the
// crack's flash stands `off` from his middle toward the plate and `high` over his floor, at `level`, and its light on what stands by is
// lowered to `light` and it is no larger than `size`, so that it lies on the plate at his rim and he stays pale. `on`: off, OVER's place,
// level and size, as before.
const NEAR = { on: false as boolean, off: 0.8, high: 0.8, level: 1.4, light: 0.15, size: 0.5 }
// THE KNOCK ON THE LANDING'S POST: on a lay that names it, his blow on the landing's post inside my span gets the flash a wall's knock already
// has (HIT.wall), at the thing that turned him. Each name is asked of the take first and counts only before my border out, so a lay without it
// draws nothing. `on`: the scene's word rimLights (below); without it that blow rides bare. His blows on the Street's top wall are RIMS's.
// The scene's word for the lights at a blow, read softly from the scene's switches: absent, false, or a stand-in for the switch file that does
// not carry it, all count as off, and then nothing of WALLS or RIMS is drawn.
const lit = ((): boolean => { try { return (switches as Record<string, unknown>).rimLights === true } catch { return false } })()
const WALLS = { on: lit, id: 980, names: ['landPost'] }
// The smoulder: from the blow he first smokes at, a thread of smoke over him; he carries it into the firehouse. HIS BALL STAYS PALE (T131 ee 2):
// both numbers are the least that keep the thread, so that no orange stands inside his rim (they were 0.25 and 0.8, an orange-red patch under
// his arrow on every close picture of the storm; at 0.02 a dark red stain still lay under his arrow where the floor is dark, on gapBatted's throw).
const COAL = { wisp: 0.002, glow: 0.002 }
// A SMALL HARD LIGHT ON HIS RIM AS THE LENS SEES IT. A light laid at the place of contact is hidden where he lies between the lens and the
// thing that struck him, and is left behind where he has gone on by the next picture. With this the light is laid on the rim of his glass as
// the lens of the frame sees it, on the side of the thing that struck him (straight over his crown where that thing lies dead behind him or
// dead before him: its way nearer than `flat` to the line of sight), `out` balls from his middle, and it goes with him on the frames after
// the blow. It has HARD's look, and HARD's sparks where the blow has none of its own. Three uses, all on the scene's word rimLights:
// `walls`: his blows on the Street's top wall (`names`; WALLS then leaves them out): the light and its sparks through his stand at the wall
// and no longer; `cups`: the lone cup blows before the storm, in place of the flash on the lid's
// rim; `crack`: the slingshot's crack, in place of OVER's flash and of NEAR's (the crack's own sparks stay). `near`: the light is brought so
// many balls toward the lens along its own line of sight: the same place in the picture, in front of a cup that stands nearer than he does.
// How large the light shows beside him, in numbers: `spark`: the size of HARD's sparks at a cup and at a wall, as a share (1: as HARD has
// them; 0: the light rides without sparks; the kit keeps a smallest burst of its own); `light`: the share of HARD's light on what stands by
// that the flash keeps (0: from its place in front of him it lights neither his arrow nor a cup's lid); `size`: the flash's size as a share
// of HARD's. At 1 everywhere the light is as it was.
// THE SMALLER LIGHTS: a second word of the scene, rimLightsSmall, read softly as rimLights is. With it the three numbers are those of `small`:
// a cup's light keeps the kit's smallest burst of sparks, a wall's light rides without sparks, and the flash lights nothing that stands by,
// so that the light at his rim shows about a third of his width and none of it lies on his arrow. Absent or false, or a stand-in for the
// switch file that does not carry it: the numbers of `full`, the light as it was. It does nothing where rimLights is off.
const small = ((): boolean => { try { return (switches as Record<string, unknown>).rimLightsSmall === true } catch { return false } })()
const SIZES = { full: { spark: { cups: 1, walls: 1 }, light: 1, size: 1 }, small: { spark: { cups: 0.3, walls: 0 }, light: 0, size: 1 } }
const RIMS = { walls: lit, cups: lit, crack: lit, names: ['wallTop.1', 'wallTop'], id: 985, out: 0.6, flat: 0.2, near: 2, ...(small ? SIZES.small : SIZES.full) }
// THE POST'S LIGHT: a third word of the scene, rimLightsPost, read softly as the two above are. With it his blow on the landing's post
// (`name`, asked of the take first, and only before my border out) gets the hard light on his rim on the post's side, on the blow's own
// frame and `frames` in all (two pictures of the film), going with him and dying; `size`: its size as a share of HARD's (at 2 it shows
// about six tenths of his width on the blow's picture and none of it lies on his inner half; at 3 it does); it has no sparks and lights
// nothing that stands by (`light`: the share of HARD's light it keeps), so his glass and his arrow stay as they were. The wall's flash at the post (WALLS) is then left out. Absent or false, or a
// stand-in for the switch file that does not carry it: nothing of this is drawn and the post's blow rides as before. It needs no other word.
const post = ((): boolean => { try { return (switches as Record<string, unknown>).rimLightsPost === true } catch { return false } })()
const POST = { on: post, name: 'landPost', id: 988, frames: 4, light: 0, size: 2 }
// OUT MEANS OUT (T131 ix): the take's fire track says he is out from his landing on the Street. With this the thread of smoke thins from
// streetLand and is gone `frames` after it, the last wisp of a ball just put out; nothing of it reaches my border. `thread`: the kit's name for
// the thread in the draw list. `on`: off, the thread rides to my border, as before.
const OUT = { on: false as boolean, frames: 12, thread: 'pinball-fx.thread' }
// Where the paper blows: the middle of the Office board, down its tier; the share of its sheets that are drawn at all; and how the sheets nearer
// the lens than he is thin away (gone at this share of his distance from the lens, whole at that), so that no sheet lies over him (T28);
// and over how many frames from the triple kick the hung paper goes see-through (seen from the fall's view it reads as a cloud of blocks).
const PAPER = { down: 5, share: 0.5, gone: 0.6, whole: 0.95, hangs: 6 }
// THE KICK'S TAIL OFF HIM: a word of the scene, kickTailOffHim, read softly from the scene's switches. With it the paper and the one bolt
// that joins the three cups on the triple kick are drawn through `frames` frames from the kick (its own frame and the one after: one picture
// of the film) and no longer, so that the pictures after the kick's carry neither of them over him. The kick's own picture is untouched.
// Absent or false, or a stand-in for the switch file that does not carry it: the paper hangs out and the bolt lives its life, as before.
const tail = ((): boolean => { try { return (switches as Record<string, unknown>).kickTailOffHim === true } catch { return false } })()
const TAIL = { on: tail, frames: 2 }
// THE KICK'S FLASH OFF HIM: a word of its own, kickFlashOffHim, read softly as the one above is and needing no other word. With it the flash
// of the triple kick is drawn through `frames` frames from the kick (its own frame and the one after: one picture of the film) and no longer;
// what is drawn of it is drawn as before, so the kick's own picture is untouched. Absent or false, or a stand-in for the switch file that
// does not carry it: the flash lives its life, as before.
const quiet = ((): boolean => { try { return (switches as Record<string, unknown>).kickFlashOffHim === true } catch { return false } })()
const QUIET = { on: quiet, frames: 2 }
// In the rattle the cups strike every other frame: a bolt is thrown only on a blow this many frames or more after the last bolt, so that the storm
// is flashes with dark between and not one glare brighter than he is (the sheet critic on pass 2; the thunder's own rule in cues.ts).
const BOLT = { least: 10 }
// The cup a bolt jumps to from the cup that struck: the next of the three.
const nextCup = (id: string): string => cups[(cups.findIndex((c) => c.id === id) + 1) % cups.length]!.id
// THE STORM'S BOLT GOES BY HIM (T127 bi 2): from the cup that struck it jumps to the OTHER cup of the two he is thrown between (the cup of the
// blow next to this one in the list), so the bolt crosses the gap he lies in and not the lids away from him. `on`: off, to the next of the three.
const PAIR = { on: true as boolean }
// THE BOLT MEETS HIM (T127 bi 2): the bolt runs from the one cup to his middle on the frame drawn and from him to the other, by the effects
// kit's own field `via`; a kit that has no such field draws the bolt as before, from cup to cup. `on`: off, no place is handed over.
const VIA = { on: true as boolean }
const pairCup = (hits: { id: string }[], i: number): string => {
  const other = [hits[i + 1], hits[i - 1]].find((h) => h && h.id && h.id !== hits[i]!.id)
  return PAIR.on && other ? other.id : nextCup(hits[i]!.id)
}
// The LEFT dead Office flipper, the one he knocks (T33, point 5): the pointer's ring is the effects kit's ring on a flipper (ruling T39), one closed
// line round the flipper's top along its own outline, at the angle the parts kit hangs it at.
const flipper = flipperOf('left')

export const draw: Draw = (c, out) => {
  const { n } = c
  const ball = ballAt(n)
  const was = (back: number): fx.Place => ballAt(n - back)
  const storm = frame('stormStart'), kick = frame('tripleKick')

  // 1. COFFEE jumps from a cup on each of its blows, away from him. COINS pop from the cup while the job pays: on the blows before the storm
  //    only, a few and small, none drawn over him, and none after the triple kick (the pay-out kit's coins lie 84 frames; in the storm the picture
  //    is the lightning's and the paper's, and in the fall the ringed flipper is the one orange thing).
  cupBlows().forEach((b, i) => {
    for (const cup of b.all ? cups : cups.filter((c) => c.id === b.id)) {
      const id = i * cups.length + cups.indexOf(cup)
      fx.coffee(out, { id, cup: cup.id, ball: ballAt(b.n), age: n - b.n })
      if (!(b.n < storm && n < kick)) continue
      const short = PAID.on ? { life: Math.max(2, Math.min(PAID.life, storm - b.n - PAID.burst)) } : {}
      // Thrown: from the lid's rim on the side he struck, outward.
      const he = ballAt(b.n), ux = he.x - cup.c[0], uy = he.y - cup.c[1], u = Math.hypot(ux, uy)
      if (THROWN.on && !THROWN.others && b.n > frame('land')) continue
      if (THROWN.on && !b.all && u > 1e-6) fx.coins(out, { id, at: { x: cup.c[0] + (ux / u) * cup.r, y: cup.c[1] + (uy / u) * cup.r, z: floorZ(OFFICE) + THROWN.high }, age: n - b.n + THROWN.lead, count: COIN.count, size: COIN.size, ball, way: { x: (ux / u) * THROWN.way, y: (uy / u) * THROWN.way, z: 0 }, ...short })
      else fx.coins(out, { id, at: { x: cup.c[0], y: cup.c[1], z: floorZ(OFFICE) }, age: n - b.n, count: COIN.count, size: COIN.size, ball, ...short })
    }
  })

  // 1b. The Office's lamps flashing on every blow of a cup are the table lights' (kit/table-lights.ts, called by the table cell): no lamp is called here.

  // 2. THE SMOULDER: nothing before the blow he first smokes at; a wisp to the storm; then it rises to the glow he keeps to the slam.
  const smoke = frame('firstSmoke')
  // With OUT: whole until he lands on the Street, then less by the frame, and nothing from `frames` after the landing on.
  const left = OUT.on ? Math.max(0, Math.min(1, 1 - (n - frame('streetLand')) / OUT.frames)) : 1
  if (n >= smoke && left > 0) {
    fx.coal(out, { n, ball, was, glow: (n < storm ? COAL.wisp : COAL.wisp + (COAL.glow - COAL.wisp) * Math.min(1, (n - storm) / (kick - storm))) * left })
    // The kit keeps its thread of smoke at over half strength down to the least glow: the thread's own strength is lowered here, on the thing
    // the kit has laid in the list (its first number); a kit that names the thread otherwise leaves it whole until it is gone.
    const thread = left < 1 ? out.find((s) => s.id === OUT.thread) : undefined
    if (thread && thread.v) thread.v = [(thread.v[0] ?? 0) * left, ...thread.v.slice(1)]
  }

  // 3. THE STORM: a bolt from the cup that strikes to the next, on the storm's blows that lie BOLT.least frames apart or more; the paper blizzard over
  //    the Office. From the triple kick the lightning has stopped; the paper hangs and goes see-through over PAPER.hangs frames.
  let lastBolt = -Infinity
  listOf('cupHit').forEach((h, i, all) => {
    if (h.n < storm || h.n >= kick || h.n - lastBolt < BOLT.least) return
    lastBolt = h.n
    const call = { n, id: i, from: h.id, to: pairCup(all, i), age: n - h.n, ...(VIA.on ? { via: { x: ball.x, y: ball.y, z: ball.z } } : {}) }
    fx.bolt(out, call)
  })
  if (n >= storm) {
    if (!(TAIL.on && n >= kick + TAIL.frames)) fx.paper(out, { at: { x: MID, y: TIER_Y[OFFICE]! + PAPER.down }, age: n - storm, storm: kick - storm, share: PAPER.share, left: Math.min(1, 1 - (n - kick) / PAPER.hangs) })
    fx.near(out, { gone: PAPER.gone, whole: PAPER.whole })
  }

  // 4. THE TRIPLE KICK: one bolt joining the three cups, a call for each pair.
  if (!(TAIL.on && n >= kick + TAIL.frames)) cups.forEach((c, i) => fx.bolt(out, { n, id: 1000 + i, from: c.id, to: nextCup(c.id), age: n - kick }))

  // 5. THE POINTER'S RING on the LEFT dead Office flipper (T32, point 3; T32 b; T33, point 5; rulings 4, L): it flickers on while he tries the gap,
  //    is LIT from the storm's end, through the knock and above him as he falls; it DIES, flickering out, as the lens swings with him at the
  //    slingshot's crack: he did not get hold of it. It lifts nothing. Behind the switch ringBefore, which the kit keeps (of: 'before'): off, the
  //    ring alone is not drawn.
  const crack = frame('crack')
  const ring = { flipper: flipper.index, deg: flipperDeg('left', n), n, of: 'before' as const }
  if (n >= ringFrom() && n < ringLit()) fx.flipperRing(out, { ...ring, state: 'flicker', k: (n - ringFrom() + 1) / (ringLit() - ringFrom() + 1) })
  if (n >= ringLit() && n < crack) fx.flipperRing(out, { ...ring, state: 'lit', k: 1 })
  if (n >= crack && n < ringGone()) fx.flipperRing(out, { ...ring, state: 'out', k: (n - crack) / RING.die })

  // 6. WHERE HE TOUCHES A THING (he touches no rail in this fall): a flash at his place on the blow's own frame, and from a slingshot a burst of
  //    sparks: the Office's slingshots on the way round the cups (slingOffice.N), the dead flipper's tip (try2Pass), the right Street slingshot
  //    (slingCrack; T35, point 1: the quarter turn has its cause seen), the wire's foot (wireHop). The slingshot's lamp left lit behind him and the
  //    firehouse's red are the table lights'; nothing here lights them. On streetLand the kit's puff of dust on the floor under him, while HIT.dust.on.
  // RIMS: where on his rim, as the lens of this frame sees him, a thing lying along `way` from him (across and down the table) shows. The
  // lens's eye is the stage's world; here it is made balls of the table. Without a lens the rim is the one on the thing's side, level.
  const onRim = (way: { x: number; y: number }): { x: number; y: number; z: number; k: number } => {
    const b = ballAt(n), mid = [b.x, b.y, b.z + SEEN.rim], e = (lensCell as Cell).lens?.(c)?.eye
    let d = [way.x, way.y, 0]
    if (e) {
      const s = [(e[0] + 960) / BALL - mid[0]!, (540 - e[1]) / BALL - mid[1]!, e[2] / BALL - mid[2]!], l = Math.hypot(s[0]!, s[1]!, s[2]!) || 1
      const u = [s[0]! / l, s[1]! / l, s[2]! / l], off = (v: number[]): number[] => { const k = v[0]! * u[0]! + v[1]! * u[1]! + v[2]! * u[2]!; return [v[0]! - k * u[0]!, v[1]! - k * u[1]!, v[2]! - k * u[2]!] }
      const side = off(d)
      d = Math.hypot(side[0]!, side[1]!, side[2]!) < RIMS.flat ? off([0, 0, 1]) : side
    }
    const q = Math.hypot(d[0]!, d[1]!, d[2]!) || 1, p = [mid[0]! + (d[0]! / q) * RIMS.out, mid[1]! + (d[1]! / q) * RIMS.out, mid[2]! + (d[2]! / q) * RIMS.out]
    if (!e) return { x: p[0]!, y: p[1]!, z: p[2]!, k: 1 }
    // Toward the lens along the light's own line of sight, never more than half the way to it. `k`: what is left of the way to the lens, so
    // that a light drawn so much smaller is as large in the picture as it was on his rim.
    const r = [(e[0] + 960) / BALL - p[0]!, (540 - e[1]) / BALL - p[1]!, e[2] / BALL - p[2]!], far = Math.hypot(r[0]!, r[1]!, r[2]!) || 1, k = Math.min(RIMS.near, far / 2) / far
    return { x: p[0]! + r[0]! * k, y: p[1]! + r[1]! * k, z: p[2]! + r[2]! * k, k: 1 - k }
  }
  const rimLight = (id: number, m: number, way: { x: number; y: number }, frames: number, sparks: number, burst = HARD.burst, light = RIMS.light, size = RIMS.size): void => {
    if (n < m || n >= m + Math.max(frames, sparks > 0 ? burst : 0)) return
    const { k, ...place } = onRim(way)
    if (n < m + frames) fx.blow(out, { id, at: place, age: n - m, size: HARD.size * k * size, frames, level: HARD.level, light: HARD.light * light })
    if (sparks > 0) fx.sparks(out, { id, at: place, age: n - m, quick: HIT.quick, size: HARD.spark * k * sparks, frames: burst })
  }
  const flash = (id: number, m: number, size: number, frames: number, foot = false, over = false): void => {
    if (n < m || n >= m + frames) return
    // The wire lies UNDER him and turns him up, not aside: its spark is on the floor at his foot, where the wire is.
    if (foot) { const w = ballAt(m); fx.blow(out, { id, at: { x: w.x, y: w.y, z: w.z + HIT.foot }, age: n - m, size, frames, level: HIT.wire.level }); return }
    // The thing lies against the turn it gave him: the turn is his heading after the blow less his heading before it.
    const b = ballAt(m), v0 = ballAt(m - 1), v1 = ballAt(m + 1)
    const tx = v1.vx - v0.vx, ty = v1.vy - v0.vy, t = Math.hypot(tx, ty)
    if (over && RIMS.crack && t > 1e-6) { rimLight(id, m, { x: -tx / t, y: -ty / t }, frames, 0); return }
    const near = over && NEAR.on, spot = near ? NEAR : over ? OVER : undefined
    const k = t > 1e-6 ? (spot ? spot.off : HIT.off) / t : 0
    fx.blow(out, { id, at: { x: b.x - tx * k, y: b.y - ty * k, z: b.z + (spot ? spot.high : HIT.high) }, age: n - m, size: near ? Math.min(size, NEAR.size) : size, frames, ...(spot ? { level: spot.level } : {}), ...(near ? { light: NEAR.light } : {}) })
  }
  const burst = (id: number, m: number, h: { burst: number; spark: number; clear: number }, tip = false): void => {
    if (n < m || n >= m + h.burst) return
    // At his place, born round his rim; the dead flipper's small one at the flipper's tip, where the flash lies.
    const b = ballAt(m), v0 = ballAt(m - 1), v1 = ballAt(m + 1)
    const tx = v1.vx - v0.vx, ty = v1.vy - v0.vy, t = Math.hypot(tx, ty), k = tip && t > 1e-6 ? HIT.off / t : 0
    const own = h.spark < 1 || h.clear > 0 ? { size: h.spark, frames: h.burst, clear: h.clear } : {}
    fx.sparks(out, { id, at: { x: b.x - tx * k, y: b.y - ty * k }, age: n - m, quick: HIT.quick, ...own })
  }
  listOf('slingOffice').forEach((e, i) => {
    flash(HIT.office.id + i, e.n, HIT.office.size, HIT.office.flash)
    burst(HIT.office.id + i, e.n, LESS.knock.on ? { ...HIT.office, spark: LESS.knock.spark, burst: LESS.knock.burst } : HIT.office)
  })
  // 6b. A CUP'S BLOW AND A KNOCK ON THE WALL OR THE TARGET: the flash on the thing where he touched it. His place at the touch is the one nearest
  //     the cup (for a knock: the one farthest against the turn it gave him) among the steps of the frame before the name's frame.
  const touch = (m: number, far: (b: { x: number; y: number }) => number): ReturnType<typeof ballAt> => {
    let best = ballAt(m), least = far(best)
    for (let k = 0; k < HIT.steps; k++) { const b = ballAt(m - 1 + k / HIT.steps), d = far(b); if (d < least) { best = b; least = d } }
    return best
  }
  const last = Math.max(storm, ...listOf('cupHit').filter((h) => h.n < kick).map((h) => h.n))
  if (HIT.cup.on) listOf('cupHit').forEach((h, i) => {
    const cup = cups.find((c) => c.id === h.id)
    const hard = HARD.on && (h.n < storm || h.n >= last)
    if (!cup || h.n >= kick || n < h.n || n >= h.n + (hard ? Math.max(HIT.cup.flash, HARD.burst) : HIT.cup.flash)) return
    if (RIMS.cups && hard && h.n < storm) {
      const o = ballAt(h.n), q = Math.hypot(cup.c[0] - o.x, cup.c[1] - o.y) || 1
      rimLight(HIT.cup.id + i, h.n, { x: (cup.c[0] - o.x) / q, y: (cup.c[1] - o.y) / q }, HIT.cup.flash, RIMS.spark.cups)
      return
    }
    const b = touch(h.n, (q) => Math.hypot(q.x - cup.c[0], q.y - cup.c[1]))
    const dx = b.x - cup.c[0], dy = b.y - cup.c[1], d = Math.hypot(dx, dy) || 1
    // How far through the storm this blow lies: 0 on its first, 1 on the last cup blow before the triple kick.
    const k = last > storm ? Math.max(0, Math.min(1, (h.n - storm) / (last - storm))) : 0
    const rise = RISE.on && h.n >= storm, g = rise ? k * (1 - RISE.up) + (k >= RISE.from ? RISE.up : 0) : k
    const lone = LONE.on && h.n < storm
    const lift = Math.max(0, Math.min(1, HIT.cup.near - dy / d)), off = rise ? RISE.out : lone ? LONE.out : HIT.cup.out
    const top = rise ? RISE.last : HIT.cup.storm.size[1], reach = cup.r + (EDGE.on && h.n < storm ? off + (EDGE.out - off) * lift : off)
    const look = h.n >= storm ? { size: HIT.cup.storm.size[0] + (top - HIT.cup.storm.size[0]) * g, level: HIT.cup.storm.level[0] + (HIT.cup.storm.level[1] - HIT.cup.storm.level[0]) * g } : lone ? { size: LONE.size, level: HIT.cup.level } : HIT.cup
    // Where the flash lies: off the cup's rim toward the touch; with SEEN, drawn along the line to his middle on the blow's own frame until it is on his rim.
    const own = ballAt(h.n), mid = { x: own.x, y: own.y, z: own.z + SEEN.rim }
    const p = { x: cup.c[0] + (dx / d) * reach, y: cup.c[1] + (dy / d) * reach, z: b.z + HIT.cup.high[0] + ((hard && h.n < storm ? HARD.high : EDGE.on && h.n < storm ? Math.min(EDGE.high, HIT.cup.high[1]) : HIT.cup.high[1]) - HIT.cup.high[0]) * lift }
    const gap = Math.hypot(mid.x - p.x, mid.y - p.y, mid.z - p.z), pull = SEEN.on && h.n >= storm && Math.hypot(mid.x - p.x, mid.y - p.y) > SEEN.rim ? 1 - (hard ? HARD.rim : SEEN.rim) / gap : 0
    const place = { x: p.x + (mid.x - p.x) * pull, y: p.y + (mid.y - p.y) * pull, z: p.z + (mid.z - p.z) * pull }
    if (n < h.n + HIT.cup.flash) fx.blow(out, { id: HIT.cup.id + i, at: place, age: n - h.n, size: hard ? HARD.size : look.size, frames: HIT.cup.flash, level: hard ? HARD.level : look.level, light: hard ? HARD.light : HIT.cup.light })
    if (hard && n < h.n + HARD.burst) fx.sparks(out, { id: HIT.cup.id + i, at: place, age: n - h.n, quick: HIT.quick, size: HARD.spark, frames: HARD.burst })
  })
  // A knock's flash: on the thing that turned him, found from the turn it gave him between the frame before and the frame after.
  const knocked = (id: number, m: number): void => {
    if (n < m || n >= m + HIT.wall.flash) return
    const v0 = ballAt(m - 1), v1 = ballAt(m + 1)
    const tx = v1.vx - v0.vx, ty = v1.vy - v0.vy, t = Math.hypot(tx, ty)
    if (t < 1e-6) return
    const b = touch(m, (q) => (q.x * tx + q.y * ty) / t)
    fx.blow(out, { id, at: { x: b.x - (tx / t) * HIT.off, y: b.y - (ty / t) * HIT.off, z: b.z + HIT.high }, age: n - m, size: HIT.wall.size, frames: HIT.wall.flash, level: HIT.wall.level, light: HIT.wall.light })
  }
  if (HIT.wall.on) listOf('ricochet').forEach((e, i) => knocked(HIT.wall.id + i, e.n))
  if (WALLS.on) WALLS.names.forEach((name, i) => { if (has(name) && at(name) < frame('slam') && !(RIMS.walls && RIMS.names.includes(name)) && !(POST.on && name === POST.name)) knocked(WALLS.id + i, at(name)) })
  if (RIMS.walls) RIMS.names.forEach((name, i) => {
    if (!has(name) || at(name) >= frame('slam')) return
    // The wall lies against the turn it gave him.
    const m = at(name), v0 = ballAt(m - 1), v1 = ballAt(m + 1), tx = v1.vx - v0.vx, ty = v1.vy - v0.vy, t = Math.hypot(tx, ty)
    // His stand at the wall: the frames from the blow's own on which he has not yet left its place. The light and its sparks are lit on
    // those alone (two at the least, a wall's flash at the most), so nothing of them is left when he goes.
    const o = ballAt(m)
    let stand = 0
    while (stand < HIT.wall.flash) { const q = ballAt(m + stand + 1); if (Math.hypot(q.x - o.x, q.y - o.y, q.z - o.z) > 1e-3) break; stand++ }
    const lit = Math.max(2, stand)
    if (t > 1e-6) rimLight(RIMS.id + i, m, { x: -tx / t, y: -ty / t }, lit, RIMS.spark.walls, lit)
  })
  if (POST.on && has(POST.name) && at(POST.name) < frame('slam')) {
    // The post lies against the turn it gave him.
    const m = at(POST.name), v0 = ballAt(m - 1), v1 = ballAt(m + 1), tx = v1.vx - v0.vx, ty = v1.vy - v0.vy, t = Math.hypot(tx, ty)
    if (t > 1e-6) rimLight(POST.id, m, { x: -tx / t, y: -ty / t }, POST.frames, 0, 0, POST.light, POST.size)
  }
  flash(HIT.knock.id, frame('knock'), HIT.knock.size, HIT.knock.flash)
  burst(HIT.knock.id, frame('knock'), HIT.knock, true)
  if (!(QUIET.on && n >= frame('tripleKick') + QUIET.frames)) flash(HIT.kick.id, frame('tripleKick'), HIT.kick.size, HIT.kick.flash)
  flash(HIT.crack.id, crack, LESS.crack.on ? LESS.crack.size : HIT.crack.size, HIT.crack.flash, false, OVER.on)
  burst(HIT.crack.id, crack, LESS.crack.on ? { ...HIT.crack, spark: LESS.crack.spark } : HIT.crack)
  const land = frame('streetLand'), ground = ballAt(land)
  if (HIT.dust.on) fx.dust(out, { id: HIT.dust.id, from: { x0: ground.x, x1: ground.x, y: ground.y, z: floorZ(STREET) }, age: n - land, puff: true, level: HIT.dust.level, frames: HIT.dust.frames })
  if (has(NAMES.wireHop)) flash(HIT.wire.id, at(NAMES.wireHop), HIT.wire.size, HIT.wire.flash, true)
  if (has(NAMES.wireHop)) burst(HIT.wire.id, at(NAMES.wireHop), HIT.wire)
}
