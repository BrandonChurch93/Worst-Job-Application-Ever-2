// THE EFFECTS KIT of the pinball scene (the effects helper's file). Every effect is a plain function of what the caller gives it: the scene's frame n,
// the ball's place on that frame, and the frame of an event of the take. Nothing here keeps a thing from one frame to the next and nothing here holds a
// frame: the caller asks the take by name (clock.ts: at, since, ramp) and hands over frames counted from an event.
//
// HOW A CELL CALLS IT (s0N/effects.ts; the effects layer is drawn last, so the table's lamps are on the list when `lamps` and `dark` look for them):
//   import * as fx from '../kit/fx'
//   export const draw: Draw = (a, out) => {
//     const ball = ballAt(a.n)                                   // the path's, in balls: x, y of its middle, z the height it rests at
//     const was = (back: number) => ballAt(a.n - back)           // where he was so many frames before
//     fx.burn(out, { n: a.n, ball, was, lit: since(a.n, 'houseKick') })
//   }
// Frames are scene frames (60 a second) and may lie between two frames. Places are in balls, as the layout and the path count them.
// In the slowed stretch of shot 3.3 (ruling R8) give `clock`: the take's slowed clock(n) in frames; flames, embers, steam and lamps then run on it.
//
// REAL today (drawn by the kit's own copy of the fire's maker, ./fire.ts, from a shape `kitfx.*` this file pushes; the old film's maker
// src/table/real/lights/pinfx.ts is as its base has it and draws nothing of the scene's: order 686): burn, coal, comet, wireFire, calm, sparks, steam,
// paper, bolt, coffee, roofFire, fireworks, scorch, near. `lamps` and `dark` turn the table's own lamps down in the list.
// THE SWITCHES (../switches, wiring's file): `ring` takes `of`; a ring 'before' draws only while ringBefore is on, a ring 'sign' only while ringSign is.
// REAL today, made here by the kit's own part `pinball-fx` (light alone; nothing at rest changes): ring, flipperRing, clickLight, blow, doorStreaks, glassRing.
// REAL in a first build, built of the above: crown, jet. The pay-out builder's four (shards, flash, goldFlood, coins) are passed through from
// kit/fx-pay.ts.
import * as THREE from 'three'
import type { DrawList, Shape } from '../../../stage/types'
import type { PartMaker, RealContext } from '../../../real/types'
import { APRON_Y, BALL, FLIP, FLIP_REACH, floorZ, table, tierAt, TIER_Y, type Flipper } from '../../../table/layout'
import { BLACKOUT, chance, CHAR, CUP, STORM, TOWN, TRACK, TRAIL } from '../../../table/pinfx'
import { CUPS as CUPS_HOP } from '../../../pages/step3/storm'
import { BAT_LINE, batOutline } from '../../../table/real/play/flippers'
import { zone, zones } from '../../../table/real/zone'
import { poseFire } from './fire'
import { ringBefore, ringSign } from '../switches'

/** A place of the ball in balls: x and y of its middle on the page, z the height it rests at (the layout's: the Street's floor -3, the Office's -2, Corporate's -1). */
export interface Place { x: number; y: number; z: number }
/** Where the ball was so many scene frames before the frame being drawn (0 = now). The path's `ballAt(n - back)`. */
export type Was = (back: number) => Place

// THE ROUGH SETTING, for the rough pass (every sixth frame, 960 by 540, draft): on unless the site is built with VITE_FX_FULL=1.
// It leaves out: two of every three tongues of the ball's fire (the rest drawn wider), its smoke, its embers, the pools of its light on the floor,
// half the pieces of the one body of flame, and the fireworks. The fire's true light, the dark, the lamps, the bolts, the steam, the paper and every
// event stay.
export const ROUGH: boolean = import.meta.env.VITE_FX_FULL !== '1'

const FPS = 60
const clampY = (y: number): number => Math.max(TIER_Y[0]!, Math.min(APRON_Y - 0.01, y))
const floorAt = (y: number): number => floorZ(tierAt(clampY(y)))
const mark = (id: string, x: number, y: number, z: number, v: number[]): Shape => ({ id, part: 'table-lights', kind: 'box', x: x * BALL, y: y * BALL, w: 0, h: 0, z0: z * BALL, z1: z * BALL, tone: 'light', v })
// THE FIRE'S HOSTS (order 686): the kit's own maker of the fire (./fire.ts) draws under one object of the part `pinball-fx` for each tier, laid as the
// tier's anchor is. They come into the list with the first shape `kitfx.*` of a frame and draw nothing where no such shape is.
const HOSTS: Shape[] = zones.filter((z) => z.tier >= 0).map((z) => ({ id: `pinball-fx.host.${z.id}`, part: 'pinball-fx', kind: 'anchor', x: 0, y: z.top, w: 1920, h: z.height, z0: z.floor, z1: z.floor, tone: 'dark' }))
const host = (out: DrawList): void => {
  if (out.some((o) => o.id === HOSTS[0]!.id)) return
  for (const h of HOSTS) out.push({ ...h })
}
const put = (out: DrawList, s: Shape): void => {
  if (s.id.startsWith('kitfx.')) host(out)
  const i = out.findIndex((o) => o.id === s.id)
  if (i >= 0) out[i] = s
  else out.push(s)
}
const add = (out: DrawList, s: Shape): void => {
  host(out)
  out.push(s)
}
// The old lights read two ids of the old film to make room for the fire: the ball's rim is not drawn and the room's lamps give way while `pinfx.fire.0`
// burns, and each burning roof `pinfx.roof.*` is counted. The kit hands them a bare level under those ids; the old maker draws nothing from so short a shape.
const told = (out: DrawList, id: string, at: Shape, level: number): void => put(out, { id, part: 'table-lights', kind: 'box', x: at.x, y: at.y, w: 0, h: 0, z0: at.z0, z1: at.z1, tone: 'light', v: [level] })
const px = (p: Place): [number, number, number] => [p.x * BALL, p.y * BALL, p.z * BALL + BALL / 2]

interface Fire { n: number; clock?: number; ball: Place; was: Was; under?: boolean; over?: boolean; soft?: boolean; warm?: number; lamp?: number; skirt?: number; pale?: number; arrow?: number }
// HIS FIRE LIES BEHIND HIM, NEVER OVER HIS GLASS (T103 e, T108 b, T109 P1, T114 c): in every fire of his the maker draws no flame inside his rim as
// the lens sees him (`rim`, `whole`: clear to this many balls from his middle, whole from that), nothing of a flame behind him shows through his
// glass, and a tongue or a piece of the body that stands more than `near` (gone at the second number) balls nearer the lens than his middle is not
// drawn: so the flames stand behind and beside him and rise over him, and none is a pattern on his rim. `over: true` in a call keeps the way before.
export const BACK = { rim: 0.52, whole: 0.7, near: [0.1, 0.45] as const }
// His light on the table under him in the air (only with `under: true` in the call of burn, comet or jet): from so many balls over the floor it is drawn, at `gone` balls it is at its least (a share `least` of
// its power, under half its reach); it stands `high` balls over the floor under him. A light alone: nothing is drawn but what it lights.
// `high` is low (T99 b): the light lies at the floor, well under his middle, so that it never falls on his arrow's face.
export const UNDER = { from: 0.6, gone: 9, high: 0.25, power: 2.2, reach: 4, least: 0.15 }
const fire = (out: DrawList, a: Fire, level: number, lit: number, fourth: number): void => {
  const head = px(a.ball)
  const v: number[] = [level, 0, (a.clock ?? a.n) / FPS, lit / FPS, fourth]
  for (let j = 0; j < TRACK.points; j++) v.push(...(j === 0 ? head : px(a.was(j))))
  const fire: Shape = { id: 'kitfx.fire.0', part: 'table-lights', kind: 'box', x: head[0], y: head[1], w: 0, h: 0, z0: head[2], z1: head[2], tone: 'light', v }
  put(out, fire)
  told(out, 'pinfx.fire.0', fire, v[0] ?? 0)
  put(out, mark('kitfx.back', 0, TIER_Y[0]!, 0, [a.over === true ? 0 : 1, BACK.rim, BACK.whole, BACK.near[0], BACK.near[1]]))
  // HIS OWN LIGHT ON THE TABLE UNDER HIM while he is in the air (T76 c): it leaves him as he rises, shrinks and dims, and comes back as he falls.
  const high = a.ball.z - floorAt(a.ball.y)
  // OFF unless the call gives `under: true` (the director, 5:03 AM MT Dec 4: in the flight the table lights' own light stands; this one is used by
  // no one until he says).
  if (a.under === true && level > 0 && high > UNDER.from) {
    const f = Math.max(0, Math.min(1, 1 - (high - UNDER.from) / (UNDER.gone - UNDER.from)))
    const z = (floorAt(a.ball.y) + UNDER.high) * BALL
    put(out, { id: 'pinball-fx.under', part: 'pinball-fx', kind: 'box', x: head[0], y: head[1], w: 0, h: 0, z0: z, z1: z, tone: 'light', v: [UNDER.power * level * (UNDER.least + (1 - UNDER.least) * f * f), UNDER.reach * BALL * (0.45 + 0.55 * f)] })
  }
  // `soft: true` in a call of burn, comet, jet or coal (T127 vv; left out, every picture is as it was): the fire that hugs his rim ends inside
  // its own square with no outline, and the more the lens looks down on him the closer to his rim it ends. See SOFT in ./fire.
  if (a.soft === true) put(out, mark('kitfx.soft', 0, TIER_Y[0]!, 0, [1]))
  // `warm`, 0 to 1, in a call of burn, comet, jet or coal (T127 bn; left out or 0, every picture is as it was): the thick of the fire that hugs
  // his rim is the tail's orange gold by that share and not white gold, from any lens. Colour alone: no size, no level, nothing of him.
  if ((a.warm ?? 0) > 0) put(out, mark('kitfx.warm', 0, TIER_Y[0]!, 0, [Math.min(1, a.warm!)]))
  // `lamp`, 0 to 1, in a call of burn, comet, jet or coal (T127 bv 2; left out, the lamp is as it was): the share of his fire's own light that
  // is kept. The flame is not changed by it: only what its light lays on the floor and on what stands by.
  if (a.lamp !== undefined) put(out, mark('kitfx.lamp', 0, TIER_Y[0]!, 0, [Math.max(0, Math.min(1, a.lamp))]))
  // `skirt`, 0 to 1, in a call of burn, comet, jet or coal (T130 k 3; left out, every picture is as it was): the share that is kept of the faint
  // outer light of the fire that hugs his rim. At 0 it ends close to his rim and only the flames stand round him: on a dark ground that light
  // showed as dim ochre folds, a scalloped ring. The flames, their colour and his glass are not changed by it.
  if (a.skirt !== undefined) put(out, mark('kitfx.skirt', 0, TIER_Y[0]!, 0, [Math.max(0, Math.min(1, a.skirt))]))
  // `pale`, 0 to 1, in a call of burn, comet, jet or coal (T131 ey 1; left out or 0, every picture is as it was): by that share his fire, its
  // glow and the pool on the floor end at his rim as the lens sees him, the fire's own light on the floor goes, and the coal seen in his glass
  // goes, so his glass keeps its own colour. Paper, bolts, wires, steam, coffee and the coal's thread of smoke are left as they are.
  // With `lamp` given beside it the fire's light stands at that share whatever pale is.
  if ((a.pale ?? 0) > 0) put(out, mark('kitfx.pale', 0, TIER_Y[0]!, 0, [Math.min(1, a.pale!)]))
  // `arrow`, 0 to 1, in a call of burn, comet, jet or coal (T131 ey 2; left out or 0, every picture is as it was): the least share of the kit's
  // white light on his arrow that is kept, standing or moving, for a room whose own lamps are out. The piece gives it by its own names.
  if ((a.arrow ?? 0) > 0) put(out, mark('kitfx.arrow', 0, TIER_Y[0]!, 0, [Math.min(1, a.arrow!)]))
  if (ROUGH) put(out, mark('kitfx.cheap', 0, TIER_Y[0]!, 0, [3, 0, 0, 1, 0, 1.6, 1]))
}

/** HIS FIRE FOLLOWS HIS SPEED (T67 c): slower than `slow` balls a second in the picture (over his last `over` frames) his fire is a coal no larger
 *  than he: no tail, the tongues on his glass `size` of theirs; from `fly` balls a second it is the whole fire, streaming. */
export const FOLLOW = { slow: 3, fly: 12, size: 0.4, over: 6 }
const pace = (a: Fire): number => {
  let d = 0
  let p = a.ball
  for (let j = 1; j <= FOLLOW.over; j++) {
    const q = a.was(j)
    d += Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z)
    p = q
  }
  const q = a.was(1)
  // A ball that is thrown streams from its first frame of flight; one that is stopped comes down to its coal over `over` frames.
  return Math.max((d * FPS) / FOLLOW.over, Math.hypot(a.ball.x - q.x, a.ball.y - q.y, a.ball.z - q.z) * FPS)
}

/** HE BURNS: the fire on his ball, its flames leaning back along the way he came. `lit`: frames since he caught fire (the burst of catching is its first
 *  13 frames); `level` 0 to 1 takes the whole fire up or down (default 1). His fire follows his speed (FOLLOW): a coal no larger than he while he is
 *  slow, the whole fire when he flies; `follow: false` keeps the whole fire at any speed.
 *  `held: true` (the critic on the wind-up, 9:19 AM MT December 4: "a white ring round his glass"; ruled: none round his rim while he is held):
 *  HE IS HELD, whatever way the call tells for his flame to lean by: the fire that hugs his rim (the corona) is no crown round him: it stands on
 *  one shoulder and over his top alone, the other side of his rim bare. Without it every picture is as it was.
 *  `since`: frames since A BLOW THAT TURNED HIM BACK the way he came (T123 c; SEEN on kickBack + 1 and + 2: thrown back
 *  along his own way, his tail lay where he had been, which was now BEFORE him, a pale crescent and an orange arc at his leading rim). With it his
 *  fire knows nothing of his way before that blow: it starts anew at the blow's place and lies behind him from the first frame. Left out, every
 *  picture is as it was. */
export function burn(out: DrawList, a: Fire & { lit: number; level?: number; follow?: boolean; most?: number; least?: number; stand?: number; held?: boolean; since?: number; bow?: number }): void {
  const level = Math.max(0, Math.min(1, a.level ?? 1))
  if (level <= 0 || a.lit < 0) return
  if (a.since !== undefined && a.since >= 0) { const far = a.since, was = a.was; a = { ...a, was: (back) => was(Math.min(back, far)) } }
  fire(out, a, level, a.lit, 0)
  if (a.held === true) put(out, mark('kitfx.held', 0, TIER_Y[0]!, 0, [1]))
  if (a.bow !== undefined && a.bow < 1) put(out, mark('kitfx.bow', 0, TIER_Y[0]!, 0, [Math.max(0, a.bow)]))
  if (a.follow === false) return
  // `most` 0 to 1 (T117 D 3: his fire smaller than he before the steel ball's blow): however fast he is, his fire is no more than this share of
  // the way from the coal no larger than he (0) to the whole streaming fire (1).
  const byPace = Math.min(Math.max(0, Math.min(1, a.most ?? 1)), Math.max(0, Math.min(1, (pace(a) - FOLLOW.slow) / (FOLLOW.fly - FOLLOW.slow))))
  // `least` 0 to 1 (T127 bz 2: no flame was seen on him where he flew slowly at a wall and stood on the blow; left out, every picture is as it
  // was): however slow he is, his fire is at least this share of the same way, so a fire that is called is a flame and not a coal alone. It is
  // never more than `most`.
  const k = (a.least ?? 0) > 0 ? Math.min(Math.max(0, Math.min(1, a.most ?? 1)), Math.max(Math.min(1, a.least!), byPace)) : byPace
  // On every frame (T88 C 3): a fire that is lit on a slow ball is a coal from its first frame, it does not grow while he sits; struck, it
  // jumps (his speed over the last frame counts at once).
  const little = 1 - k * k * (3 - 2 * k)
  // `stand` 0 to 1 (T127 bz 2: slow after a blow, his standing fire lay over the ball that struck him; left out, every picture is as it was):
  // the share of its size the slow fire keeps, 1 as it is.
  if (little > 0) put(out, mark('kitfx.little', 0, TIER_Y[0]!, 0, [little, a.stand === undefined ? FOLLOW.size : FOLLOW.size * Math.max(0, Math.min(1, a.stand))]))
  if (little > 0) ember(out, a, 0.7 * little * level)
  // IN THE ROUGH SETTING HIS TAIL ON THE BOARD IS ONE PIECE, NO LONGER THAN 2 BALLS (T114 h): one tongue in three, left where he was up to 16
  // balls back along a way that bends, stood loose from him and read as a second fire. There the tail is the one body of flame instead, from
  // him back, `long` balls at most and never wider than he; it comes with his speed as the tongues do. The full setting keeps its tongues.
  // IN THE FULL SETTING the tongues stay, but none is left farther back along his way than `long` balls (T112 k: a lone flame stood on the floor
  // for five frames after bank.1; SEEN at full on bank.2+ 496, one tongue 2.5 balls from him).
  if (!ROUGH) put(out, mark('kitfx.tail', 0, TIER_Y[0]!, 0, [TAIL.long]))
  if (ROUGH && k > 0) {
    const b = a.was(3)
    const fast = Math.hypot(a.ball.x - b.x, a.ball.y - b.y, a.ball.z - b.z) * (FPS / 3)
    const long = Math.max(0.4, Math.min(TAIL.long, fast * BODY.bySpeed))
    put(out, mark('kitfx.body', 0, TIER_Y[0]!, 0, [k, long, TAIL.wide[0], TAIL.wide[1], TAIL.piece, Math.max(3, Math.round(TAIL.pieces * long / TAIL.long)), TAIL.aside, BODY.rise, BODY.crownBack, BODY.near[0], BODY.near[1], BODY.heat, 0, 0]))
  }
}
// The rough setting's tail on the board: how long at most, in balls; half its width at him and at its end; how long a piece is; how many pieces; how far they stray aside.
const TAIL = { long: 2, wide: [0.6, 0.2] as const, piece: 0.9, pieces: 14, aside: 0.08 }

/** THE COAL, and the smoulder before he is lit: no flame, a glow in the glass with a thread of smoke. `glow` 0 to 1. In the dark it is the coal. */
export function coal(out: DrawList, a: Fire & { glow: number }): void {
  if (a.glow <= 0) return
  fire(out, a, 0, 9 * FPS, Math.min(1, a.glow))
  // In a rough pass the fire is cheap (no smoke, no embers): the coal keeps its few embers, and its smoke while he moves (it lies behind him
  // along his way). While he is slow or stands (T102 e) the fire's own smoke is off in any pass: it stood over him as a plume taller than he,
  // and the one thin thread below is all the smoke of a coal at rest.
  const moving = pace(a) >= FOLLOW.slow
  if (ROUGH) put(out, mark('kitfx.cheap', 0, TIER_Y[0]!, 0, [3, moving ? 1 : 0, 1, 1, 0, 1.6, 1]))
  else if (!moving) put(out, mark('kitfx.cheap', 0, TIER_Y[0]!, 0, [1, 0, 1, 1, 1, 1, 1]))
  ember(out, a, Math.min(1, a.glow))
  // Its one thread of smoke, from his glass's top: there from the first smoulder (over half its strength at the least glow), whole from glow 0.75.
  const h = px(a.ball)
  // T102 e: it stands on the TABLE's upright, not up the picture (seen from above it has no length and is not drawn), it is no higher than his
  // glass, it leans back along his way by his speed, and it moves.
  const q = a.was(3)
  let lx = (q.x - a.ball.x) * (FPS / 3) * EMBER.threadLean
  let ly = (q.y - a.ball.y) * (FPS / 3) * EMBER.threadLean
  const ll = Math.hypot(lx, ly)
  if (ll > EMBER.threadMost) { lx *= EMBER.threadMost / ll; ly *= EMBER.threadMost / ll }
  put(out, { id: 'pinball-fx.thread', part: 'pinball-fx', kind: 'box', x: h[0], y: h[1], w: 0, h: 0, z0: h[2] + 0.45 * BALL, z1: h[2] + 0.45 * BALL, tone: 'light', v: [Math.min(1, 0.55 + 0.6 * a.glow) * EMBER.thread, EMBER.threadWide * BALL, EMBER.threadTall * BALL, (a.clock ?? a.n) / FPS, lx, ly] })
}
// THE COAL SEEN IN HIS GLASS: a deep orange glow inside his glass, smaller than he, breathing; his arrow stays white over it (light is added, nothing
// is hidden). `wide`: its half width in balls; `level`: how bright at glow 1; `lift`: how far before his middle it is drawn, toward the lens.
// `low` and `heart`: how far under his middle the red heart lies and its half width, as shares of `wide` (written with a point: they go into the
// shader as they stand).
// `thread`: how strong the coal's thread of smoke is at glow 1; `threadWide`, `threadTall`: its half width and its height in balls.
// `threadLean`: how far it leans back along his way, in its own heights for each ball a second of his speed; `threadMost`: the most it leans.
// `lift` is under zero (T99 b, T95): the coal's glow stands BEHIND his middle, away from the lens, as its heart does, so that his arrow hides it and
// is never tinted by it: his arrow is white on every frame.
const EMBER = { wide: 0.5, level: 0.75, lift: -0.15, low: '0.62', heart: '0.38', heartLift: -0.15, thread: 1, threadWide: 0.45, threadTall: 0.9, threadLean: 0.12, threadMost: 1.5 }
const ember = (out: DrawList, a0: Fire, glow0: number): void => {
  // `pale` (T131 ey 1; left out or 0, nothing here changes): the coal and its heart are an orange glow INSIDE his glass, so they go by its share.
  const a = a0
  const glow = (a.pale ?? 0) > 0 ? glow0 * (1 - Math.min(1, a.pale!)) : glow0
  if (glow <= 0 && (a.pale ?? 0) > 0) return
  const h = px(a.ball)
  const t = a.clock ?? a.n
  const breath = 0.85 + 0.15 * Math.sin(t * 0.61) * Math.sin(t * 0.23 + 1.3)
  put(out, { id: 'pinball-fx.flare.coal', part: 'pinball-fx', kind: 'box', x: h[0], y: h[1], w: 0, h: 0, z0: h[2], z1: h[2], tone: 'light', v: [EMBER.level * glow * breath, EMBER.wide * BALL, 1, 0, 0, 1] })
  put(out, { id: 'pinball-fx.flare.heart', part: 'pinball-fx', kind: 'box', x: h[0], y: h[1], w: 0, h: 0, z0: h[2], z1: h[2], tone: 'light', v: [EMBER.level * glow * breath, EMBER.wide * BALL, 1, 0, 0, 2] })
}

/** HIS GLASS FULL OF THE FIRE'S GLOW (ruling T79 d): the whole round of his glass orange, his arrow white on it, on any ground; nothing outside
 *  his glass, no flame, no smoke. `level` 0 to 1. It writes nothing of the fire, so it may be called beside burn, comet, jet or coal (in the pipe,
 *  while the fire is stripped off him).
 *  `rim: true` (T116 b, T117 B 4: "his glass is glass, not a disc of colour"): the glow lies along the inside of his rim only, an orange rim of
 *  light with the middle of his glass clear, and fills nothing.
 *  `ring` (T123 jj 3 a; left out or 0: nothing of it): HIS RIM LIT ALL ROUND, a whole ring of light laid on the rim of his glass over its front,
 *  white-gold at its edge and orange inward, the middle of his glass and his arrow clear, nothing of it outside his glass. Its strength 0 to 3
 *  (1 is about as bright as his arrow). Light alone: it is added to the picture, it lights nothing else, and nothing of him is stretched or
 *  scaled. It stands with `level` 0 too. */
export function glow(out: DrawList, a: { n: number; ball: Place; level: number; rim?: boolean; ring?: number }): void {
  if ((a.ring ?? 0) > 0) {
    const r = px(a.ball)
    put(out, { id: 'pinball-fx.rim', part: 'pinball-fx', kind: 'box', x: r[0], y: r[1], w: 0, h: 0, z0: r[2], z1: r[2], tone: 'light', v: [Math.min(RIM.most, a.ring!), BALL / 2] })
  }
  if (a.level <= 0) return
  const h = px(a.ball)
  put(out, { id: 'pinball-fx.flare.glow', part: 'pinball-fx', kind: 'box', x: h[0], y: h[1], w: 0, h: 0, z0: h[2], z1: h[2], tone: 'light', v: [Math.min(1, a.level), GLOW.wide * BALL, 1, 0, 0, 3, a.rim ? 1 : 0] })
}
// The glow's half width in balls (his glass is half a ball; a little inside it, soft at its edge) and how far it stands from his middle toward
// the lens (less than nothing: behind his arrow).
const GLOW = { wide: 0.43, lift: -0.22 }
// The ring on his rim: the most its strength is; how far it stands from his middle toward the lens, in balls (at his glass's front, so what
// stands before him hides it as it hides him); from which share of his radius it rises and where it is whole; how bright strength 1 is.
const RIM = { most: 3, lift: 0.25, from: '0.6', whole: '0.95', bright: '0.6' }

/** THE COMET: ONE BODY OF FIRE streaming back along the way he came: widest and white-hot at the ball, thinning along the path, no loose tongues
 *  behind him, no torch standing on him, nothing of it ahead of him; the white-gold rim of his glass is kept. For the flight, the last wire and the
 *  dark (rulings T17, T29 points 2 and 4). `lit` as in `burn`. `air`: how many of his newest frames lie in the air, on no wire (0 on a wire), so no
 *  wire glows under a ball that flies. `long`: the most the body is long, in balls (default 8); it is as long as he is fast (full length from about
 *  15 balls a second, 1.2 balls on a slow ball). `near`: the tail thins to nothing toward the lens: gone where a piece is nearer the lens than this
 *  share of the ball's own distance, whole from that share (default [0.5, 0.9]; [0, 0] leaves the tail whole).
 *  `level` 0 to 1 (default 1) takes THE WHOLE FIRE DOWN IN SIZE, not only in brightness (T91 C 7, the fall in the pipe): the body is shorter and
 *  slimmer by it, its pieces shorter, the tongues on his glass smaller and orange; at 1 nothing is changed. A call of `crown` on the same frame
 *  writes his fire anew: give it the same `level`, or the comet's is lost.
 *  `piece`: how long one piece of the body is, in balls (default 1.6). In a tube that bends give less (about half his way round the bend), or
 *  the straight pieces stand out of the tube. */
export function comet(out: DrawList, a: Fire & { lit: number; air?: number; level?: number; long?: number; near?: readonly [number, number]; piece?: number }): void {
  const level = Math.max(0, Math.min(1, a.level ?? 1))
  if (level <= 0 || a.lit < 0) return
  fire(out, a, level, a.lit, 0)
  const b = a.was(3)
  const fast = Math.hypot(a.ball.x - b.x, a.ball.y - b.y, a.ball.z - b.z) * (FPS / 3)
  const size = BODY.least + (1 - BODY.least) * level
  const long = Math.max(BODY.short, Math.min(a.long ?? BODY.long, fast * BODY.bySpeed)) * level
  const near = a.near ?? BODY.near
  put(out, mark('kitfx.body', 0, TIER_Y[0]!, 0, [1, long, BODY.wide[0] * size, BODY.wide[1] * level, (a.piece ?? BODY.piece) * size, Math.max(1, Math.round(BODY.pieces * (ROUGH ? 0.5 : 1) * Math.max(0.4 * level, long / BODY.long))), BODY.aside * size, BODY.rise, BODY.crownBack, near[0], near[1], BODY.heat, 0, ROUGH ? 0 : 1]))
  put(out, mark('kitfx.air', 0, TIER_Y[0]!, 0, [Math.max(0, Math.ceil(a.air ?? 0))]))
  // The tongues that stand on his glass come down with it (the kit's own mark of a small fire: orange, no white, `tongues` of their size at 0).
  if (level < 1) put(out, mark('kitfx.little', 0, TIER_Y[0]!, 0, [1 - level, BODY.tongues]))
}
// The one body of flame, as tried on the flight test of December 4 (side view and a near view from the left of his path): the most it is long in
// balls; half its width at the ball and at the tail's end; how long one piece is; how many pieces; how far they stray aside; how much they climb;
// how far the crown is laid back; the age of the piece at the ball (0 white-hot); how the length follows his speed.
// `least`, `tongues`: as `level` falls to 0 the body's width at the ball and its pieces' length come down to this share, and the tongues on his glass to that.
const BODY = { long: 8, short: 1.2, bySpeed: 0.55, wide: [1.25, 0.3] as const, piece: 1.6, pieces: 44, aside: 0.2, rise: 0.2, crownBack: 2, heat: 0.02, near: [0.72, 1.0] as const, least: 0.3, tongues: 0.3 }

/** NOTHING BETWEEN THE LENS AND HIM: paper, steam, sparks and all else that flies thin to nothing as they come nearer the lens than he is: gone where
 *  a piece is nearer than `gone` of the ball's own distance from the lens, whole from `whole` of it (try 0.6 and 0.95). The ball's own shape
 *  (`ball.clear`) must be on the list. */
export function near(out: DrawList, a: { gone: number; whole: number }): void {
  put(out, mark('kitfx.near', 0, TIER_Y[0]!, 0, [a.gone, a.whole]))
}

/** ONE LONG BODY OF FLAME on the wire ride (shot 4.1), over the fire of `burn`. `k` 0 to 1 eases it in and out. */
export function wireFire(out: DrawList, k: number): void {
  if (k > 0) put(out, mark('kitfx.ride', 0, TIER_Y[0]!, 0, [Math.min(1, k)]))
}

/** His fire taken down as he comes to a stand (in a catch seen near), 0 to 1: at 1 the flames are gone and the glow is left. */
export function calm(out: DrawList, k: number): void {
  if (k > 0) put(out, mark('kitfx.calm', 0, TIER_Y[0]!, 0, [Math.min(1, k)]))
}

/** THE LAMPS, bank by bank: how lit each board's lamps and inserts are, 0 to 1, as [Corporate, Office, Street]; `flash` adds a burst of light on a board
 *  (the bank bursting on under the flight), same order. `keep`: ids of lamps that stay as they are. Call it after the table has drawn. */
export function lamps(out: DrawList, a: { banks: [number, number, number]; flash?: [number, number, number]; keep?: readonly string[] }): void {
  const whole = (a.banks[0] + a.banks[1] + a.banks[2]) / 3
  const most = Math.max(0, ...(a.flash ?? [0, 0, 0]))
  for (const s of out) {
    if (s.part !== 'table-lights' || !s.v || s.v.length === 0 || a.keep?.includes(s.id)) continue
    if (s.kind === 'anchor') s.v = s.v.map((v, i) => (i === 1 ? v : i === 2 ? Math.max(v * whole, most) : v * whole))
    else if (s.id.startsWith('lamp.') || s.id.startsWith('insert.')) {
      const k = tierAt(clampY((s.y + s.h / 2) / BALL))
      s.v = [Math.min(1, s.v[0]! * a.banks[k]! + (a.flash?.[k] ?? 0)), ...s.v.slice(1)]
    }
  }
}

/** THE DARK: the blackout. `level` 0 to 1: at 1 every lamp, insert and the table's general light is out, and his coal and the rims of what burns stand
 *  alone. `keep`: ids of lamps left lit (the plate Unemployment Office, the lamp over HQ's door). Call it after the table has drawn.
 *  The one sign left lit and HQ's door lit alone are in work: today `keep` holds lamps only. */
export function dark(out: DrawList, a: { level: number; keep?: readonly string[] }): void {
  const level = Math.max(0, Math.min(1, a.level))
  if (level <= 0) return
  lamps(out, { banks: [1 - level, 1 - level, 1 - level], keep: a.keep })
  put(out, mark('kitfx.dark', 0, TIER_Y[0]!, 0, [level]))
}

/** SPARKS at a place (a rail's turn in the chute, the lamps snapping out). `age`: frames since the event; `id`: any whole number, one for each burst.
 *  `quick`: in so many frames the burst is past its peak (it is at its fullest on its own frame and the next, then thins to a third and drifts on):
 *  give 3 for a blow that must not outshine what comes 4 frames later (the slingshot before the door). Left out: the old burst, growing as it flies. */
export function sparks(out: DrawList, a: { id: number; at: { x: number; y: number; z?: number }; age: number; quick?: number; size?: number; frames?: number; clear?: number }): void {
  if (a.age < 0 || a.age > 90) return
  const quick = a.quick && a.quick > 0 ? a.quick / FPS : 0
  // `size`: a share, 1 the burst as it was (about as large as he is on its second frame); 0.3 is a small burst: fewer sparks, less far, smaller.
  // A sized burst is made in this file; the burst as it was is drawn by the kit's copy of the fire's maker (./fire.ts). The old film's maker draws neither.
  // `frames`: every spark is gone by so many frames (a burst of 8 frames at a slingshot's kick). `clear`: no spark is born nearer the place than
  // so many balls (0.55 at his place: no speck over him). Either one makes it the kit's own burst too.
  // `at.z`: the height the burst is born at, in balls (left out: the floor of its board, as before): a blow up a wall, a leaf's foot on his crown.
  const high = a.at.z === undefined ? floorAt(a.at.y) : a.at.z
  if ((a.size !== undefined && a.size < 1) || a.frames !== undefined || a.clear !== undefined) {
    if (a.frames !== undefined && a.age >= a.frames) return
    out.push({ id: `pinball-fx.spark.${a.id}`, part: 'pinball-fx', kind: 'box', x: a.at.x * BALL, y: clampY(a.at.y) * BALL, w: 0, h: 0, z0: high * BALL, z1: high * BALL, tone: 'light', v: [a.age / FPS, a.id, quick, Math.max(0.1, Math.min(1, a.size ?? 1)), (a.frames ?? 0) / FPS, Math.max(0, a.clear ?? 0) * BALL] })
    return
  }
  add(out, mark(`kitfx.sparks.${a.id}`, a.at.x, clampY(a.at.y), high, quick > 0 ? [a.age / FPS, a.id, quick] : [a.age / FPS, a.id]))
}

/** STEAM from a place (the firehouse's eaves while it holds him). `age`: frames since it began (it lasts 90); `thin` 1 to 0 blows it away. */
export function steam(out: DrawList, a: { id: number; at: { x: number; y: number }; age: number; thin?: number }): void {
  if (a.age < 0 || a.age >= 90) return
  add(out, mark(`kitfx.steam.${a.id}`, a.at.x, clampY(a.at.y), floorAt(a.at.y), [a.age / FPS, a.id, a.thin ?? 1]))
}

/** THE PAPER BLIZZARD over a board. `age`: frames since the storm began; `storm`: how many frames the storm lasts; `left` 1 to 0 fades it away
 *  (the sheets go see-through; none is taken out). `share` 1 to 0: how many of the sheets are drawn at all (default 1): the count to lower when the
 *  storm hides him. After `storm` frames the paper hangs in the air until `left` falls. To keep the near sheets off him, call `near` too. */
export function paper(out: DrawList, a: { at: { x: number; y: number }; age: number; storm: number; left?: number; share?: number }): void {
  if (a.age < 0 || (a.left ?? 1) <= 0 || (a.share ?? 1) <= 0) return
  add(out, mark('kitfx.paper', a.at.x, clampY(a.at.y), floorAt(a.at.y), [a.age / FPS, a.left ?? 1, a.storm / FPS, Math.min(1, a.share ?? 1)]))
}

const cupOf = (id: string): { c: readonly [number, number]; r: number; tier: number } | undefined => table.bumpers.find((b) => b.id === id)

/** A BOLT of lightning from one cup to another (ids of the layout, as the take's event gives them). `age`: frames since the blow (it lives 8 or so);
 *  `id`: any whole number, one for each bolt. For the one bolt joining three cups call it for each pair. `light`: the share of the cold light the
 *  bolt throws on the floor and on what stands by (default BOLT.light: T68 h, no flash before hqStrike lifts the picture more than hqStrike's own; 1 is
 *  the bolt's light as it was). The bolt itself is drawn as it was.
 *  `via` (T127 bi 2; left out, the bolt is as it was): a place the bolt passes through on its way, given as a place of the ball (his middle is
 *  taken): the bolt runs from the one cup to him and from him to the other, meeting him without a kink aside, and none of it is drawn over his
 *  glass as the lens sees him: it ends on his rim on both sides. */
export const BOLT = { light: 0.5 }
export function bolt(out: DrawList, a: { n: number; id: number; from: string; to: string; age: number; light?: number; via?: Place }): void {
  const p = cupOf(a.from)
  const q = cupOf(a.to)
  const life = STORM.bolt * FPS
  if (!p || !q || a.age < 0 || a.age >= life) return
  add(out, mark(`kitfx.bolt.${a.id}`, p.c[0], p.c[1], floorZ(p.tier), [a.age / life, a.id, a.n / FPS, q.c[0] * BALL, q.c[1] * BALL, floorZ(q.tier) * BALL, 0, Math.max(0, a.light ?? BOLT.light), ...(a.via ? [...px(a.via), 1] : [])]))
}

/** COFFEE jumps from a struck cup, away from the ball. `cup`: the cup's id; `ball`: his place at the blow; `age`: frames since the blow; `hard` 0 to 1. */
export function coffee(out: DrawList, a: { id: number; cup: string; ball: { x: number; y: number }; age: number; hard?: number }): void {
  const cup = cupOf(a.cup)
  if (!cup || a.age < 0 || a.age >= CUP.life * FPS) return
  const dx = cup.c[0] - a.ball.x
  const dy = cup.c[1] - a.ball.y
  const d = Math.hypot(dx, dy) || 1
  add(out, mark(`kitfx.cup.${a.id}`, cup.c[0], cup.c[1], floorZ(cup.tier), [a.age / FPS, a.id, dx / d, dy / d, a.hard ?? 1, cup.r, CUPS_HOP.hop, CUPS_HOP.up]))
}

/** A BUILDING OR A SIGN BURNS: flames on the roof of a model of the layout (its id, as `street.firehouse`). `age`: frames since it caught; `level` 0 to 1;
 *  `dying`: true once it goes out. The sign You're Fired stands on the firehouse: its fire is this one on that model until the sign's own is built.
 *  `embers` 0 to 1 (T88 M; default 0, the fire as it was): the fire DIES DOWN TO EMBERS, it is not put out: as it rises the flames shorten and thin
 *  out, and at 1 no flame stands over the roof at all: a small dark red bed that breathes, a few dull coals lying on it, a spark or two that
 *  hardly rises, next to no light on the table and no column of smoke. Raise it evenly over the frames the fire has to die in and hold 1.
 *  `edge` 0 to 1 (T111: "a charred glowing edge and a thin smoke as the fire's end"; default 0, off: the event's own switch is the caller's):
 *  with `embers` up, the bed and the sparks go out as it rises, and at 1 what is left of the fire is the roof's RIM glowing dull red in
 *  broken stretches that breathe, GLOWING POINTS along it and over the roof (the coals, grown to a size seen in the film), and ONE thin thread
 *  of smoke standing off it. */
export function roofFire(out: DrawList, a: { n: number; clock?: number; model: string; age: number; level?: number; dying?: boolean; embers?: number; edge?: number }): void {
  const m = table.models.findIndex((x) => x.id === a.model)
  const level = Math.max(0, Math.min(1, a.level ?? Math.min(1, a.age / (TOWN.rise * FPS))))
  if (m < 0 || a.age < 0 || level <= 0) return
  const embers = Math.max(0, Math.min(1, a.embers ?? 0))
  const model = table.models[m]!
  const [x, y, w, h] = model.box
  const roof: Shape = { id: `kitfx.roof.${m}`, part: 'table-lights', kind: 'box', x: (x + w / 2) * BALL, y: (y + h / 2) * BALL, w: 0, h: 0, z0: (floorZ(model.tier) + (model.base ?? 0) + model.h) * BALL, z1: 0, tone: 'light', v: [level, m, (a.clock ?? a.n) / FPS, a.age / FPS, w * BALL, h * BALL, Math.min(TOWN.most, model.h * TOWN.tall) * BALL, model.round ? 1 : 0, a.dying ? 1 : 0, 1 + CHAR.on.indexOf(model.id), embers, Math.max(0, Math.min(1, a.edge ?? 0))] }
  add(out, roof)
  // The table's own lamps make room for a fire by this level: for embers they come back.
  told(out, `pinfx.roof.${m}`, roof, level * (1 - EMBERS.told * embers))
}
// `told`: how far the level told to the table's lamps falls at embers 1 (the rest is drawn by the kit's own maker, see EMBERS_LOOK in fire.ts).
const EMBERS = { told: 0.85 }

/** FIREWORKS over a board (tried at the pay-out, shot 5.5). `age`: frames since it was fired; `colour` 0, 1, 2...; `id`: one for each rocket. Left out of the rough setting. */
export function fireworks(out: DrawList, a: { id: number; at: { x: number; y: number }; age: number; colour?: number }): void {
  if (ROUGH || a.age < 0) return
  add(out, mark(`kitfx.works.${a.id}`, a.at.x, clampY(a.at.y), floorAt(a.at.y), [a.age / FPS, a.id, a.colour ?? 0, 0]))
}

/** THE SCORCH TRAIL his fire draws on the floor: the way he came over the last `frames` frames, where he rolled on a floor. `left` 1 to 0 takes it away.
 *  `burn` (T124 m, asked again by piece 3 at 3:11 PM on December 4; left out, the trail as it was): a count of frames above 1. The trail is then
 *  no longer than that behind him, and each point of it is paler and thinner the older it is, to nothing at its far end: a short burn that dies
 *  away, not a line drawn back to where he started. It is never wider than the trail is without it (T101 a). */
export function scorch(out: DrawList, a: { was: Was; frames: number; left?: number; burn?: number; soft?: number }): void {
  const left = Math.max(0, Math.min(1, a.left ?? 1))
  if (left <= 0 || a.frames < 2) return
  const short = a.burn !== undefined && a.burn > 1
  const long = short ? Math.min(a.frames, a.burn!) : a.frames
  const step = Math.max(1, Math.ceil(long / TRAIL.points))
  const v: number[] = [left, 0]
  for (let back = Math.floor(long / step) * step; back >= 0; back -= step) {
    const p = a.was(back)
    if (Math.abs(p.z - floorAt(p.y)) > TRAIL.near) continue
    // The last number of a point is its share: 1 on a trail as it was; with `burn`, 1 at him and 0 at the trail's far end.
    v.push(back / FPS, p.x * BALL, p.y * BALL, floorAt(p.y) * BALL, 0, short ? Math.max(0, 1 - back / a.burn!) : 1)
  }
  v[1] = (v.length - 2) / 6
  // One number after the last point tells the floor's maker that the shares also thin the trail; without `burn` the list is as it was.
  if (short) v.push(1)
  // `soft`, 0 to 1 (left out or 0, the list is as it was): by that share each piece of the trail is a smudge with no edge, and a short trail
  // dies sooner behind him. Never wider: a smudge ends inside the square of the piece it takes the place of.
  if ((a.soft ?? 0) > 0) { if (!short) v.push(0); v.push(Math.min(1, a.soft!)) }
  if (v[1]! > 0) put(out, { id: 'kitfx.trail', part: 'table-lights', kind: 'box', x: v[3]!, y: v[4]!, w: 0, h: 0, z0: v[5]!, z1: v[5]!, tone: 'light', v })
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// STAND-INS: each name can be called today with what it will take; it draws nothing until it is built. A call need not change when it is.
// Each of the things that break or burn, and the ring on the sign, is its own call: leave the call out and that thing alone is off.

/** A box of the page in balls: a flipper's own outline box, a sign's, a button's. x, y: its top left corner; z: the floor it stands on; `high`: how
 *  tall it is in balls (default 0.46, a flipper's; give 0 for a thing that lies flat): the ring lies on its TOP and spills light down its sides;
 *  `turn`: how far it is turned about its middle, in radians, clockwise as seen (a shape's `rot`); `round`: its corners' radius (default: half its
 *  short side). */
export interface Box { x: number; y: number; w: number; h: number; z: number; turn?: number; round?: number; high?: number }
/** THE POINTER'S RING, REAL: the glowing orange line the form's active field wears (the same colours and the same spill of light), laid round a thing
 *  of the table (the sign You're Fired, a button), flat on its top. FOR A FLIPPER USE flipperRing: it follows the flipper's own outline. `id`: any whole number, one for each ring on the list at once.
 *  `state`: 'flicker' (it wakes under his point: `k` 0 to 1 through the flicker, stuttering on, steady by 1), 'lit' (held; `k` 0 to 1 eases it in,
 *  give 1 to hold), 'burst' (ONE ring opening from the outline and dying: `k` 0 to 1 over 8 frames, a ring already on the click's own frame; at its widest 0.9 balls outside the outline), 'out' (it dies flickering out, he did not get hold of it: `k` 0 to 1; rulings 4 L). `n`: the scene's frame (the flicker's stutter is read off it).
 *  `wide`: how thick the line is against the form's own (default 2.4; the mend when it is not read, ruling T32 point 6).
 *  `of`: which ring it is: 'before' (any ring before the first click: drawn only while the switch ringBefore is on), 'sign' (the ring on the sign
 *  You're Fired; only while ringSign is on), 'click' (the ring at the three clicks; default; behind no switch). */
export function ring(out: DrawList, a: { id?: number; round: Box; state: RingState; k: number; n: number; wide?: number; of?: RingOf }): void {
  const lit = ringLight(a)
  if (!lit) return
  const b = a.round
  // The ring lies on the thing's TOP: a ring on the floor under a thing is hidden by it (MEASURED on a picture).
  const high = b.high ?? RING.high
  out.push({ id: `pinball-fx.ring.${a.id ?? 0}`, part: 'pinball-fx', kind: 'box', x: b.x * BALL, y: b.y * BALL, w: b.w * BALL, h: b.h * BALL, z0: (b.z + high) * BALL, z1: (b.z + high) * BALL, r: (b.round ?? Math.min(b.w, b.h) / 2) * BALL, rot: b.turn ?? 0, tone: 'accent', v: [lit[0], lit[1], (a.wide ?? RING.wide) * (a.state === 'burst' ? RING.burstWide : 1), RING.hot, high * BALL] })
}
/** THE POINTER'S RING ON A FLIPPER, REAL (ruling T39): one closed line round the flipper's moulded top, following the flipper's own outline (the round
 *  at the pivot, the round at the tip, the flanks between), so that it is read as a ring from any lens that sees the top. `flipper`: the layout's
 *  flipper (table.flippers), its id or its index; `deg`: the angle it hangs at on this frame, as the table-parts kit's flipperDeg gives it (25 hangs,
 *  -25 up). The rest as `ring`. */
export function flipperRing(out: DrawList, a: { id?: number; flipper: Flipper | string | number; deg: number; state: RingState; k: number; n: number; wide?: number; of?: RingOf; flank?: 1 | -1 }): void {
  const f = typeof a.flipper === 'object' ? a.flipper : table.flippers.find((x) => x.id === a.flipper || x.index === a.flipper)
  const lit = ringLight(a)
  if (!f || !lit) return
  const t = (a.deg * Math.PI) / 180
  const dir = f.side === 'left' ? 1 : -1
  const tip = [f.pivot[0] + dir * FLIP_REACH * Math.cos(t), f.pivot[1] + FLIP_REACH * Math.sin(t)]
  const mid = [(f.pivot[0] + tip[0]!) / 2, (f.pivot[1] + tip[1]!) / 2]
  const z = floorZ(f.tier) * BALL + RING.batTop
  const rot = Math.atan2(tip[1]! - f.pivot[1], tip[0]! - f.pivot[0])
  const put = (id: string, level: number, spread: number, thick = 1, streak = 0): void => { out.push({ id, part: 'pinball-fx', kind: 'box', x: (mid[0]! - FLIP_REACH / 2) * BALL, y: (mid[1]! - FLIP.radius) * BALL, w: FLIP_REACH * BALL, h: 2 * FLIP.radius * BALL, z0: z, z1: z, rot, tone: 'accent', v: [level, spread, (a.wide ?? RING.wide) * thick, RING.hot, 0, 0, 0, streak] }) }
  // THE CLICK'S SIGN IS A STREAK OF LIGHT, NOT A CLOSED LOOP (T114 c): one open stroke along the flank of the flipper that faces up the table
  // (where he lies), strongest at its middle and gone toward both ends, full on the click's own frame and dying over the three after. `k`: the
  // frames since the click over 4 (0, 0.25, 0.5, 0.75; at 1 it is gone). Nothing stays lit on the flipper after it.
  if (a.state === 'streak') { put(`pinball-fx.bat.${a.id ?? f.index}`, lit[0], 0, RING.streakWide, (Math.cos(rot) < 0 ? 1 : -1) * (a.flank ?? 1)); return }
  put(`pinball-fx.bat.${a.id ?? f.index}`, lit[0], lit[1], a.state === 'burst' ? RING.burstWide : 1)
  // THE CLICK IS A BLOW, NOT A LIGHT GOING OUT (planner C on T39's proof): on the click's frame the line on the flipper is at its brightest, brighter
  // than it was lit, and it STAYS LIT on the flipper through the burst (ruling T39 b). After the burst's 8 frames the caller goes on with 'lit' or 'out'.
  if (a.state === 'burst') { const k = Math.max(0, Math.min(1, a.k)); put(`pinball-fx.bat.${a.id ?? f.index}.on`, 1 + (RING.clickOn - 1) * (1 - k) * (1 - k), 0) }
}
type RingState = 'flicker' | 'lit' | 'burst' | 'out' | 'streak'
type RingOf = 'before' | 'sign' | 'click'
// How bright the ring is and how far it has run outward, or null when it is not drawn (its switch is off, or it is dark on this frame).
const ringLight = (a: { state: RingState; k: number; n: number; of?: RingOf }): [number, number] | null => {
  if ((a.of === 'before' && !ringBefore) || (a.of === 'sign' && !ringSign)) return null
  const k = Math.max(0, Math.min(1, a.k))
  let level = 1
  let spread = 0
  if (a.state === 'flicker') {
    // A stutter two frames to the beat: dark more often than lit at first, steady at the end.
    const beat = Math.floor(a.n / 2)
    level = k >= 1 || chance(beat, 311) < 0.25 + 0.75 * k * k ? 0.55 + 0.45 * k : 0.06
  } else if (a.state === 'lit') level = k
  else if (a.state === 'out') level = k >= 1 ? 0 : chance(Math.floor(a.n / 2), 317) < 1 - k * k ? 1 - 0.5 * k : 0.06
  else if (a.state === 'streak') level = k >= 1 ? 0 : RING.streakLevel * Math.pow(1 - k, 1.5)
  else {
    // A RING ALREADY ON THE CLICK'S OWN FRAME (the director, 3:42 AM MT Dec 4): it is born a little outside the line, not on it.
    level = RING.burstLevel * Math.pow(1 - k, 1.3)
    spread = (RING.burstFrom + (RING.burst - RING.burstFrom) * (1 - (1 - k) * (1 - k))) * BALL
  }
  return level <= 0 ? null : [level, spread]
}
// The ring: how thick its line is against the form's own; how far it runs outward in a burst, in balls; the click's light: how many frames it lives,
// how fast it runs out over the glass in balls a frame, how large it starts.
// `hot`: how far the line's core is lightened from the form's orange toward pale gold. 0 BY THE DIRECTOR'S WORD (3:25 AM MT Dec 4): the line keeps
// the plan's orange; if it is not read it is made wider or brighter first, another colour goes to the lead through the director.
// A flipper's ring: how far inside the flipper's outer line it is drawn and how high over the floor it lies, in pixels (the old bat's moulded top
// is 56 high and drawn in by its lip and crown).
const RING = { batIn: 13, batTop: 57.5, high: 0.46, wide: 2.2, hot: 0, burst: 0.9, burstFrom: 0.22, burstWide: 2, burstLevel: 0.9, clickOn: 1.7, streakLevel: 1.7, streakWide: 2.2, clickLife: 6, clickRun: 0.03, clickFrom: 0.3, clickWide: 9, clickLevel: 1 }
/** THE CLICK'S LIGHT, REAL: a soft glow with no line of its own (ruling T39: the burst is the ONE ring), lying on the flipper at the place of the
 *  click and lighting the flipper and the floor round it, in the ring's own colour, never brighter than his glass. `at`: the place in balls, z the
 *  height it lies at (a flipper's top is the floor + 0.6); `age`: frames since the click (it lives 6, about a ball and a half across); `id`: one for each
 *  click's light on the list. */
export function clickLight(out: DrawList, a: { id?: number; at: { x: number; y: number; z: number }; age: number }): void {
  if (a.age < 0 || a.age >= RING.clickLife) return
  const k = a.age / RING.clickLife
  const r = RING.clickFrom * BALL
  out.push({ id: `pinball-fx.click.${a.id ?? 0}`, part: 'pinball-fx', kind: 'box', x: a.at.x * BALL - r, y: a.at.y * BALL - r, w: 2 * r, h: 2 * r, z0: a.at.z * BALL, z1: a.at.z * BALL, r, tone: 'accent', v: [RING.clickLevel * (1 - k) * (1 - k), a.age * RING.clickRun * BALL, RING.clickWide, RING.hot, 0, 1] })
}
/** A BLOW'S FLASH, REAL: a soft warm-white flare with its own light on what stands round it, FULL ON ITS OWN FRAME (age 0) and in the picture on
 *  the next (the law of two frames, ruling T48 point 6), dying over `frames` (6 if left out, never under 4). For the slingshot's crack, the wire's
 *  spark made small (`size` 0.4), the top wall's blow. `at`: the place in balls, z the height; `age`: frames since the blow; `size`: a share, 1 is
 *  about a ball and a half across; `id`: one for each flash on the list. Light alone: nothing is marked.
 *  `light`: the share of its light on what stands by (1 if left out; 0 none; up to 4): a blow that is A THING AT HIS RIM and no lift of the whole
 *  picture takes 0.3 or less (T75 d, T73 a). `level`: how bright the flare itself is (1 if left out, up to 2).
 *  `around`: THE FLASH BEHIND AND AROUND HIM, never over his glass (T67 a, hqStrike): give `at` as HIS MIDDLE (z his height plus half a ball) and
 *  `around: true`: the flare is a halo round his glass, brightest at his rim, with nothing of it over him.
 *  `wash` 0 to 1, with `around` (T108 j 5, T115 f: the halo read as a drawn circle): at 1 the halo has no edge at his rim and no white heart: it
 *  rises softly from his rim outward and dies, wide, a light behind him and not a ring. Give a larger `size` with it (1.6 and over).
 *  `clear`: the balls that stand at the blow, two at most, each a place as `ballAt` gives it: nothing of the flash lies over a ball named there,
 *  as the lens sees it; it is seen between them and round them. For a wide flash only: a small one at the meeting point would be cut away whole.
 *  `heart: true`, with `clear`: the kit's own small pale light is kept where the two balls meet. Off if left out: a scene that draws its own
 *  flare at the meeting point leaves it out, so there is one light there and never two.
 *  `clearTo`, with `clear`: how far from the middle of each ball named there the flash is kept off, in balls. Left out it is 0.52, a hair
 *  over the ball's rim (which is at 0.5); a flash whose glow must stand well off a ball takes more (0.7). Never under 0.52, never over 3.
 *  `flare: false`: THE LAMP ALONE. Nothing of the flash is drawn; its light on what stands round it is thrown as if it were (by `level`, `light`,
 *  `size`, dying the same way). For a blow whose flare the scene draws itself.
 *  `reach`: how far that light reaches, in balls (left out: three times `size`, as before). A blow that must not lift the whole picture takes 3
 *  or less.
 *  With all five left out every picture is as it was. */
export function blow(out: DrawList, a: { id: number; at: { x: number; y: number; z: number }; age: number; size?: number; frames?: number; light?: number; level?: number; around?: boolean; wash?: number; clear?: readonly Place[]; heart?: boolean; flare?: boolean; reach?: number; clearTo?: number }): void {
  // Never under four frames: the film shows the even n only, so the name's frame and the three after are two shown pictures (T48 point 6).
  const life = Math.max(4, a.frames ?? 6)
  if (a.age < 0 || a.age >= life) return
  const k = a.age / life
  const size = Math.max(0.1, a.size ?? 1)
  // Full on its own frame: the shutter's moments of that frame have an age under one, and the flare is whole through all of them.
  const level = k < 1 / life ? 1 : (1 - k) * (1 - k) / ((1 - 1 / life) * (1 - 1 / life)) * BLOW.next
  // The four later fields ride behind the old numbers and only when one of them is given: [reach in pixels or 0, 1 for no flare plus 2 for the
  // heart, then each ball's middle from the flash's place: to the right, up the page, toward the lens side of the table, in pixels].
  const more = a.clear || a.heart || a.flare === false || a.reach !== undefined ? [Math.max(0, a.reach ?? 0) * BALL, (a.flare === false ? 1 : 0) + (a.heart ? 2 : 0), ...(a.clear ?? []).slice(0, 2).flatMap((b) => [(b.x - a.at.x) * BALL, -(b.y - a.at.y) * BALL, (b.z + 0.5 - a.at.z) * BALL])] : []
  // The option `clearTo` (nothing here is written when the call leaves it out, or names no ball): the distance rides in the slot after the
  // second ball's, in pixels. With one ball named the second ball's three slots are filled with zeros and 4 is added to the flags, so the
  // maker does not take the filling for a ball.
  const named = Math.min(2, a.clear?.length ?? 0)
  if (named > 0 && a.clearTo !== undefined) {
    if (named < 2) { more[1] = (more[1] ?? 0) + 4; more.push(0, 0, 0) }
    more.push(Math.max(BLOW.clear, Math.min(3, a.clearTo)) * BALL)
  }
  out.push({ id: `pinball-fx.flare.${a.id}`, part: 'pinball-fx', kind: 'box', x: a.at.x * BALL, y: a.at.y * BALL, w: 0, h: 0, z0: a.at.z * BALL, z1: a.at.z * BALL, tone: 'light', v: [level * Math.max(0, Math.min(2, a.level ?? 1)), BLOW.wide * size * BALL * (1 + 0.25 * k), size, a.around ? BLOW.hole * BALL : 0, Math.max(0, Math.min(4, a.light ?? 1)), 0, a.around ? Math.max(0, Math.min(1, a.wash ?? 0)) : 0, ...more] })
}
// A blow's flash: half its width at size 1, in balls; how much of it stands on the frame after its own; the power of its light on what stands by
// (at 4 a pale stone wall beside it went white, as bright as his arrow: seen on houseSlam; no burst is brighter than he).
// `lift`: how far before its place it is drawn, toward the lens, in balls.
// `hole`: round him (`around`) nothing of the flare lies nearer his middle than this, in balls: his glass and a hair more.
// `clear`, `core`: round each ball named there nothing of the wide light lies nearer its middle than this, in balls (a call's `clearTo` gives
// more); the hot heart that stays where they meet is this wide, in balls.
const BLOW = { wide: 0.75, next: 0.7, light: 1, lift: 1.5, hole: 0.54, clear: 0.52, core: 0.24 }
/** DUST shaken from a lintel or a ledge by a blow, REAL: a thin fall of pale dust along a line, falling and spreading, gone in 20 frames. `from`:
 *  the line in balls (x0 to x1 across the page at y down the page, z the height it falls from); `age`: frames since the blow; `level` 0 to 2 (1 if
 *  left out; harder blows more); `id`: one for each fall on the list. Light alone: it leaves nothing behind.
 *  `puff`: A PUFF ON THE FLOOR where he lands: give x0 = x1 = his place and z the floor; it spreads low and outward and is gone in 6 frames
 *  (`frames` sets another life for either kind).
 *  `grit: true` (T112 j: "grit falling where the leaf meets the brick as he shoves"; for a fall seen small, in a low or a wide view): the same
 *  fall as GRIT: small sharp grains in the brick's own dusty colour, each with a short streak above it, falling a ball's height and
 *  in four frames and hardly drifting, a thin fall of dust behind them; each grain is gone when it has fallen `drop` balls (1.5 if left
 *  out: give the height of the ledge over the floor, or less to end it over his arrow). It falls for `frames` (8 if left out: the grains
 *  leave over the first six tenths of them). More grains at a higher level. Not for a puff. GIVE `from.y` THE WALL'S FACE, not the
 *  wall's middle: a grain inside the brick is hidden by it (SEEN: at the firehouse lintel's own y the grains showed only through the door). */
export function dust(out: DrawList, a: { id: number; from: { x0: number; x1: number; y: number; z: number }; age: number; level?: number; puff?: boolean; frames?: number; grit?: boolean; drop?: number }): void {
  const life = Math.max(3, a.frames ?? (a.puff ? DUST.puffLife : a.grit ? GRIT.life : DUST.life))
  if (a.age < 0 || a.age >= life) return
  const x0 = Math.min(a.from.x0, a.from.x1)
  const w = Math.abs(a.from.x1 - a.from.x0)
  out.push({ id: `pinball-fx.dust.${a.id}`, part: 'pinball-fx', kind: 'box', x: x0 * BALL, y: a.from.y * BALL, w: w * BALL, h: 0, z0: a.from.z * BALL, z1: a.from.z * BALL, tone: 'light', v: [a.age, Math.max(0, Math.min(2, a.level ?? 1)), w * BALL, a.id, a.puff ? 1 : 0, life, 0, 0, a.grit && !a.puff ? Math.max(0.25, a.drop ?? GRIT.drop) * BALL : 0] })
}
const DUST = { life: 20, puffLife: 6, puffs: 14 }
// A floor puff's piece: how high it is for its width; the dust's colour at a piece's middle (darker than its rim).
const PUFF = { low: 0.34, core: [0.05, 0.045, 0.04], rim: [0.4, 0.35, 0.29], fore: 0.45, strong: 1.4 }
// Grit (the sheet critic, 8:26 AM MT December 4: "small sharp grains in the brick's own dusty colour, each with a short streak downward ... a
// thin dust fall behind them"): a piece's half width and half length in pixels of the table, a grain's half length (its four sizes), its streak.
const GRIT = { wide: 30, long: 36, grain: [0.9, 1.4, 2.1, 2.9], streak: 4, drop: 1.5, life: 8 }
/** HIS FIRE IS KNOCKED OUT BY A BLOW (T114 g 3), REAL: a puff of grey smoke at his place on the blow's frame, thrown the way he is thrown,
 *  slowing, spreading and rising, gone in `frames` (12 if left out). `at`: his place on the blow's frame, in balls; `way`: the way he is thrown
 *  (any length; only its direction counts); `far`: how far the smoke's front runs, in balls (3 if left out: it leaps ahead of him and hangs, and he rolls on under it); `age`: frames since the blow;
 *  `level` 0 to 2. The caller takes his fire's level down over the blow's frame and the next (1, 0.5, then none): the smoke is where it went. */
export function snuff(out: DrawList, a: { id: number; at: Place; way: { x: number; y: number }; age: number; far?: number; level?: number; frames?: number }): void {
  const life = Math.max(4, a.frames ?? SNUFF.life)
  if (a.age < 0 || a.age >= life) return
  const l = Math.hypot(a.way.x, a.way.y) || 1
  const far = (a.far ?? SNUFF.far) * BALL
  out.push({ id: `pinball-fx.dust.snuff.${a.id}`, part: 'pinball-fx', kind: 'box', x: a.at.x * BALL, y: a.at.y * BALL, w: 0, h: 0, z0: (a.at.z + 0.5) * BALL, z1: (a.at.z + 0.5) * BALL, tone: 'light', v: [a.age, Math.max(0, Math.min(2, a.level ?? 1)), 0, a.id, 2, life, (a.way.x / l) * far, (a.way.y / l) * far] })
}
const SNUFF = { life: 12, far: 3 }
/** FIRE SQUEEZED OUT TO THE SIDES, REAL (first build): a blow comes down on him while he burns and his fire is pressed out flat along the floor to
 *  both sides, FULL ON THE BLOW'S OWN FRAME, running out and dying over 8 frames (so it is on four shown pictures; `frames` sets another life, never
 *  under 4). `at`: his place in balls, z the floor he lies on; `age`: frames since the blow; `long`: how far each side runs, in balls (1.8 if left
 *  out); `half`: how far from his middle the fire comes out, in balls (0.45: at the edge of his glass); `deg`: the line it runs along, 0 across the
 *  page, 90 down it; `level` 0 to 1; `id`: one for each squeeze on the list. Call `burn` beside it with its level taken down on the blow's frames:
 *  the fire that is squeezed out is not also standing on him. Light alone: nothing is marked. */
export function squeeze(out: DrawList, a: { id: number; at: { x: number; y: number; z: number }; age: number; long?: number; half?: number; deg?: number; level?: number; frames?: number }): void {
  const life = Math.max(4, a.frames ?? SQUEEZE.life)
  if (a.age < 0 || a.age >= life) return
  out.push({ id: `pinball-fx.squeeze.${a.id}`, part: 'pinball-fx', kind: 'box', x: a.at.x * BALL, y: a.at.y * BALL, w: 0, h: 0, z0: a.at.z * BALL, z1: a.at.z * BALL, tone: 'light', v: [a.age, Math.max(0, Math.min(1, a.level ?? 1)), (a.long ?? SQUEEZE.long) * BALL, (a.half ?? SQUEEZE.half) * BALL, ((a.deg ?? 0) * Math.PI) / 180, life] })
}
// The squeeze: its frames; how far a side runs and how far from his middle it comes out, in balls; how many pieces of flame (both sides together).
const SQUEEZE = { life: 8, long: 1.8, half: 0.45, pieces: 44 }
/** THE CROWN, REAL (first build): his coal grown to full fire with a crown of flame on the rim (shot 4.5). `k` 0 to 1 through the half second of
 *  growing: the coal's glow gives way to the whole fire and the rim of his glass goes white-gold, brightest as the fire comes whole.
 *  IT WRITES HIS FIRE ANEW: called after `burn` or `comet` on one frame, its level stands and theirs is lost. `level` 0 to 1 (default 1) takes
 *  all of it down: give the same `level` as the comet's wherever the comet's falls (T91 C 7). */
export function crown(out: DrawList, a: Fire & { k: number; level?: number }): void {
  const k = Math.max(0, Math.min(1, a.k))
  const level = Math.max(0, Math.min(1, a.level ?? 1))
  if (level <= 0) return
  if (k < CROWN.coal) { coal(out, { ...a, glow: level }); return }
  const up = (k - CROWN.coal) / (1 - CROWN.coal)
  // The fire's own burst of catching (its first 13 frames) is the crown's flare: the crown runs through it and comes out steady.
  fire(out, a, (CROWN.low + (1 - CROWN.low) * up) * level, up * CROWN.lit, 0)
  glassRing(out, { ball: a.ball, k: CROWN.rim * Math.sin(Math.PI * Math.min(1, up * 1.2)) * level })
}
// The crown: the share of its time he is still a coal; the fire's level as it takes; how bright the rim of his glass goes.
const CROWN = { coal: 0.15, low: 0.35, rim: 0.8, lit: 26 }
/** THE JET, REAL (first build): the gathered fire let go backward, 6 frames at the last flip, 4 at HQ's door: his whole fire with ONE body of flame
 *  thrown back along the way he came, longest on the jet's second frame and drawn in as it dies. `age`: frames since it let go; `frames`: how long
 *  it lasts. Outside its frames it draws nothing: call `burn` or `comet` for the fire before and after. */
export function jet(out: DrawList, a: Fire & { age: number; frames: number }): void {
  if (a.age < 0 || a.age >= a.frames) return
  const k = a.age / Math.max(1, a.frames)
  fire(out, a, 1, JET.lit, 0)
  const long = JET.long * (k < JET.peak ? 0.6 + 0.4 * (k / JET.peak) : 1 - 0.7 * ((k - JET.peak) / (1 - JET.peak)))
  put(out, mark('kitfx.body', 0, TIER_Y[0]!, 0, [1, long, BODY.wide[0] * JET.wide, BODY.wide[1], BODY.piece, Math.round(BODY.pieces * (ROUGH ? 0.5 : 1)), BODY.aside, BODY.rise, BODY.crownBack, BODY.near[0], BODY.near[1], BODY.heat, 0, ROUGH ? 0 : 1]))
}
// The jet: the most it is long, in balls; the share of its time at which it is longest; how much wider than the comet's body at the ball.
const JET = { long: 6, peak: 0.25, wide: 1.3, lit: 30 }
// THE PAY-OUT'S FOUR are the pay-out builder's (kit/fx-pay.ts, part `pinball-pay`), passed through under the same names: glass breaking
// (shards), a blow's flash at the pay-out (flash), gold light from a door or a window (goldFlood), coins (coins). Their numbers are in that file.
export { shards, flash, goldFlood, coins } from './fx-pay'
/** THE WHIRLING DOOR, REAL: A DRUM OF LIGHT round the door's post WITH A HEAD AND A TAIL (rulings T21, T30, T30 b): streaks with no wing to count,
 *  brightest at him and fading behind him round the post, never an even ring; at least as wide as his round, so that he is seen IN it. It is light
 *  alone: the door stands whole under it. Call it on every frame from doorStrike to 10 frames after doorThrow. `at`: the door's middle in balls and its floor; `ball` and
 *  `was`: his place and where he was (the head is at him, the tail lies the way he came); `turned`: how far the door has turned since doorStrike,
 *  in degrees (the tail is a fifth of the round at the strike, a third in turn 1, two thirds in turn 2, nearly closed in turn 3), or give `tail`
 *  itself, 0 to 1 of the round; `rate`: the rim's speed in balls a second (the streaks thicken with it: thin at 6, full from 30); `round`: his
 *  round's radius in balls (default 0.75); `since`: frames since doorStrike (the struck wing's edge flashes for 3 frames; leave it out for no flash); `thrown`: frames since doorThrow (from 0 on the drum is torn open and dies in 10 frames; leave it out
 *  before the throw); `way`: the way he leaves, any length (the side it is torn on). */
export function doorStreaks(out: DrawList, a: { at: { x: number; y: number; z: number }; ball?: Place; was?: Was; angle?: number; turned?: number; tail?: number; rate: number; n: number; round?: number; since?: number; thrown?: number; way?: { x: number; y: number } }): void {
  const thrown = a.thrown ?? -1
  if (thrown >= DRUM.die) return
  const thick = Math.max(0, Math.min(1, (a.rate - DRUM.rate[0]) / (DRUM.rate[1] - DRUM.rate[0])))
  const dying = thrown < 0 ? 1 : 1 - thrown / DRUM.die
  const level = (DRUM.level[0] + (DRUM.level[1] - DRUM.level[0]) * thick) * dying
  const r = ((a.round ?? 0.75) + DRUM.over) * BALL
  // In the maker's frame x runs right and y up the page. The head is where he is; the tail lies against the way he goes round.
  // Without his place (`ball` and `was`) the head lies at the door's own angle `angle`, in degrees clockwise as seen, and goes round clockwise.
  let head = -((a.angle ?? 0) * Math.PI) / 180
  let sense = -1
  if (a.ball) {
    head = Math.atan2(-(a.ball.y - a.at.y), a.ball.x - a.at.x)
    if (a.was) {
      const b = a.was(1)
      sense = Math.sin(head - Math.atan2(-(b.y - a.at.y), b.x - a.at.x)) >= 0 ? 1 : -1
    }
  }
  const tail = Math.max(0.05, Math.min(DRUM.most, a.tail ?? ((a.turned ?? a.angle ?? 0) / 360 + 0.6) / 3))
  const tearAt = a.way ? Math.atan2(-a.way.y, a.way.x) : 0
  const tear = thrown < 0 || !a.way ? 0 : Math.min(1, 0.25 + thrown / DRUM.die)
  // HIS LIGHT ON THE WING AT HIS BACK (rulings T30 b point 2 b, T30 d point 2): the wings stand 45 degrees behind him and ahead of him. The wing at
  // his back is bright along its EDGE, never its face, the whole round (it pushes him, and it flings him on the throw). The wing ahead is the one
  // he struck: its edge flashes on the strike's frames and is dark after. Light alone, as far out as the drum: no mark is left on the door.
  // Where he is, from the door's middle: nothing of this light is drawn between him and the lens (ruling T30 d).
  const hb = a.ball ? px(a.ball) : null
  const him = hb ? [hb[0] - a.at.x * BALL, -(hb[1] - a.at.y * BALL), hb[2] - a.at.z * BALL, BALL / 2] : [0, 0, 0, 0]
  if (a.ball) {
    const flash = a.since === undefined ? 0 : Math.max(0, 1 - Math.max(0, a.since) / DRUM.flash)
    const fling = thrown < 0 ? 0 : Math.max(0, 1 - thrown / 4)
    const wing = (id: string, at: number, k: number): void => {
      if (k > 0) out.push({ id: `pinball-fx.wing.${id}`, part: 'pinball-fx', kind: 'disc', x: a.at.x * BALL - r, y: a.at.y * BALL - r, w: 2 * r, h: 2 * r, z0: a.at.z * BALL, z1: a.at.z * BALL + DRUM.tall * BALL, tone: 'light', v: [k, at, DRUM.tall * BALL, r, ...him] })
    }
    wing('back', head - (sense * Math.PI) / 4, (DRUM.wing[0] + DRUM.fling * fling) * dying)
    wing('fore', head + (sense * Math.PI) / 4, (DRUM.wing[1] + DRUM.flashLevel * flash) * dying)
  }
  out.push({ id: 'pinball-fx.drum', part: 'pinball-fx', kind: 'disc', x: a.at.x * BALL - r, y: a.at.y * BALL - r, w: 2 * r, h: 2 * r, z0: a.at.z * BALL, z1: a.at.z * BALL + DRUM.tall * BALL, tone: 'light', v: [level, head, thick, tearAt, tear, DRUM.tall * BALL, sense, tail, ...him] })
}
// The drum: how far its wall stands outside his round and how tall it is, in balls; the rim's speeds between which it thickens; how bright it is
// thin and thick; how many frames it takes to die once it is torn open.
// How bright his light lies on the wing at his back and on the wing ahead; how many frames the struck wing's flash lasts.
// RULED 3:37 AM MT Dec 4 (T30 d again, sharper): nothing of light in the door is as bright as his arrow, and the drum is no wider than one and a
// half of him: its wall runs on his middle's own path (over 0), a trail of light behind him round the post; `band`: how far the flat band reaches
// inside and outside the wall, as a share of the radius; `bandHigh`: its height as a share of the drum's.
// 4:25 AM MT Dec 4 (T65 a; seen by the critic from above): the two leaves are the brightest things of the door, so the drum's rings stand under
// his light on the wing at his back (0.6): thin 0.35, thick 0.5.
// 4:40 AM MT Dec 4 (pin_s01's strip from above): the lit edges were upright pieces, a hair's width from above, and the leaf ahead was dark after
// the strike. Now a strip of light lies along each of the two leaves' top edges (`top`: its half width as a share of the radius) and both are lit
// steadily, the one at his back the stronger (wing 1 and 0.6: the back one's bar whole, the one ahead six tenths of it).
const DRUM = { over: 0, tall: 0.9, band: 0.3, bandHigh: 0.5, rate: [6, 30] as const, level: [0.35, 0.5] as const, die: 10, wing: [1, 0.6] as const, top: 0.16, flash: 3, flashLevel: 0.8, fling: 0.6, most: 0.8 }
/** HIS GLASS AS THE ONE BRIGHT THING going round in the whirling door, REAL: a bright rim on his glass, HIS OWN LIGHT thrown on what is near him
 *  (the two wings that hold him: ruling T30 b point 2 b; no mark is left on the door) and, with `was`, THE SMEAR (ruling T30 point 2): an afterimage
 *  behind the glass along his round, as long as his travel in `frames` frames (default 1); he himself is not stretched. `k` 0 to 1 (give more than
 *  his usual on doorStrike's and doorThrow's frames, so the wing he hits and the wing that flings him flash with his light). */
export function glassRing(out: DrawList, a: { ball: Place; k: number; was?: Was; frames?: number }): void {
  const k = Math.max(0, Math.min(1, a.k))
  if (k <= 0) return
  const h = px(a.ball)
  out.push({ id: 'pinball-fx.glass', part: 'pinball-fx', kind: 'ball', x: h[0], y: h[1], w: 0, h: 0, z0: h[2], z1: h[2], tone: 'light', v: [k, 0, 0, 0, BALL / 2] })
  if (!a.was) return
  const steps = Math.max(1, Math.min(4, Math.round(a.frames ?? 1)))
  for (let j = 0; j < steps; j++) {
    const p = px(a.was(j))
    const q = px(a.was(j + 1))
    out.push({ id: `pinball-fx.smear.${j}`, part: 'pinball-fx', kind: 'ball', x: p[0], y: p[1], w: 0, h: 0, z0: p[2], z1: p[2], tone: 'light', v: [k * (1 - j / steps), q[0] - p[0], -(q[1] - p[1]), q[2] - p[2], BALL / 2, j / steps, (j + 1) / steps] })
  }
}

/** A STREAK OF LIGHT FROM A PLACE UP TO HIS RIM (T123 jj 3 b), behind his glass: widest and brightest at his rim, thinning and dying toward the
 *  place, none of it over his glass or his arrow. `from`: the place it comes from, given as a place of the ball (where he lay there: the path's
 *  ballAt of that frame); `ball`: where he is now; `level` 0 to 3; `wide`: its half width at his rim in balls (0.3 if left out); `tip`: its
 *  width at the place as a share of that (0.15); `id`: one for each streak on the list. Light alone: it is added to the picture, it lights
 *  nothing and marks nothing, and with the call left out it is not there. */
export function streak(out: DrawList, a: { id?: number; from: Place; ball: Place; level: number; wide?: number; tip?: number }): void {
  const level = Math.max(0, Math.min(STREAK.most, a.level))
  if (level <= 0) return
  const h = px(a.ball)
  const f = px(a.from)
  if (Math.hypot(f[0] - h[0], f[1] - h[1], f[2] - h[2]) < BALL * 0.55) return
  out.push({ id: `pinball-fx.streak.${a.id ?? 0}`, part: 'pinball-fx', kind: 'ball', x: h[0], y: h[1], w: 0, h: 0, z0: h[2], z1: h[2], tone: 'light', v: [level, f[0] - h[0], -(f[1] - h[1]), f[2] - h[2], (a.wide ?? STREAK.wide) * BALL, Math.max(0.02, Math.min(1, a.tip ?? STREAK.tip)), BALL / 2] })
}
// The streak: the most its level is; its half width at his rim in balls; its width at the place as a share of that; how bright level 1 is.
const STREAK = { most: 3, wide: 0.3, tip: 0.15, bright: '0.6' }

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// THE MAKER of the kit's own real things (the part `pinball-fx`): the ring and the click's light, the drum of light, the bright glass and its smear.
// Each is light alone: it writes no depth, so nothing of the table is cut or covered at rest, and with its call left out it is not there.
// What changes from frame to frame comes in the shape's `v` and is set in `pose`; the maker reads no clock.
const hashed = (n: number): string => n.toFixed(1)
const LIGHT = { transparent: true, depthWrite: false, depthTest: true, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, toneMapped: false } as const
// NOTHING LIT BETWEEN HIM AND THE LENS (ruling T30 d): a piece of light that lies on the line from the lens to his glass and nearer than he is
// is not drawn. uBall: where he is in the thing's own frame, and his radius (0 = no such care).
const HIM_VERTEX = /* glsl */ `
uniform vec4 uBall;
varying vec3 vC;
varying vec3 vB;
void seeHim(vec3 c) {
  vC = c;
  vB = (modelViewMatrix * vec4(uBall.xyz, 1.0)).xyz;
}`
const HIM = /* glsl */ `
uniform vec4 uBall;
varying vec3 vC;
varying vec3 vB;
float clearOfHim() {
  if (uBall.w <= 0.0) return 1.0;
  float d = length(cross(normalize(vC), vB));
  float nearer = 1.0 - smoothstep(length(vB) - uBall.w * 0.3, length(vB) + uBall.w * 0.6, length(vC));
  return 1.0 - (1.0 - smoothstep(uBall.w * 1.0, uBall.w * 1.25, d)) * nearer;
}`
const NOISE = /* glsl */ `
float hash1(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f); return mix(mix(hash1(i), hash1(i + vec2(1.0, 0.0)), u.x), mix(hash1(i + vec2(0.0, 1.0)), hash1(i + vec2(1.0, 1.0)), u.x), u.y); }
`
// The ring: a strip along a rounded outline. Every corner of the strip knows the outline's outward way, how far it stands from the line and how much
// light it carries; the strip is pushed outward as one for the burst.
function ringObject(s: Shape): THREE.Object3D {
  const a = s.w / 2
  const b = s.h / 2
  const r = Math.max(0.01, Math.min(s.r ?? Math.min(a, b), a, b))
  const line: [number, number, number, number][] = []
  // For a flipper's streak (the click's sign): how far along the flipper a point of the line lies (0 at the pivot, 1 at the tip) and on which flank (1, -1; between them round the ends).
  const arc: [number, number][] = []
  if (kindOf(s) === 'bat') {
    // A flipper's own outline, drawn in on its moulded top: the old bat's line (two rounds and the flanks between), the pivot at the left end.
    const pts = batOutline(BAT_LINE.pivot - RING.batIn, BAT_LINE.tip - RING.batIn, BAT_LINE.reach, 14)
    pts.forEach(([x, y], i) => {
      const p = pts[(i + pts.length - 1) % pts.length]!
      const q = pts[(i + 1) % pts.length]!
      const tx = q[0] - p[0]
      const ty = q[1] - p[1]
      const l = Math.hypot(tx, ty) || 1
      line.push([x - BAT_LINE.reach / 2, y, ty / l, -tx / l])
      arc.push([Math.max(0, Math.min(1, x / BAT_LINE.reach)), Math.max(-1, Math.min(1, y / Math.max(1, x > BAT_LINE.reach / 2 ? BAT_LINE.tip - RING.batIn : BAT_LINE.pivot - RING.batIn)))])
    })
  } else {
    const corners: [number, number, number][] = [[a - r, b - r, 0], [-(a - r), b - r, 1], [-(a - r), -(b - r), 2], [a - r, -(b - r), 3]]
    const EACH = 12
    for (const [cx, cy, q] of corners) for (let i = 0; i <= EACH; i++) { const t = (q + i / EACH) * Math.PI / 2; line.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r, Math.cos(t), Math.sin(t)]) }
  }
  // How far from the line, how much light, how much of the solid core.
  const bands: [number, number, number][] = [[-9, 0, 0], [-5.5, 0.05, 0], [-3.4, 0.16, 0], [-2, 0.5, 0], [-1.2, 1, 1], [1.2, 1, 1], [2, 0.5, 0], [3.4, 0.16, 0], [5.5, 0.05, 0], [9, 0, 0]]
  const n = line.length
  const at = new Float32Array(n * (bands.length + 2) * 3)
  const way = new Float32Array(n * (bands.length + 2) * 4)
  const arcs = new Float32Array(n * (bands.length + 2) * 2)
  for (let k = 0; k < bands.length + 2; k++) for (let i = 0; i < n; i++) arcs.set(arc[i] ?? [0.5, 0], (k * n + i) * 2)
  const idx: number[] = []
  bands.forEach(([off, light, core], k) => {
    line.forEach(([x, y, nx, ny], i) => {
      at.set([x, y, 0.6], (k * n + i) * 3)
      way.set([nx, ny, off, light + core * 2], (k * n + i) * 4)
      if (k + 1 < bands.length) { const j = (i + 1) % n; idx.push(k * n + i, k * n + j, (k + 1) * n + i, k * n + j, (k + 1) * n + j, (k + 1) * n + i) }
    })
  })
  // A breath of the light it spills down the thing's sides, from the line down to the floor the thing stands on (faint: a glowing strip along a
  // flipper's side was read as an under-glow, not a ring; ruling T39). Its foot's height comes in `pose` (a height under 0 here is the foot).
  const base = n * bands.length
  line.forEach(([x, y, nx, ny], i) => {
    at.set([x, y, 0.6], (base + i) * 3)
    way.set([nx, ny, 1.2, 0.1], (base + i) * 4)
    at.set([x, y, -1], (base + n + i) * 3)
    way.set([nx, ny, 1.2, 0], (base + n + i) * 4)
    const j = (i + 1) % n
    idx.push(base + i, base + j, base + n + i, base + j, base + n + j, base + n + i)
  })
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(at, 3))
  geo.setAttribute('aWay', new THREE.BufferAttribute(way, 4))
  geo.setAttribute('aArc', new THREE.BufferAttribute(arcs, 2))
  geo.setIndex(idx)
  const mat = new THREE.ShaderMaterial({
    uniforms: { uLevel: { value: 1 }, uSpread: { value: 0 }, uWide: { value: 1 }, uHot: { value: 0 }, uHigh: { value: 0 }, uSoft: { value: 0 }, uTint: { value: 0 }, uStreak: { value: 0 } },
    vertexShader: /* glsl */ `
attribute vec4 aWay;
attribute vec2 aArc;
uniform float uSpread;
uniform float uWide;
uniform float uHigh;
varying vec2 vL;
varying vec2 vArc;
void main() {
  float core = step(1.5, aWay.w);
  vL = vec2(aWay.w - 2.0 * core, core);
  vArc = aArc;
  vec3 p = vec3(position.xy, position.z < 0.0 ? -uHigh : position.z) + vec3(aWay.xy * (aWay.z * uWide + uSpread), 0.0);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`,
    fragmentShader: /* glsl */ `
uniform float uLevel;
uniform float uHot;
uniform float uSoft;
uniform float uTint;
uniform float uStreak;
varying vec2 vL;
varying vec2 vArc;
void main() {
  // The form's own colours: the core of the active field's line and the light it spills.
  vec3 core = mix(vec3(1.5, 0.34, 0.045), vec3(1.9, 1.5, 0.95), uHot) * (1.0 + 0.7 * uLevel);
  // Tint 1: a lamp's warm white (a blow's flash), not the form's orange.
  vec3 spill = mix(vec3(0.74, 0.15, 0.015), vec3(0.85, 0.68, 0.42), uTint) * (0.8 + 1.6 * uLevel);
  // Soft: no line at all, the spilled light alone (the click's light is a glow on the flipper, not a second ring).
  float c = smoothstep(0.55, 0.95, vL.y) * (1.0 - uSoft);
  float l = vL.x * vL.x * (3.0 - 2.0 * vL.x);
  // A streak (uStreak 1 or -1): the line on one flank of the flipper alone, strongest at its middle and gone toward both ends: an open stroke of light, no loop.
  float st = abs(uStreak) < 0.5 ? 1.0 : smoothstep(0.8, 0.99, vArc.y * sign(uStreak)) * smoothstep(0.0, 0.35, vArc.x) * (1.0 - smoothstep(0.55, 1.0, vArc.x));
  gl_FragColor = vec4((spill * l * (1.0 - c) + core * c) * uLevel * st, c * uLevel * st);
}`,
    ...LIGHT
  })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.frustumCulled = false
  mesh.castShadow = false
  mesh.receiveShadow = false
  mesh.userData.order = 8
  mesh.renderOrder = 8
  return mesh
}
// The drum: an open wall round the post, of radius 1 and height 1, sized in `pose`. Its light is streaks that turn with the door.
function drumObject(): THREE.Object3D {
  const SEG = 96
  const at = new Float32Array((SEG + 1) * 4 * 3)
  const uv = new Float32Array((SEG + 1) * 4 * 2)
  const idx: number[] = []
  // Two sheets of one light: the wall, seen from the side, and a flat band at his middle's height, seen from above (the door's view goes almost
  // straight over the post, ruling T30 g: a wall alone would be a hair line there). The band's second number is 2 more than the wall's.
  for (let i = 0; i <= SEG; i++) {
    const t = (i / SEG) * Math.PI * 2
    for (let k = 0; k < 2; k++) {
      at.set([Math.cos(t), Math.sin(t), k], (i * 4 + k) * 3)
      uv.set([t, k], (i * 4 + k) * 2)
      const rr = 1 + DRUM.band * (k * 2 - 1)
      at.set([Math.cos(t) * rr, Math.sin(t) * rr, DRUM.bandHigh], (i * 4 + 2 + k) * 3)
      uv.set([t, 2 + k], (i * 4 + 2 + k) * 2)
    }
    if (i < SEG) idx.push(i * 4, i * 4 + 4, i * 4 + 1, i * 4 + 4, i * 4 + 5, i * 4 + 1, i * 4 + 2, i * 4 + 6, i * 4 + 3, i * 4 + 6, i * 4 + 7, i * 4 + 3)
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(at, 3))
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  geo.setIndex(idx)
  const mat = new THREE.ShaderMaterial({
    uniforms: { uLevel: { value: 1 }, uHead: { value: new THREE.Vector3(0, 1, 0.3) }, uThick: { value: 0 }, uTear: { value: new THREE.Vector2(0, 0) }, uBall: { value: new THREE.Vector4() } },
    vertexShader: /* glsl */ `
varying vec2 vUv;
varying float vFace;
${HIM_VERTEX}
void main() {
  float lying = step(1.5, uv.y);
  vUv = vec2(uv.x, uv.y - 2.0 * lying);
  vec4 c = modelViewMatrix * vec4(position, 1.0);
  seeHim(c.xyz);
  // How squarely this piece of the wall faces the lens: its rims, seen edge on, are where the light gathers.
  vec3 nrm = normalize((modelViewMatrix * vec4(mix(vec3(position.xy, 0.0), vec3(0.0, 0.0, 1.0), lying), 0.0)).xyz);
  vFace = abs(dot(nrm, normalize(-c.xyz)));
  gl_Position = projectionMatrix * c;
}`,
    fragmentShader: /* glsl */ `
uniform float uLevel;
uniform vec3 uHead;
uniform float uThick;
uniform vec2 uTear;
varying vec2 vUv;
varying float vFace;
${NOISE}
${HIM}
void main() {
  // How far behind him this piece of the wall lies, in rounds: 0 at him, growing against the way he goes.
  float g = fract((uHead.x - vUv.x) * uHead.y / 6.2831853);
  float a = g * 6.2831853;
  float y = vUv.y;
  // Streaks: lines of light that lie round the drum, each at its own height, long round the turn; they are what is left of the wings.
  float lines = noise(vec2(a * 0.9, y * 46.0)) * 0.65 + noise(vec2(a * 2.3 + 7.0, y * 19.0)) * 0.35;
  float streak = smoothstep(0.62 - 0.3 * uThick, 0.9 - 0.15 * uThick, lines);
  // A head and a tail, never an even ring: brightest at him, dying behind him round the post; a short soft lead ahead of him so the head has no edge.
  float body = max(pow(max(0.0, 1.0 - g / uHead.z), 1.2), 1.0 - smoothstep(0.0, 0.05, 1.0 - g));
  float ends = smoothstep(0.0, 0.12, y) * (1.0 - smoothstep(0.8, 1.0, y));
  // Torn open on the side he leaves by: a ragged gap that widens.
  float d = abs(mod(vUv.x - uTear.x + 3.14159265, 6.2831853) - 3.14159265);
  float open = uTear.y <= 0.0 ? 1.0 : smoothstep(uTear.y * 2.2, uTear.y * 2.2 + 0.5, d + (noise(vec2(y * 9.0, uHead.x * 3.0)) - 0.5) * 0.7);
  float rim = 1.0 + 0.6 * pow(1.0 - vFace, 3.0);
  float l = (streak * 0.75 + 0.35) * body * ends * open * rim * uLevel * (gl_FrontFacing ? 0.5 : 1.0) * clearOfHim();
  // The lobby's own gold light, white where it is thickest.
  vec3 rgb = mix(vec3(1.25, 0.95, 0.5), vec3(1.3, 1.1, 0.75), streak * uThick) * l;
  gl_FragColor = vec4(rgb, 0.1 * l);
}`,
    ...LIGHT
  })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.frustumCulled = false
  mesh.castShadow = false
  mesh.receiveShadow = false
  mesh.userData.order = 8
  mesh.renderOrder = 8
  return mesh
}
// A wing lit by him: the outline of an upright sheet from the post out to the drum: a line of light up its outer edge and along its top.
function wingObject(): THREE.Object3D {
  const geo = new THREE.BufferGeometry()
  // The wing's upright face (y 0) and a narrow strip lying along its TOP EDGE (y -1 to 1 across it), so that the lit edge is seen from above too
  // (T65 a: from above an upright piece is a hair's width).
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0.12, -1, 1, 1, -1, 1, 1, 1, 1, 0.12, 1, 1]), 3))
  geo.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7])
  const mat = new THREE.ShaderMaterial({
    uniforms: { uLevel: { value: 1 }, uAt: { value: new THREE.Vector3(0, 1, 1) }, uBall: { value: new THREE.Vector4() } },
    vertexShader: /* glsl */ `
uniform vec3 uAt;
varying vec2 vUv;
varying float vSide;
${HIM_VERTEX}
void main() {
  vUv = position.xz;
  vSide = position.y;
  vec3 p = vec3(cos(uAt.x) * position.x * uAt.y, sin(uAt.x) * position.x * uAt.y, position.z * uAt.z);
  p.xy += vec2(-sin(uAt.x), cos(uAt.x)) * position.y * ${DRUM.top} * uAt.y;
  vec4 c = modelViewMatrix * vec4(p, 1.0);
  seeHim(c.xyz);
  gl_Position = projectionMatrix * c;
}`,
    fragmentShader: /* glsl */ `
uniform float uLevel;
varying vec2 vUv;
varying float vSide;
${HIM}
void main() {
  // The wing's EDGE alone, never its face: a line of light up its outer edge and along its top.
  // No closed outline (a lit square was read as a box of panes): the outer edge, and of the top only its outer end.
  float edge = smoothstep(0.93, 0.975, vUv.x) * (1.0 - smoothstep(0.985, 1.0, vUv.x)) + smoothstep(0.94, 0.98, vUv.y) * smoothstep(0.6, 0.95, vUv.x) * 0.7;
  // The strip along the top edge: lit along its whole length, stronger outward, soft at its two sides.
  float top = step(0.02, abs(vSide));
  edge = mix(edge, (0.7 + 0.3 * smoothstep(0.12, 0.6, vUv.x)) * (1.0 - smoothstep(0.92, 1.0, vUv.x)) * (1.0 - smoothstep(0.55, 1.0, abs(vSide))), top);
  float foot = smoothstep(0.0, 0.06, vUv.y);
  float l = min(1.0, min(1.0, edge) * foot * uLevel) * clearOfHim();
  // THE STRIP IS A MATTE BAR OF HIS WARM LIGHT (the critic, 5:06 AM MT Dec 4: the door's ribs are near white already, so light added to them is
  // not seen and breaks the rule): it covers what lies under it, so the two leaves beside him are marked by their warm colour along their whole
  // length, and where it is whole it is about 220 grey, under his arrow. The upright edge keeps its thin line, as dim.
  gl_FragColor = vec4(mix(vec3(0.84, 0.79, 0.69), vec3(0.86, 0.66, 0.3), top) * l, mix(0.12, 1.0, top) * l);
}`,
    ...LIGHT
  })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.frustumCulled = false
  mesh.castShadow = false
  mesh.receiveShadow = false
  mesh.userData.order = 8
  mesh.renderOrder = 8
  return mesh
}
// The bright glass and its smear: one piece that faces the lens, round at the ball or drawn out along the way he came.
function glassObject(): THREE.Object3D {
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3))
  geo.setIndex([0, 1, 2, 0, 2, 3])
  const mat = new THREE.ShaderMaterial({
    uniforms: { uLevel: { value: 1 }, uAxis: { value: new THREE.Vector3() }, uR: { value: BALL / 2 }, uSpan: { value: new THREE.Vector2(0, 1) } },
    vertexShader: /* glsl */ `
uniform vec3 uAxis;
uniform float uR;
varying vec2 vUv;
varying float vRound;
varying float vLong;
void main() {
  vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  vec3 ax = (modelViewMatrix * vec4(uAxis, 0.0)).xyz;
  vec3 toEye = normalize(-c.xyz);
  ax -= toEye * dot(ax, toEye);
  float len = length(ax);
  vLong = len / uR;
  vRound = step(dot(uAxis, uAxis), 0.000001);
  vec3 dir = len > 0.0001 ? ax / len : vec3(0.0, 1.0, 0.0);
  vec3 side = normalize(cross(dir, toEye)) * uR;
  vec3 smear = c.xyz + dir * len * position.y + side * position.x;
  vec3 round = c.xyz + vec3(position.x, position.y * 2.0 - 1.0, 0.0) * uR * 1.5;
  vUv = position.xy;
  gl_Position = projectionMatrix * vec4(mix(smear, round, vRound), 1.0);
}`,
    fragmentShader: /* glsl */ `
uniform float uLevel;
uniform vec2 uSpan;
varying vec2 vUv;
varying float vRound;
varying float vLong;
void main() {
  float l;
  if (vRound > 0.5) {
    // A bright rim on the glass: brightest just inside its edge, a little light spilled outside it.
    float d = length(vec2(vUv.x, vUv.y * 2.0 - 1.0)) * 1.5;
    l = smoothstep(0.86, 0.98, d) * (1.0 - smoothstep(1.0, 1.3, d)) * 0.7;
  } else {
    // The smear: as wide as the glass, brightest along its two edges (a glass ball's afterimage), dying toward where he was.
    float x = abs(vUv.x);
    float along = mix(uSpan.x, uSpan.y, vUv.y);
    l = (0.35 + 0.65 * smoothstep(0.5, 0.92, x)) * (1.0 - smoothstep(0.9, 1.0, x)) * (1.0 - along) * (1.0 - along) * 0.6;
    // The smear begins at his glass's edge and lies behind it: none of it over him or his arrow.
    if (uSpan.x <= 0.0) l *= smoothstep(1.0, 1.4, length(vec2(vUv.x, vUv.y * vLong)));
  }
  l *= uLevel;
  gl_FragColor = vec4(vec3(1.35, 1.3, 1.2) * l, 0.15 * l);
}`,
    ...LIGHT
  })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.frustumCulled = false
  mesh.castShadow = false
  mesh.receiveShadow = false
  mesh.userData.order = 9
  mesh.renderOrder = 9
  return mesh
}
// The ring on his rim: one piece that faces the lens, his glass's own size, drawn after his glass's front. Light added, nothing covered.
function rimObject(): THREE.Object3D {
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3))
  geo.setIndex([0, 1, 2, 0, 2, 3])
  const mat = new THREE.ShaderMaterial({
    uniforms: { uLevel: { value: 0 }, uR: { value: BALL / 2 }, uLift: { value: RIM.lift * BALL } },
    vertexShader: /* glsl */ `
uniform float uR;
uniform float uLift;
varying vec2 vUv;
void main() {
  vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  // Nearer the lens along the line of sight, its place and its size in the picture kept.
  float near = max(0.2, 1.0 - uLift / max(1.0, length(c.xyz)));
  c.xyz *= near;
  c.xy += position.xy * uR * near;
  vUv = position.xy;
  gl_Position = projectionMatrix * c;
}`,
    fragmentShader: /* glsl */ `
uniform float uLevel;
varying vec2 vUv;
void main() {
  float d = length(vUv);
  // It rises from well outside his arrow to his glass's edge and ends there: nothing in the middle, nothing outside his glass.
  float rise = smoothstep(${RIM.from}, ${RIM.whole}, d);
  float l = rise * rise * (1.0 - smoothstep(0.955, 1.0, d));
  vec3 col = mix(vec3(1.0, 0.42, 0.08), vec3(1.3, 1.12, 0.72), smoothstep(0.78, 0.96, d));
  gl_FragColor = vec4(col * l * uLevel * ${RIM.bright}, 0.0);
}`,
    ...LIGHT
  })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.frustumCulled = false
  mesh.castShadow = false
  mesh.receiveShadow = false
  mesh.userData.order = RIM_ORDER
  mesh.renderOrder = RIM_ORDER
  return mesh
}
// After his glass's front (the ball's own orders run from 900000 to 900004).
const RIM_ORDER = 900004.5
// The streak: one long piece that faces the lens, from his middle to the place it comes from.
function streakObject(): THREE.Object3D {
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3))
  geo.setIndex([0, 1, 2, 0, 2, 3])
  const mat = new THREE.ShaderMaterial({
    uniforms: { uLevel: { value: 0 }, uAxis: { value: new THREE.Vector3(0, 1, 0) }, uWide: { value: BALL * 0.3 }, uTip: { value: 0.15 }, uR: { value: BALL / 2 } },
    vertexShader: /* glsl */ `
uniform vec3 uAxis;
uniform float uWide;
varying vec2 vUv;
varying vec3 vC;
varying vec3 vB;
void main() {
  vec3 b = (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  vec3 e = (modelViewMatrix * vec4(uAxis, 1.0)).xyz;
  vec3 p = mix(b, e, position.y);
  vec3 side = cross(e - b, normalize(-p));
  float len = length(side);
  side = len > 0.0001 ? side / len : vec3(1.0, 0.0, 0.0);
  p += side * position.x * uWide;
  vUv = position.xy;
  vC = p;
  vB = b;
  gl_Position = projectionMatrix * vec4(p, 1.0);
}`,
    fragmentShader: /* glsl */ `
uniform float uLevel;
uniform float uTip;
uniform float uR;
varying vec2 vUv;
varying vec3 vC;
varying vec3 vB;
void main() {
  // It thins toward the place it comes from.
  float x = abs(vUv.x) / mix(1.0, uTip, vUv.y);
  float soft = 1.0 - smoothstep(0.0, 1.0, x);
  float core = 1.0 - smoothstep(0.0, 0.4, x);
  // Brightest at his rim, dying toward the place, with no hard end there.
  float along = (1.0 - 0.7 * vUv.y) * (1.0 - smoothstep(0.8, 1.0, vUv.y));
  // None of it over his glass, as the lens sees him.
  float clear = smoothstep(uR, uR * 1.15, length(cross(normalize(vC), vB)));
  vec3 col = vec3(1.0, 0.45, 0.1) * soft * soft + vec3(1.2, 1.0, 0.62) * core;
  gl_FragColor = vec4(col * along * clear * uLevel * ${STREAK.bright}, 0.0);
}`,
    ...LIGHT
  })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.frustumCulled = false
  mesh.castShadow = false
  mesh.receiveShadow = false
  mesh.userData.order = 8
  mesh.renderOrder = 8
  return mesh
}
// Dust: a handful of soft puffs that always face the lens, each with its own place on the line, its own fall and its own size.
function dustObject(): THREE.Object3D {
  const N = DUST.puffs
  const at = new Float32Array(N * 4 * 3)
  const seed = new Float32Array(N * 4 * 3)
  const idx: number[] = []
  for (let i = 0; i < N; i++) {
    const sd = [(i + chance(i, 71)) / N, chance(i, 73), chance(i, 79)]
    ;[[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, y], k) => { at.set([x!, y!, 0], (i * 4 + k) * 3); seed.set(sd, (i * 4 + k) * 3) })
    idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3)
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(at, 3))
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 3))
  geo.setIndex(idx)
  const mat = new THREE.ShaderMaterial({
    uniforms: { uAge: { value: 0 }, uLevel: { value: 1 }, uW: { value: BALL }, uLife: { value: DUST.life }, uPuff: { value: 0 }, uWay: { value: new THREE.Vector2() }, uGrit: { value: 0 } },
    vertexShader: /* glsl */ `
attribute vec3 aSeed;
uniform float uAge;
uniform float uW;
uniform float uLife;
uniform float uPuff;
uniform float uGrit;
uniform vec2 uWay;
varying vec2 vUv;
varying float vK;
varying float vHigh;
varying float vSeed;
varying float vFall;
varying float vFast;
varying float vMid;
void main() {
  float t = uAge / 60.0;
  vFast = aSeed.z;
  vMid = 9.0;
  // Each puff leaves a little after the blow, falls at its own speed and drifts out from the wall.
  float mine = max(0.0, t - aSeed.y * mix(0.06, 0.01 * uLife, step(0.5, uGrit)));
  vec3 p = vec3((aSeed.x - 0.5) * uW, -(4.0 + 46.0 * aSeed.z) * mine, -(30.0 + 70.0 * aSeed.z) * mine - 260.0 * mine * mine);
  float size = (5.0 + 12.0 * aSeed.y) * (1.0 + 4.0 * mine);
  // As grit: each piece is up to six grains (the fragment's), FALLING: a ball's height and more in four frames, faster as they go,
  // hardly drifting out from the wall.
  if (uGrit > 0.5) p = vec3((aSeed.x - 0.5) * uW, -(3.0 + 10.0 * aSeed.z) * mine, -(850.0 + 700.0 * aSeed.z) * mine - 3000.0 * mine * mine);
  vSeed = aSeed.y * 13.0 + aSeed.z * 7.0;
  if (uPuff > 0.5) {
    // A puff on the floor: out and low from the place of the blow, fast at first.
    float turn = aSeed.x * 6.2831853 + aSeed.z * 2.0;
    // STRUCK UP BY THE BLOW (T113 r): largest and brightest on the blow's own frame, lying on the floor under his foot, thrown out low to
    // both sides; on each frame after it has run a little farther out and is thinner. It does not rise to his middle.
    float far = (34.0 + 62.0 * aSeed.z) * (0.72 + 0.28 * sqrt(min(1.0, max(0.0, t) * 15.0)));
    size = (17.0 + 30.0 * aSeed.y * aSeed.y) * (1.0 + 1.5 * t);
    p = vec3(cos(turn) * far, sin(turn) * far * 0.4 - 4.0, ${PUFF.low.toFixed(2)} * size * 0.8);
    vMid = length(vec2(p.x + position.x * size, p.y * 2.5)) / 96.0;
    // Toward the lens along the floor (the way that is down the picture, laid on the table).
    vec2 fore = -vec2(modelViewMatrix[0][1], modelViewMatrix[1][1]);
    p.xy += fore / max(0.0001, length(fore)) * ${(PUFF.fore * BALL).toFixed(1)};
  }
  if (uPuff > 1.5) {
    // Smoke knocked off him by a blow: thrown the way he is thrown (uWay, in pixels: how far its front has gone when it has stopped), fast at
    // first and slowing, spreading a little to both sides and rising.
    float gone = 1.0 - exp(-t * 22.0);
    vec2 across = vec2(-uWay.y, uWay.x);
    p = vec3(uWay * (0.25 + 0.75 * aSeed.z) * gone + across * (aSeed.x - 0.5) * (0.25 + 0.5 * gone), 10.0 + (30.0 + 260.0 * aSeed.y) * t);
    size = (13.0 + 13.0 * aSeed.y) * (1.0 + 7.0 * t);
  }
  // A puff on the floor (uPuff 1, not the smoke) is a low piece: wider than it is high.
  float low = uPuff > 0.5 && uPuff < 1.5 ? ${PUFF.low.toFixed(2)} : 1.0;
  vec4 c = modelViewMatrix * vec4(p, 1.0);
  vec3 zv = (modelViewMatrix * vec4(0.0, 0.0, 1.0, 0.0)).xyz;
  // A piece of grit is laid along the fall as the lens sees it (the table's upright), ${GRIT.wide} pixels to each side and ${GRIT.long} up and down.
  vec2 fallDir = normalize(zv.xy + vec2(0.0, 0.0001));
  if (uGrit > 0.5) c.xy += position.x * ${GRIT.wide.toFixed(1)} * vec2(fallDir.y, -fallDir.x) + position.y * ${GRIT.long.toFixed(1)} * fallDir;
  else c.xy += position.xy * size * vec2(1.0, low);
  // How high over the place it was given (a puff's floor) this corner of the piece stands, in pixels: a puff fades to nothing before the floor.
  vHigh = uPuff > 0.5 ? p.z + dot(zv, vec3(position.xy * size * vec2(1.0, low), 0.0)) / dot(zv, zv) : 999.0;
  vUv = position.xy;
  vK = clamp(uAge / uLife, 0.0, 1.0) * step(0.0001, mix(mine, 1.0, uPuff));
  // The first grains leave on the blow's own frame, the last when six tenths of its frames have gone: it falls through all of them.
  if (uGrit > 0.5) vK = step(aSeed.y * 0.01 * uLife, t) * max(0.001, clamp(uAge / uLife, 0.0, 1.0));
  // How far this corner of a piece of grit has fallen from the place it was shaken from, in pixels: no grain is drawn above that place
  // and each is gone when it has fallen as far as it was given (uGrit): it does not fall through the floor, or onto him.
  vFall = -p.z - position.y * ${GRIT.long.toFixed(1)};
  gl_Position = projectionMatrix * c;
}`,
    fragmentShader: /* glsl */ `
uniform float uLevel;
uniform float uPuff;
uniform float uGrit;
varying vec2 vUv;
varying float vK;
varying float vHigh;
varying float vSeed;
varying float vFall;
varying float vFast;
varying float vMid;
void main() {
  float d = length(vUv);
  // A puff on the floor is DUST, not a pool of light: each piece has its own ragged, lobed rim and its own strength, and is darker at
  // its middle than at its rim.
  float lone = uPuff > 0.5 && uPuff < 1.5 ? 1.0 : 0.0;
  float th = atan(vUv.y, vUv.x);
  float core = lone * (1.0 - smoothstep(0.3, 0.95, vMid));
  d *= 1.0 + lone * (0.28 * sin(3.0 * th + vSeed) + 0.16 * sin(7.0 * th + vSeed * 2.3));
  // A puff on the floor is there on its own frame (no fade in) and paler than the fall from a ledge: it lies on a dark floor.
  float a = (1.0 - smoothstep(0.15, 1.0, d)) * mix(smoothstep(0.0, 0.08, vK), 1.0, uPuff) * (1.0 - vK) * mix(1.0, 1.0 - vK, step(0.5, uPuff) * (1.0 - step(1.5, uPuff))) * uLevel * smoothstep(0.0, uPuff > 0.5 && uPuff < 1.5 ? 10.0 : 14.0, vHigh);
  a *= mix(1.0, (0.55 + 0.9 * fract(vSeed * 0.37)) * ${PUFF.strong.toFixed(2)}, lone);
  // Smoke (uPuff 2) is grey and covers what lies behind it more than dust does.
  if (uPuff > 1.5) { gl_FragColor = vec4(vec3(0.36, 0.35, 0.34) * a * 0.9, 0.75 * a); return; }
  // Grit is brick-warm and covers what lies behind it: it reads small, on a pale wall as on a dark one.
  if (uGrit > 0.5) {
    // Twenty-eight places on the piece (seven side by side, four high), a grain in about half of them, each at its own place and of its own size: a small sharp head in the brick's
    // own red (one in four mortar's pale grey) with a short streak above it, the way it came. A thin fall of dust behind them.
    float u = (vUv.x * 0.5 + 0.5) * 7.0;
    float w = (vUv.y * 0.5 + 0.5) * 4.0;
    float h1 = fract(sin(dot(vec2(floor(u), floor(w)) + vSeed, vec2(12.9898, 78.233))) * 43758.5453);
    float h2 = fract(h1 * 57.31);
    float h3 = fract(h1 * 113.7);
    // FOUR SIZES (most of them small, the rest middling to large chips), each longer one way than the other and TURNED its own way:
    // not a scatter of equal upright squares.
    float h4 = fract(h1 * 331.9);
    // The larger chips are mostly in the pieces that fall faster (vFast).
    h4 = h4 * 0.55 + 0.45 * vFast;
    float r = h4 < 0.45 ? ${GRIT.grain[0].toFixed(1)} : h4 < 0.68 ? ${GRIT.grain[1].toFixed(1)} : h4 < 0.86 ? ${GRIT.grain[2].toFixed(1)} : ${GRIT.grain[3].toFixed(1)};
    float dx = (fract(u) - (0.3 + 0.4 * h2)) * ${(GRIT.wide * 2 / 7).toFixed(2)};
    float dy = (fract(w) - (0.2 + 0.3 * h3)) * ${(GRIT.long * 2 / 4).toFixed(2)};
    // Turned between 17 and 73 degrees to one side or the other: no chip stands with an upright edge.
    float turn = (0.3 + 0.97 * fract(h1 * 719.3)) * (fract(h1 * 937.1) < 0.5 ? 1.0 : -1.0);
    vec2 q = vec2(cos(turn) * dx + sin(turn) * dy, cos(turn) * dy - sin(turn) * dx);
    // A chip is a shard, not a square: longer one way, with one corner broken off at its own slant.
    float chip = (1.0 - smoothstep(r * 0.75, r, abs(q.x))) * (1.0 - smoothstep(r * (0.3 + 0.25 * h2), r * (0.42 + 0.25 * h2), abs(q.y))) * (1.0 - smoothstep(r * 0.15, r * 0.4, q.x * (0.5 + h3) + q.y * (1.6 - h3) - r * 0.25));
    // The grain itself is whole; the streak above it is thin, fainter and dies upward.
    float streak = dy > 0.0 ? 0.4 * (1.0 - smoothstep(0.0, r + ${GRIT.streak.toFixed(1)}, dy)) * (1.0 - smoothstep(r * 0.3, r * 0.6, abs(dx))) : 0.0;
    float grain = max(chip, streak) * step(0.85 - 0.4 * uLevel, fract(h1 * 271.3));
    float fade = (1.0 - smoothstep(0.8, 1.0, vK)) * step(0.0005, vK) * min(1.0, uLevel) * step(0.0, vFall) * (1.0 - smoothstep(0.7 * uGrit, uGrit, vFall));
    float veil = (1.0 - smoothstep(0.1, 1.0, d)) * 0.16 * fade;
    float ga = grain * fade;
    gl_FragColor = vec4(mix(vec3(0.66, 0.15, 0.07), vec3(0.56, 0.43, 0.35), step(0.62, h2)) * ga + vec3(0.3, 0.2, 0.16) * veil * 0.5, min(1.0, 0.95 * ga + veil * 0.4));
    return;
  }
  if (lone > 0.5) { gl_FragColor = vec4(mix(vec3(${PUFF.rim.map((c) => c.toFixed(2)).join(', ')}), vec3(${PUFF.core.map((c) => c.toFixed(3)).join(', ')}), core) * a, min(1.0, mix(0.55, 1.0, core) * a)); return; }
  gl_FragColor = vec4(vec3(0.5, 0.45, 0.39) * a * mix(0.55, 1.7, uPuff), mix(0.3, 0.6, uPuff) * a);
}`,
    ...LIGHT
  })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.frustumCulled = false
  mesh.castShadow = false
  mesh.receiveShadow = false
  mesh.userData.order = 8
  mesh.renderOrder = 8
  return mesh
}
function squeezeObject(): THREE.Object3D {
  const N = SQUEEZE.pieces
  const at = new Float32Array(N * 4 * 3)
  const seed = new Float32Array(N * 4 * 3)
  const idx: number[] = []
  for (let i = 0; i < N; i++) {
    const sd = [(i + 0.5) / N, chance(i, 83), chance(i, 89)]
    ;[[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, y], k) => { at.set([x!, y!, 0], (i * 4 + k) * 3); seed.set(sd, (i * 4 + k) * 3) })
    idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3)
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(at, 3))
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 3))
  geo.setIndex(idx)
  const mat = new THREE.ShaderMaterial({
    uniforms: { uAge: { value: 0 }, uLevel: { value: 1 }, uLong: { value: BALL }, uHalf: { value: 0 }, uTurn: { value: 0 }, uLife: { value: SQUEEZE.life } },
    vertexShader: /* glsl */ `
attribute vec3 aSeed;
uniform float uAge;
uniform float uLong;
uniform float uHalf;
uniform float uTurn;
uniform float uLife;
varying vec2 vUv;
varying float vK;
varying float vFar;
void main() {
  float k = clamp(uAge / uLife, 0.0, 1.0);
  // Half the pieces go to each side, in a flat fan; each is already well out on the blow's own frame and runs on, slowing.
  float side = aSeed.x < 0.5 ? -1.0 : 1.0;
  float fan = (aSeed.y - 0.5) * 0.9;
  float most = uLong * (0.3 + 0.7 * aSeed.z);
  float kk = 0.4 + 0.6 * k;
  float far = most * (1.0 - (1.0 - kk) * (1.0 - kk));
  vec2 lay = vec2(side * (uHalf + cos(fan) * far), sin(fan) * far);
  float c0 = cos(uTurn);
  float s0 = sin(uTurn);
  vec3 p = vec3(lay.x * c0 + lay.y * s0, -lay.x * s0 + lay.y * c0, 7.0 + 34.0 * fract(aSeed.y * 7.0) * k);
  vFar = far / max(1.0, uLong);
  float size = (16.0 + 20.0 * fract(aSeed.z * 13.0)) * (1.35 - 0.7 * vFar) * (1.0 - 0.4 * k);
  vec4 c = modelViewMatrix * vec4(p, 1.0);
  c.xy += position.xy * size;
  vUv = position.xy;
  vK = k;
  gl_Position = projectionMatrix * c;
}`,
    fragmentShader: /* glsl */ `
uniform float uLevel;
varying vec2 vUv;
varying float vK;
varying float vFar;
void main() {
  float d = length(vUv);
  float a = (1.0 - smoothstep(0.1, 1.0, d)) * pow(1.0 - vK, 1.3) * uLevel;
  // White-gold where it comes out from under the blow, orange along its run, red at its end and as it dies.
  float heat = clamp((1.0 - vFar * 1.3) * (1.0 - vK * 0.8), 0.0, 1.0);
  vec3 col = mix(vec3(1.0, 0.2, 0.02), vec3(1.0, 0.62, 0.16), heat);
  gl_FragColor = vec4(col * a * 1.5, 0.35 * a);
}`,
    ...LIGHT
  })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.frustumCulled = false
  mesh.castShadow = false
  mesh.receiveShadow = false
  mesh.userData.order = 8
  mesh.renderOrder = 8
  return mesh
}
// A blow's flash: one soft round of warm light that faces the lens.
function flareObject(): THREE.Object3D {
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3))
  geo.setIndex([0, 1, 2, 0, 2, 3])
  const mat = new THREE.ShaderMaterial({
    uniforms: { uLevel: { value: 1 }, uR: { value: BALL }, uLift: { value: BLOW.lift * BALL }, uHole: { value: 0 }, uCoal: { value: 0 }, uWash: { value: 0 }, uBallA: { value: new THREE.Vector4() }, uBallB: { value: new THREE.Vector4() }, uClear: { value: BLOW.clear * BALL }, uCore: { value: 0 } },
    vertexShader: /* glsl */ `
uniform float uR;
uniform float uLift;
uniform vec4 uBallA;
uniform vec4 uBallB;
uniform float uClear;
varying vec2 vUv;
varying vec3 vBallA;
varying vec3 vBallB;
// Where a ball's middle falls on the flash as the lens sees it, in the flash's own half widths, and the ball's half width there.
vec3 ballOn(vec4 b, vec4 c) {
  if (b.w < 0.5) return vec3(0.0);
  vec4 q = modelViewMatrix * vec4(b.xyz, 1.0);
  float s = c.z / min(-1.0, q.z);
  return vec3((q.xy * s - c.xy) / uR, uClear * s / uR);
}
void main() {
  vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  vBallA = ballOn(uBallA, c);
  vBallB = ballOn(uBallB, c);
  // The flare stands before the thing that is struck: it is drawn nearer the lens along the line of sight (its place and its size in the picture
  // keep), so a plate, a jamb or a slingshot lifted by the blow does not hide it on the blow's own frame.
  float near = max(0.2, 1.0 - uLift / max(1.0, length(c.xyz)));
  c.xyz *= near;
  c.xy += position.xy * uR * near;
  vUv = position.xy;
  gl_Position = projectionMatrix * c;
}`,
    fragmentShader: /* glsl */ `
uniform float uLevel;
uniform float uHole;
uniform float uCoal;
uniform float uWash;
uniform float uCore;
varying vec2 vUv;
varying vec3 vBallA;
varying vec3 vBallB;
void main() {
  float d = length(vUv);
  // Round him (uHole, a share of the flare's half width): nothing of the flare lies over his glass; it is brightest at his rim and dies outward.
  // As a wash (uWash): it has no edge at his rim and no white heart there: it rises softly from his rim outward and dies, a light and not a ring.
  float mask = uHole > 0.0 ? smoothstep(uHole, uHole * (1.12 + 1.1 * uWash), d) : 1.0;
  if (uHole > 0.0) d = clamp((d - uHole) / max(0.05, 1.0 - uHole), 0.0, 1.0);
  float soft = (1.0 - smoothstep(0.0, 1.0, d)) * mask;
  float heart = (1.0 - smoothstep(0.0, 0.35, d)) * mask * (1.0 - uWash);
  // A lamp's warm white at the heart, the form's warm light round it; under his arrow's white.
  vec3 col = vec3(0.95, 0.62, 0.3) * soft * soft + vec3(0.75, 0.66, 0.5) * heart;
  // The balls that stand at the blow (clear): nothing of the flash over either, as the lens sees them.
  // The wide soft light is cut away over them; where they meet a small hot heart stays (uCore, a share of the flare's half width, well short
  // of his arrow): the blow is a point of light between two solid balls, with its light behind and round them.
  float cut = 1.0;
  if (vBallA.z > 0.0) cut *= smoothstep(vBallA.z, vBallA.z * 1.08, length(vUv - vBallA.xy));
  if (vBallB.z > 0.0) cut *= smoothstep(vBallB.z, vBallB.z * 1.08, length(vUv - vBallB.xy));
  col *= cut;
  if (vBallA.z > 0.0 && uCore > 0.0) col += (vec3(0.75, 0.66, 0.5) + 0.5 * vec3(0.95, 0.62, 0.3)) * (1.0 - smoothstep(0.35 * uCore, uCore, length(vUv))) * (1.0 - cut);
  float cover = 0.0;
  // The coal in his glass: a deep orange, hottest at its heart, no white in it.
  if (uCoal > 0.5) col = vec3(1.0, 0.36, 0.05) * soft + vec3(0.5, 0.3, 0.05) * heart;
  if (uCoal > 1.5) {
    // THE RED HEART (T79 i), drawn BETWEEN his glass's back and its front (his glass is drawn after and over everything of the kit's, so a glow
    // laid before it is seen only as a tint): a small lump in the bowl of his glass, wider than tall, red with an orange middle, solid enough to
    // stand on a pale ground. No white in it.
    float c = 1.0 - smoothstep(0.1, 1.0, length((vUv - vec2(0.0, -${EMBER.low})) * vec2(0.75, 1.0)) / ${EMBER.heart});
    float hot = min(1.0, uLevel * 1.8);
    col = (vec3(1.25, 0.16, 0.03) * c + vec3(0.3, 0.26, 0.04) * c * c * c) * hot / max(0.01, uLevel * 0.85);
    cover = 0.75 * c * hot;
  }
  if (uCoal > 2.5) {
    // HIS GLASS FULL OF THE FIRE'S GLOW (T79 d), drawn between his glass's back and its front: the whole round of his glass orange, deeper toward
    // its rim, so that his arrow stands white on it on any ground. No white in it, nothing outside his glass.
    float in0 = 1.0 - smoothstep(0.5, 1.0, length(vUv));
    // As a rim (uWash; T116 b, T117 B 4: his glass is glass, not a disc of colour): the fire's light lies along the inside of his rim (inside the share of his glass that its own front leaves open, about four fifths of it) and leaves
    // the middle of his glass clear.
    in0 = mix(in0, 0.8 * smoothstep(0.78, 0.88, length(vUv)) * (1.0 - smoothstep(0.88, 0.97, length(vUv))), uWash);
    float k = min(1.0, uLevel);
    col = mix(vec3(0.95, 0.3, 0.04), vec3(1.0, 0.5, 0.1), 1.0 - length(vUv)) * in0 * k / max(0.01, uLevel * 0.85);
    cover = 0.85 * in0 * k;
  }
  gl_FragColor = vec4(col * uLevel * 0.85, cover);
}`,
    ...LIGHT
  })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.frustumCulled = false
  mesh.castShadow = false
  mesh.receiveShadow = false
  mesh.userData.order = 8
  mesh.renderOrder = 8
  return mesh
}
// A sized burst of sparks, the kit's own: the old burst's flight (the same numbers of the blackout's sparks), fewer, less far, smaller.
function sparkObject(s: Shape): THREE.Object3D {
  const id = Math.round(s.v?.[1] ?? 0)
  const N = BLACKOUT.sparks
  const at = new Float32Array(N * 4 * 3)
  const fly = new Float32Array(N * 4 * 4)
  const more = new Float32Array(N * 4 * 2)
  const idx: number[] = []
  for (let i = 0; i < N; i++) {
    const f = [BLACKOUT.sparkLife * (0.4 + 0.6 * chance(i, id * 31 + 91)), chance(i, id * 31 + 92) * Math.PI * 2, (BLACKOUT.sparkOut[0]! + (BLACKOUT.sparkOut[1]! - BLACKOUT.sparkOut[0]!) * chance(i, id * 31 + 93)) * BALL, (BLACKOUT.sparkUp[0]! + (BLACKOUT.sparkUp[1]! - BLACKOUT.sparkUp[0]!) * chance(i, id * 31 + 94)) * BALL]
    const m = [0.6 + 0.8 * chance(i, id * 31 + 95), i]
    ;[[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, y], k) => { at.set([x!, y!, 0], (i * 4 + k) * 3); fly.set(f, (i * 4 + k) * 4); more.set(m, (i * 4 + k) * 2) })
    idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3)
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(at, 3))
  geo.setAttribute('aFly', new THREE.BufferAttribute(fly, 4))
  geo.setAttribute('aMore', new THREE.BufferAttribute(more, 2))
  geo.setIndex(idx)
  const mat = new THREE.ShaderMaterial({
    uniforms: { uAge: { value: 0 }, uQuick: { value: 0 }, uSize: { value: 1 }, uEnd: { value: 0 }, uClear: { value: 0 }, uCount: { value: N }, uFall: { value: BLACKOUT.sparkFall * BALL }, uGrain: { value: 0.05 * BALL }, uColour: { value: new THREE.Vector3(BLACKOUT.sparkColour[0], BLACKOUT.sparkColour[1], BLACKOUT.sparkColour[2]) } },
    vertexShader: /* glsl */ `
attribute vec4 aFly;
attribute vec2 aMore;
uniform float uAge;
uniform float uQuick;
uniform float uSize;
uniform float uCount;
uniform float uEnd;
uniform float uClear;
uniform float uFall;
uniform float uGrain;
varying vec2 vUv;
varying float vA;
void main() {
  float life = aFly.x;
  float fresh = uQuick > 0.0 ? exp(-uAge / uQuick) : 0.0;
  float thin = uQuick > 0.0 ? 0.3 + 0.7 * fresh : 1.0;
  float lead = uQuick > 0.0 ? 0.03 : 0.0;
  float outBy = aFly.z * uSize;
  float up = aFly.w * uSize;
  vec3 p = vec3(cos(aFly.y) * (uClear + outBy * (uAge + lead)), sin(aFly.y) * (uClear + outBy * (uAge + lead)), 0.3 * ${BALL.toFixed(1)} * uSize + up * uAge - 0.5 * uFall * uAge * uAge);
  vec3 v = vec3(cos(aFly.y) * outBy, sin(aFly.y) * outBy, up - uFall * uAge) * 0.03;
  float a01 = uAge / life;
  float seen = step(aMore.y, uCount - 0.5) * step(uAge, life) * step(0.0, p.z);
  vec4 c1 = modelViewMatrix * vec4(p, 1.0);
  vec4 c0 = modelViewMatrix * vec4(p - v, 1.0);
  vec2 d = c1.xy - c0.xy;
  float l = length(d);
  vec2 dir = l > 0.0001 ? d / l : vec2(1.0, 0.0);
  float wide = uGrain * aMore.x * (1.0 + 1.2 * fresh) * (0.6 + 0.4 * uSize);
  vec4 c = mix(c0, c1, position.x * 0.5 + 0.5);
  // A spark is a streak along its way, thin across it.
  c.xy += dir * position.x * wide + vec2(-dir.y, dir.x) * position.y * wide * 0.45;
  vUv = position.xy;
  vA = (1.0 - a01 * a01) * thin * seen * (uEnd > 0.0 ? 1.0 - smoothstep(0.5 * uEnd, uEnd, uAge) : 1.0);
  gl_Position = seen > 0.5 ? projectionMatrix * c : vec4(2.0, 2.0, 2.0, 1.0);
}`,
    fragmentShader: /* glsl */ `
uniform vec3 uColour;
varying vec2 vUv;
varying float vA;
void main() {
  float a = (1.0 - smoothstep(0.2, 1.0, abs(vUv.y))) * (1.0 - smoothstep(0.5, 1.0, abs(vUv.x))) * vA;
  gl_FragColor = vec4(uColour * a, 0.0);
}`,
    ...LIGHT
  })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.frustumCulled = false
  mesh.castShadow = false
  mesh.receiveShadow = false
  mesh.userData.order = 8
  mesh.renderOrder = 8
  return mesh
}
// THE COAL'S ONE THREAD OF SMOKE (T79 i): a thin grey thread that stands up from his glass's top in the picture, wandering, torn, thinning to
// nothing; a pale core in a dark sheath, so it is seen on a dark floor and on a pale one. One flat piece that faces the lens.
function threadObject(): THREE.Object3D {
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3))
  geo.setIndex([0, 1, 2, 0, 2, 3])
  const mat = new THREE.ShaderMaterial({
    uniforms: { uLevel: { value: 1 }, uSize: { value: new THREE.Vector2(BALL, BALL) }, uTime: { value: 0 }, uAxis: { value: new THREE.Vector3(0, 0, 1) } },
    vertexShader: /* glsl */ `
uniform vec2 uSize;
uniform vec3 uAxis;
varying vec2 vUv;
varying float vSeen;
void main() {
  vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  // The thread stands along its own axis on the table (the table's upright, leaning back along his way), not up the picture.
  vec3 ax = (modelViewMatrix * vec4(uAxis, 0.0)).xyz * uSize.y;
  vec3 at = c.xyz + ax * position.y;
  vec3 side = cross(ax, at);
  float len = length(side);
  // Seen end on (a view from above), it has no length in the picture: it is given no width either, and nothing of it is drawn.
  vSeen = smoothstep(0.5, 0.8, len / max(0.00001, length(ax) * length(at)));
  at += (len > 0.00001 ? side / len : vec3(0.0)) * position.x * uSize.x;
  vUv = position.xy;
  gl_Position = projectionMatrix * vec4(at, 1.0);
}`,
    fragmentShader: /* glsl */ `
uniform float uLevel;
uniform float uTime;
varying vec2 vUv;
varying float vSeen;
void main() {
  float y = vUv.y;
  // The thread wanders more the higher it stands, and its bends climb fast enough to be seen moving from one film picture to the next.
  float bend = (sin(y * 5.0 - uTime * 9.0) * 0.3 + sin(y * 11.0 - uTime * 15.0 + 1.3) * 0.12) * y;
  // Thin (T102 e): a thread, not a curl.
  float wide = 0.05 + 0.11 * y;
  float off = abs(vUv.x - bend);
  float line = 1.0 - smoothstep(wide * 0.35, wide, off);
  // Torn along its length: thick stretches and thin ones that climb.
  float torn = 0.6 + 0.4 * sin(y * 17.0 - uTime * 21.0) * sin(y * 7.0 - uTime * 11.0 + 0.7);
  float a = line * torn * smoothstep(0.0, 0.1, y) * (1.0 - smoothstep(0.4, 1.0, y)) * min(1.0, uLevel) * 0.5 * vSeen;
  // Grey smoke, no white in it.
  gl_FragColor = vec4(vec3(0.5, 0.49, 0.47) * a, a);
}`,
    ...LIGHT
  })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.frustumCulled = false
  mesh.castShadow = false
  mesh.receiveShadow = false
  mesh.userData.order = 8
  mesh.renderOrder = 8
  return mesh
}
const kindOf = (s: Shape): string => s.id.split('.')[1] ?? ''
const uniformsOf = (o: THREE.Object3D): Record<string, THREE.IUniform> => ((o as THREE.Mesh).material as THREE.ShaderMaterial).uniforms
const maker: PartMaker = {
  key(s: Shape): string | null {
    const kind = kindOf(s)
    if (kind === 'bat') return `bat:${s.id}`
    if (kind === 'ring' || kind === 'click') return `ring:${hashed(s.w)}:${hashed(s.h)}:${hashed(s.r ?? 0)}`
    if (kind === 'dust' && s.id.includes('.snuff.')) return `dust:${s.id}`
    if (kind === 'drum' || kind === 'glass' || kind === 'smear' || kind === 'dust') return kind
    if (kind === 'squeeze' || kind === 'flare') return `${kind}:${s.id}`
    if (kind === 'spark') return `spark:${Math.round(s.v?.[1] ?? 0)}`
    if (kind === 'wing') return `wing:${s.id}`
    if (kind === 'host') return `host:${s.id}`
    if (kind === 'under') return 'under'
    if (kind === 'thread') return 'thread'
    if (kind === 'rim') return 'rim'
    if (kind === 'streak') return `streak:${s.id}`
    return null
  },
  make(s: Shape): THREE.Object3D {
    const kind = kindOf(s)
    if (kind === 'host' || kind === 'under') return new THREE.Group()
    if (kind === 'thread') return threadObject()
    if (kind === 'rim') return rimObject()
    if (kind === 'streak') return streakObject()
    return kind === 'spark' ? sparkObject(s) : kind === 'flare' ? flareObject() : kind === 'squeeze' ? squeezeObject() : kind === 'dust' ? dustObject() : kind === 'drum' ? drumObject() : kind === 'wing' ? wingObject() : kind === 'glass' || kind === 'smear' ? glassObject() : ringObject(s)
  },
  pose(o: THREE.Object3D, s: Shape, ctx: RealContext): void {
    const kind = kindOf(s)
    // A host of the kit's own fire: every shape `kitfx.*` of its tier is drawn under it (./fire.ts).
    if (kind === 'host') return poseFire(o, zone(s.id.slice(s.id.lastIndexOf('.') + 1)), ctx)
    const v = s.v ?? []
    // His light on the table under him in the air: a light alone.
    if (kind === 'under') { ctx.light({ x: s.x, y: s.y, z: s.z0, colour: [1, 0.62, 0.28], power: v[0] ?? 0, reach: v[1] ?? BALL }); return }
    const u = uniformsOf(o)
    if (kind === 'rim') {
      u.uLevel!.value = v[0] ?? 0
      u.uR!.value = v[1] ?? BALL / 2
      o.traverse((c) => { c.renderOrder = RIM_ORDER })
      return
    }
    if (kind === 'streak') {
      u.uLevel!.value = v[0] ?? 0
      ;(u.uAxis!.value as THREE.Vector3).set(v[1] ?? 0, v[2] ?? 0, v[3] ?? 0)
      u.uWide!.value = v[4] ?? BALL * 0.3
      u.uTip!.value = v[5] ?? 0.15
      u.uR!.value = v[6] ?? BALL / 2
      return
    }
    if (kind === 'thread') {
      u.uLevel!.value = v[0] ?? 0
      ;(u.uSize!.value as THREE.Vector2).set(v[1] ?? BALL, v[2] ?? BALL)
      u.uTime!.value = v[3] ?? 0
      // Its axis in the object's own space (x right, y up the page's own up, z the table's upright): upright, leaning by v[4], v[5] (page x, page y).
      ;(u.uAxis!.value as THREE.Vector3).set(v[4] ?? 0, -(v[5] ?? 0), 1)
      return
    }
    if (kind === 'ring' || kind === 'click' || kind === 'bat') {
      u.uLevel!.value = v[0] ?? 0
      u.uSpread!.value = v[1] ?? 0
      u.uWide!.value = v[2] ?? 1
      u.uHot!.value = v[3] ?? 0
      u.uHigh!.value = v[4] ?? 0
      u.uSoft!.value = v[5] ?? 0
      u.uTint!.value = v[6] ?? 0
      u.uStreak!.value = kind === 'bat' ? v[7] ?? 0 : 0
      // The click's light lies on the flipper and the floor round it for its few frames.
      if (kind === 'click' && (v[0] ?? 0) > 0) ctx.light({ x: s.x + s.w / 2, y: s.y + s.h / 2, z: s.z0 + 0.4 * BALL, colour: (v[6] ?? 0) > 0 ? [1, 0.9, 0.7] : [1, 0.72, 0.38], power: 4 * v[0]!, reach: 3 * BALL * Math.max(0.3, v[7] ?? 1) })
    } else if (kind === 'dust') {
      u.uAge!.value = v[0] ?? 0
      u.uLevel!.value = v[1] ?? 0
      u.uW!.value = v[2] ?? BALL
      u.uPuff!.value = v[4] ?? 0
      u.uLife!.value = v[5] ?? DUST.life
      ;(u.uWay!.value as THREE.Vector2).set(v[6] ?? 0, -(v[7] ?? 0))
      u.uGrit!.value = v[8] ?? 0
    } else if (kind === 'spark') {
      const age = v[0] ?? 0
      const quick = v[2] ?? 0
      const size = v[3] ?? 1
      u.uAge!.value = age
      u.uQuick!.value = quick
      u.uSize!.value = size
      u.uEnd!.value = v[4] ?? 0
      u.uClear!.value = v[5] ?? 0
      u.uCount!.value = Math.max(4, Math.round(BLACKOUT.sparks * (0.4 + 0.6 * size)))
      // The burst's own small flash on what stands by it.
      const k = Math.max(0, 1 - age / (quick > 0 ? Math.min(0.25, quick * 2) : 0.25))
      if (k > 0) ctx.light({ x: s.x, y: s.y, z: s.z0 + 0.5 * BALL, colour: [1, 0.6, 0.2], power: 2 * k * size, reach: 3 * BALL * Math.max(0.3, size) })
    } else if (kind === 'flare') {
      u.uLevel!.value = (v[8] ?? 0) % 2 >= 1 ? 0 : v[0] ?? 0
      u.uR!.value = v[1] ?? BALL
      u.uHole!.value = (v[3] ?? 0) > 0 ? Math.min(0.9, v[3]! / (v[1] ?? BALL)) : 0
      u.uCoal!.value = v[5] ?? 0
      u.uWash!.value = Math.max(0, Math.min(1, v[6] ?? 0))
      u.uCore!.value = (v[8] ?? 0) % 4 >= 2 ? BLOW.core * BALL / Math.max(1, v[1] ?? BALL) : 0
      ;(u.uBallA!.value as THREE.Vector4).set(v[9] ?? 0, v[10] ?? 0, v[11] ?? 0, v.length >= 12 ? 1 : 0)
      ;(u.uBallB!.value as THREE.Vector4).set(v[12] ?? 0, v[13] ?? 0, v[14] ?? 0, v.length >= 15 && (v[8] ?? 0) < 4 ? 1 : 0)
      // The option `clearTo`: how far the flash is kept off each ball named, written for every flare (the kit's own number when the call leaves it out).
      u.uClear!.value = (v[15] ?? 0) > 0 ? v[15]! : BLOW.clear * BALL
      // The coal's red heart is drawn after his glass's back and before its front (the ball's own orders are 900001 and 900004).
      o.traverse((c) => { c.renderOrder = (v[5] ?? 0) > 2.5 ? 900002.25 : (v[5] ?? 0) > 1.5 ? 900002.5 : 8 })
      // The heart and the glow stand BEHIND his middle, away from the lens: his arrow is a solid thing in the middle of his glass and must hide
      // them where it lies over them, never they it.
      u.uLift!.value = ((v[5] ?? 0) > 2.5 ? GLOW.lift : (v[5] ?? 0) > 1.5 ? EMBER.heartLift : (v[5] ?? 0) > 0 ? EMBER.lift : BLOW.lift) * BALL
      if ((v[0] ?? 0) > 0 && (v[4] ?? 1) > 0) ctx.light({ x: s.x, y: s.y, z: s.z0, colour: [1, 0.9, 0.7], power: BLOW.light * (v[4] ?? 1) * v[0]! * Math.min(1, 0.5 + 0.5 * (v[2] ?? 1)), reach: (v[7] ?? 0) > 0 ? v[7]! : 3 * BALL * Math.max(0.3, v[2] ?? 1) })
    } else if (kind === 'squeeze') {
      u.uAge!.value = v[0] ?? 0
      u.uLevel!.value = v[1] ?? 0
      u.uLong!.value = v[2] ?? BALL
      u.uHalf!.value = v[3] ?? 0
      u.uTurn!.value = v[4] ?? 0
      u.uLife!.value = v[5] ?? SQUEEZE.life
      // The squeezed fire's own light on the floor and on what came down on him.
      const dying = 1 - (v[0] ?? 0) / (v[5] ?? SQUEEZE.life)
      if ((v[1] ?? 0) > 0) ctx.light({ x: s.x, y: s.y, z: s.z0 + 0.3 * BALL, colour: [1, 0.6, 0.25], power: 3 * (v[1] ?? 0) * dying, reach: 3 * BALL })
    } else if (kind === 'wing') {
      u.uLevel!.value = v[0] ?? 0
      ;(u.uAt!.value as THREE.Vector3).set(v[1] ?? 0, v[3] ?? BALL, v[2] ?? BALL)
      ;(u.uBall!.value as THREE.Vector4).set(v[4] ?? 0, v[5] ?? 0, v[6] ?? 0, v[7] ?? 0)
    } else if (kind === 'drum') {
      o.scale.set(s.w / 2, s.w / 2, v[5] ?? BALL)
      u.uLevel!.value = v[0] ?? 0
      ;(u.uHead!.value as THREE.Vector3).set(v[1] ?? 0, v[6] ?? 1, v[7] ?? 0.3)
      u.uThick!.value = v[2] ?? 0
      ;(u.uTear!.value as THREE.Vector2).set(v[3] ?? 0, v[4] ?? 0)
      // He, in the drum's own frame (it is scaled to its radius and its height).
      ;(u.uBall!.value as THREE.Vector4).set((v[8] ?? 0) / (s.w / 2), (v[9] ?? 0) / (s.w / 2), (v[10] ?? 0) / (v[5] ?? BALL), v[11] ?? 0)
    } else {
      // His own light on what is near him: the wings that hold him.
      if (kind === 'glass' && (v[0] ?? 0) > 0) ctx.light({ x: s.x, y: s.y, z: s.z0, colour: [1, 0.94, 0.82], power: 1.2 * v[0]!, reach: 2 * BALL })
      u.uLevel!.value = v[0] ?? 0
      ;(u.uAxis!.value as THREE.Vector3).set(v[1] ?? 0, v[2] ?? 0, v[3] ?? 0)
      u.uR!.value = v[4] ?? BALL / 2
      ;(u.uSpan!.value as THREE.Vector2).set(v[5] ?? 0, v[6] ?? 1)
    }
  },
  drop(o: THREE.Object3D): void {
    o.traverse((c) => {
      const m = c as THREE.Mesh
      if (!m.isMesh) return
      m.geometry.dispose()
      ;(m.material as THREE.Material).dispose()
    })
  }
}
/** The scene's own real part: every shape this file pushes with the part `pinball-fx` is made here. */
export const parts: Record<string, PartMaker> = { 'pinball-fx': maker }
