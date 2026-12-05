// scratch, unread: the joined trial of the pay-out file, twenty-fourth writing: as the twenty-third, with the landing of rainLands mended, the switch off. With it on, a coin of the roof's rain that will hop and lie is at its own size from a set height over the ground down, comes out of its tumble over the last frames of its fall, touches tipped to one side and a little to the front, never face to the front, and the tip dies over the hop; above that height it is as the others; where the coins lie and the frame on which they go are as in the twenty-third writing. The kit's coins call takes four more numbers in its argument land and lists nothing new where they are not given. Thirteen switches, all off. It would replace src/scenes/pinball/kit/fx-pay.ts, md5 18d58c8ef8c55153ffe6949b6d1d0b2b. The code below is the trial's, md5 f940f449cc2f0def8752673df077faf9.
// THE BREAKING AND THE PAY-OUT of the pinball scene: glass that breaks, the flash of a blow, gold light flooding from a door, coins.
// The four names are taken from the effects kit (kit/fx.ts) with THE SAME NAMES AND THE SAME ARGUMENTS, so a sequence's cell changes one import line:
//   import * as pay from '../kit/fx-pay'
//   pay.shards(out, { id: 1, at, way, age: since(a.n, 'doorTorn') })
// Every effect is a plain function of what the caller gives it: a place, and frames counted from an event of the take. Nothing here keeps a thing from
// one frame to the next and no frame number is typed here: the caller asks the take by name (clock.ts: at, since, ramp), and the one call that reads
// the clock itself (jackpotCoins) reads it by name.
// Frames are scene frames (60 a second) and may lie between two frames. Places are in balls, as the layout and the path count them.
//
// REAL (made here by the kit's own part `pinball-pay`; nothing at rest changes, and with a call left out the thing is not there):
//   coins, jackpotCoins, goldFlood, flash, shards, columnShards.
// THE COIN is the old table's own coin (src/table/real/lights/fx.ts): the same size, the same gold, a plain disc. It carries no word, no sign and no
// number, as the old table's coin carries none.
// HE IS NOT HIDDEN: give `ball`, his place on the frame, and no coin and no shard is drawn between the lens and his glass.
import * as THREE from 'three'
import { studio } from '../../../post/studio'
import type { PartMaker, RealContext } from '../../../real/types'
import type { DrawList, Shape } from '../../../stage/types'
import { DOORS } from '../../../table/draw'
import { APRON_Y, BALL, FLIP, FLIP_REACH, floorZ, table, tierAt, TIER_Y } from '../../../table/layout'
import { at as frameOf, has, NAMES } from '../clock'
import * as SWITCHES from '../switches'
import { breakCoilLip, breakDoor, breakHqDoors, breakHqPanes } from '../switches'
import * as LATE from './lens/late'
import { take as standing } from './lens/take'
import { KIT_SWITCH } from './table-parts'

// HIS COLUMN'S PANES: the parts kit's switch. While the name is not yet in ../switches.ts it is read as ON, as the parts kit reads
// it, so that the hole and its glass never disagree; from the moment it stands there it is followed.
const breakHqColumn = (SWITCHES as Record<string, unknown>)['breakHqColumn'] !== false
// EACH FLOOR OF HIS COLUMN BREAKS ON HIS CROWN: the parts kit's switch, on the parts kit's KIT_SWITCH and read as that kit
// reads it. Off or not there: every list of this file is as it was. On: floor k of glass (1 the lowest, 4 the top) goes on the take's
// `window.(k+1)`, the frame his crown is through its foot rail, and its glass leaves at his rim and falls down past him; its coins leave as they did, when he is one floor above it, and fall at once;
// the floors' own flashes at his sides are not laid (the comet's cell draws the blow's flare at his rim).
const floorsOnCrown = (): boolean => (KIT_SWITCH as { floorsOnCrown?: boolean }).floorsOnCrown === true
// THE WAY WITH THE DOOR'S SLING: on a take that has `doorSling` he never goes into HQ: the door slings him back down the
// carpet into the drain and the tower pays behind him, seen from outside. Each of the three parts of that way is scratch behind a switch of its
// own here, OFF as committed. With a switch off its part draws nothing on such a take; on a take without `doorSling` every list of this file
// is as it was, whatever the switches say. `towerOutside`: the floors light and pay bottom to top on their own names, the whole front, and the
// roof's burst goes up from the roof. `chase`: gold is thrown out of the door with him and falls behind him down the carpet.
// `pipeShort`: the pipe's coins on the pipe of two knocks. `roofRain`: scratch, OFF as committed, and only with `towerOutside`: for a lens that
// stands at the door and does not hold the tower's upper floors, their gold comes down the front into the picture (JACKPOT.rain, below).
// `wholeFront`: scratch, OFF as committed: on such a take he stays outside the tower; with it on the break of the front's panes (3) draws
// no glass there, whatever that break's own switch says; with it off that glass flies as before. It takes the glass only: whether the
// panes themselves stand on such a take is the table kit's, and the word belongs on only where they stand.
// `rainRagged`: scratch, OFF as committed, and only with `towerOutside` and `roofRain`: the roof's rain comes ragged and is no flat band
// (JACKPOT.ragged, below): unlike in speed and out of a taller mouth, in the same frames; the same count of coins. Off: every list is as it was.
// `rainsApart`: scratch, OFF as committed, and only with `towerOutside`: no two of the tower's pays fall alike (JACKPOT.apart, below);
// each step keeps its count of coins. Off: every list is as it was.
// `rainLands`: scratch, OFF as committed, and only with `towerOutside` and `roofRain`: the roof's rain is SEEN TO LAND on the ground beside
// the door (JACKPOT.lands, below); the same coins, each as it stands until it is low over the ground, none that stays. Off: every list is as it was.
export const PAY_SWITCH = { towerOutside: false, chase: false, pipeShort: false, oneStream: false, spillLow: false, streamTail: false, noHeap: false, ownSteps: false, roofRain: false, wholeFront: false, rainRagged: false, rainsApart: false, rainLands: false }
// THE DOOR'S BOUT AND THE SAVE: a take on which the door catches him (`doorCatch`) is that way as well, with or
// without `doorSling`. `slungAt`: the frame the door sends him down the carpet for good: `doorSling`, or the last `doorHurl.k`, or the drain.
// `payCatches`: the catches of the save, every `doorCatch.k` after the first bat (`saveBat.1`): the tower pays A LITTLE on each of them and
// MORE on the last, before the floors pay in full on their own names.
const slung = (): boolean => has('doorSling') || has('doorCatch')
// THE TABLE'S LAST PICTURE: the pay-out ends on the SAME CUT as the lens, not on the pipe's name where the two differ. Where
// that cut falls is the lens file's to say: its one call for the cut if it has one, else its
// switch for the late cut, its own offset, and its switch that counts the offset from the pipe's first turn. This file types no frame and no
// offset: it reads the lens file's by name, never before the pipe's name and never after the frame before `out`. A lens file that has none of
// them (the base) leaves the end on the pipe's name, as it was. `tableEnd`: the first frame on which the table is no more in the picture.
const LENS = LATE as unknown as { LAYS?: { pipeLate?: boolean; pipeByTurn?: boolean }; PIPE_LATE?: { by?: number }; pipeCut?: (take: unknown) => number }
const tableEnd = (): number => {
  if (!has('shot5.6')) return Infinity
  const name = frameOf('shot5.6')
  const within = (f: number): number => Math.max(name, has('out') ? Math.min(f, frameOf('out') - 1) : f)
  if (typeof LENS.pipeCut === 'function') {
    const f = LENS.pipeCut(standing)
    if (Number.isFinite(f)) return within(f)
  }
  const by = LENS.LAYS?.pipeLate ? LENS.PIPE_LATE?.by : undefined
  if (typeof by !== 'number' || !(by > 0)) return name
  return within((LENS.LAYS?.pipeByTurn && has('pipeTurn1') ? frameOf('pipeTurn1') : name) + by)
}
const slungAt = (): number => {
  if (has('doorSling')) return frameOf('doorSling')
  let k = 0
  while (has(`doorHurl.${k + 1}`)) k++
  const hurl = k > 0 ? frameOf(`doorHurl.${k}`) : has('drainIn') ? frameOf('drainIn') : Infinity
  // THE DOOR'S LAST THROW (behind PAY_SWITCH.ownSteps): on a lay whose last hurl is a save and whose door flings him once more after it
  // (`doorFling.k`), he is sent down for good on the last fling before the drain, not on the last hurl.
  if (!PAY_SWITCH.ownSteps || !has('drainIn')) return hurl
  const gone = frameOf('drainIn')
  let last = k > 0 ? hurl : -Infinity
  for (const q of NAMES) if ((q.name === 'doorFling' || q.name.startsWith('doorFling.')) && q.frame < gone && q.frame > last) last = q.frame
  return Number.isFinite(last) ? last : hurl
}
const payCatches = (): number[] => {
  const list: number[] = []
  if (!has('saveBat.1')) return list
  const from = frameOf('saveBat.1')
  for (let k = 2; has(`doorCatch.${k}`); k++) if (frameOf(`doorCatch.${k}`) > from) list.push(frameOf(`doorCatch.${k}`))
  return list
}

/** A place in balls: x and y on the page, z the height (the effects kit's Place, the same shape). */
export interface Place { x: number; y: number; z: number }
/** A box of the page in balls (the effects kit's Box, the same shape): x, y its top left corner, z the height of its top face; `turn` in radians,
 *  clockwise as seen; `high`: how tall the thing stands, in balls. */
export interface Box { x: number; y: number; w: number; h: number; z: number; turn?: number; round?: number; high?: number }

const PART = 'pinball-pay'
const FPS = 60
const clampY = (y: number): number => Math.max(TIER_Y[0]!, Math.min(APRON_Y - 0.01, y))
/** The height of the board's floor under a place of the page, in balls. */
const floorAt = (y: number): number => floorZ(tierAt(clampY(y)))
const clamp01 = (u: number): number => Math.max(0, Math.min(1, u))
const mix = (a: number, b: number, u: number): number => a + (b - a) * u
// A number from 0 to 1 that hangs on a seed and a count alone: the same call draws the same picture, whatever was drawn before.
const rnd = (seed: number, i: number): number => {
  let h = Math.imul(Math.round(seed) | 0, 374761393) ^ Math.imul(i | 0, 668265263)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296
}
// A shape of this file: a point of the page with its numbers. The maker below builds it.
const mark = (id: string, at: Place, v: number[]): Shape => ({ id: `${PART}.${id}`, part: PART, kind: 'box', x: at.x * BALL, y: at.y * BALL, w: 0, h: 0, z0: at.z * BALL, z1: at.z * BALL, tone: 'light', v })
// His place as the maker wants it: against the shape's own place, in pixels, and whether it was given.
const heroOf = (at: Place, ball?: Place): number[] => (ball ? [(ball.x - at.x) * BALL, -(ball.y - at.y) * BALL, (ball.z + 0.5 - at.z) * BALL, 1] : [0, 0, 0, 0])

// THE RUN DOWN THE TABLE IS NOT HIDDEN BY THE GOLD
// : the pictures in the floor (the table's inserts) and the flippers' tops light one after another ahead of him
// as he comes down; no coin lies over one of them in the picture until he has passed it. The places are the table's own, of the floor he is on:
// each insert's middle and radius, and each flipper as `discs` discs along its body as it lies at rest. A place is kept clear whole while his
// middle is up the table from its middle, and less and less until his middle is at its far rim; `band`: over how many of its radii past its rim
// a coin grows from nothing to whole. A FLIPPER'S TOP IS KEPT CLEAR ON EVERY FRAME, passed or not
// .
const RUN = { discs: 3, band: 0.35, most: 10 }
const RUN_PLACES: { x: number; y: number; z: number; r: number; tier: number; flipper?: boolean }[] = [
  ...table.inserts.map((i) => ({ x: i.c[0], y: i.c[1], z: floorZ(i.tier), r: i.r, tier: i.tier })),
  ...table.flippers.flatMap((f) => Array.from({ length: RUN.discs }, (_, k) => {
    const along = (FLIP_REACH * (k + 0.5)) / RUN.discs, a = (FLIP.rest * Math.PI) / 180
    return { x: f.pivot[0] + (f.side === 'left' ? 1 : -1) * along * Math.cos(a), y: f.pivot[1] + along * Math.sin(a), z: floorZ(f.tier), r: FLIP.radius + FLIP.tip, tier: f.tier, flipper: true }
  }))
]
// The places kept clear on a frame, for a shape of this file: each against the shape's own place, in pixels, with its radius as it stands on the
// frame (0: not kept). `y`: his middle's place down the table, in balls.
const runFill = (off: THREE.Vector4[], s: Shape, on: boolean, y: number): void => {
  let i = 0
  if (on) {
    const tier = tierAt(y)
    for (const p of RUN_PLACES) {
      if (p.tier !== tier || i >= off.length) continue
      const k = p.flipper ? 1 : clamp01((p.y + p.r - y) / p.r)
      if (k > 0) off[i++]!.set(p.x * BALL - s.x, -(p.y * BALL - s.y), p.z * BALL - (s.z0 ?? 0), p.r * BALL * k)
    }
  }
  for (; i < off.length; i++) off[i]!.set(0, 0, 0, 0)
}
const runOff = (): { value: THREE.Vector4[] } => ({ value: Array.from({ length: RUN.most }, () => new THREE.Vector4()) })

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// COINS

// The coin: the old table's (its radius and thickness in balls; how fast it is thrown out and up, in balls a second; how it falls, bounces and spins).
// `rim`: where its raised rim begins, of its radius, and `face`: how deep its face lies, of half its thickness (a rim, no word, sign or number);
// `burst`: the frames over which a burst leaves; `life`: frames a coin is seen; `fade`: its last frames, shrinking; `grow`: frames it takes to come out.
const COIN = { r: 0.17, thick: 0.045, rim: 0.82, face: 0.5, out: [1.5, 6.5], up: [7, 13], fall: 30, bounce: 0.38, slide: 0.6, spin: 26, burst: 3, life: 84, fade: 10, grow: 3, most: 512, sink: 0.4 }
const capOf = (most: number): number => (most <= 24 ? 24 : most <= 64 ? 64 : most <= 160 ? 160 : COIN.most)

/** COINS fly from a place (the whirling door, a struck cup, HQ's windows, the roof). `id`: any whole number, one for each burst on the list at once;
 *  `at`: where they leave; `age`: frames since they burst; `count`: how many leave in the burst (8); `up`: how hard they are thrown upward against the
 *  plain burst (1).
 *  More, all optional: `way`: where they are thrown, in balls a frame (without it they leave to every side); `wide`: how wide the mouth they leave by
 *  is along the page's x, in balls (a row of windows); `flow`: coins a frame that keep coming after the burst (a fountain); `stop`: the age at which
 *  the flow ends; `floor`: the height they fall to, in balls (default: the board's floor under them); `size`: against the old table's coin (1);
 *  `ball`: his place on the frame, so that none is drawn over him; `bays`: the mouth is a row of so many windows and each coin comes out of the
 *  middle of one; `high`: how tall the mouth is, in balls; `stay`: the coins lie where they land and are not taken away (the call ends them);
 *  `spread`: how far they scatter to every side against the plain burst (1 without a way, 0.3 with one); `fan`: balls a frame by which a coin
 *  from the mouth's end is thrown to its own side, away from the mouth's middle (0 without it): a row of windows then throws its coins apart; `life`: the frames a coin is seen, where it is to be gone
 *  sooner than the old table's 84 (it shrinks out over its last frames); `clear`: so many balls to each side of the mouth's middle from which no coin
 *  leaves (his column: the coins leave beside it and, with `fan`, are thrown away from it); `keep`: his middle's place down the table, in balls,
 *  on a frame of his run down it: with it no coin lies over a picture in the floor or a flipper's top that he has not passed yet; `even`:
 *  how alike the coins are thrown along their way (none: each at 0.55 to 1.45 of it, as ever; 1: all at the way's own speed); `fade`: the frames
 *  over which a coin shrinks out at its life's end, where that is to be shorter than the old table's (never more than half its life); `sink`
 *  (with `air`): the last balls of its fall over which such a coin shrinks, where that is to be shorter than the plain one (under 1); `land`
 *  (with `air`): such a lot is seen to land. `share` of its coins fall as the others do but do not shrink away over the ground: each hops
 *  once (`hop` balls high over `over` frames, its tumble dying, grown whole), lies flat, and all that lie shrink out together over the
 *  last `shut` frames before the lot's age `end`. Where the ground is taken on a side (`rim`: balls from the lot's middle, left and
 *  right), a coin that would lie beyond it comes to lie inside it instead (`fold`: of what it is beyond) and nearer the lens (`fore`: of
 *  the same). With `own` (balls) a coin that hops is at its own size from that height over the ground down (above it, and a quarter
 *  more, as the others). With `tip` (an angle) it comes out of its tumble over the last `ease` frames of its fall and touches tipped by
 *  that angle to one side, `lean` of it to the front, never face to the front; the tip dies over the hop. The others are gone where
 *  they land, as ever. */
export function coins(out: DrawList, a: { id: number; at: Place; age: number; count?: number; up?: number; way?: { x: number; y: number; z: number }; wide?: number; flow?: number; stop?: number; floor?: number; size?: number; ball?: Place; bays?: number; high?: number; stay?: boolean; spread?: number; fan?: number; life?: number; clear?: number; keep?: number; even?: number; tip?: number; air?: boolean; fade?: number; sink?: number; land?: { hop: number; over: number; share: number; shut: number; end: number; rim?: [number, number]; fold?: number; fore?: number; tip?: number; lean?: number; ease?: number; own?: number } }): void {
  const count = Math.max(0, Math.round(a.count ?? 8))
  const life = Math.max(2, Math.min(COIN.life, a.life ?? COIN.life))
  const flow = Math.max(0, a.flow ?? 0)
  const stop = a.stop ?? Infinity
  const stay = a.stay === true
  const land = a.air === true ? a.land : undefined
  const last = Math.max(stay ? Infinity : flow > 0 ? COIN.burst + stop + life : COIN.burst + life, land ? land.end : 0)
  if (a.age < 0 || a.age >= last || count + flow <= 0) return
  const drop = Math.min(0, (a.floor ?? floorAt(a.at.y)) - a.at.z)
  const flowing = Math.min(stay ? a.age + 1 : life, Number.isFinite(stop) ? stop : life)
  const cap = capOf(count + Math.ceil(flow * flowing) + 1)
  const way = a.way
  out.push(mark(`coins.${a.id}`, a.at, [a.age, a.id, count, a.up ?? 1, way ? 1 : 0, way?.x ?? 0, way?.y ?? 0, way?.z ?? 0, a.wide ?? 0, flow, Number.isFinite(stop) ? stop : -1, drop, a.size ?? 1, cap, ...heroOf(a.at, a.ball), Math.max(0, Math.round(a.bays ?? 0)), stay ? 1 : 0, a.spread ?? (way ? 0.3 : 1), a.high ?? 0, a.fan ?? 0, life, Math.max(0, a.clear ?? 0), a.keep === undefined ? 0 : 1, a.keep ?? 0, ...(a.even === undefined ? ((a.tip ?? 0) > 0 || a.air === true || a.fade !== undefined ? [0] : []) : [Math.min(1, Math.max(0, a.even))]), ...((a.tip ?? 0) > 0 || a.air === true || a.fade !== undefined ? [a.tip ?? 0] : []), ...(a.air === true || a.fade !== undefined ? [a.air === true ? (a.sink !== undefined ? Math.min(0.99, Math.max(0.01, a.sink)) : 1) : 0] : []), ...(a.fade !== undefined || land ? [Math.max(0.5, a.fade ?? COIN.fade)] : []), ...(land ? [Math.max(0, land.hop), Math.max(1, land.over), Math.min(1, Math.max(0, land.share)), Math.max(0.5, land.shut), land.end, Math.min(1e9, land.rim?.[0] ?? 1e9), Math.min(1e9, land.rim?.[1] ?? 1e9), land.fold ?? 0, land.fore ?? 0, ...(land.tip !== undefined || land.own !== undefined ? [Math.max(0, land.tip ?? 0), land.lean ?? 0, Math.max(0.5, land.ease ?? 1), Math.max(0, land.own ?? 0)] : [])] : [])]))
}

// THE JACKPOT (shot 5.5). HQ lights in six steps, on the take's names `window.1` to `window.6`, or, where the take has not got them, as the light kit
// counts them, evenly from `windowFirst` to `windowsRoof`: the lobby at the street,
// the tower's four floors of glass, the roof. `after`: frames a floor is lit before it pays (the light is the cause); `bay`: the width of one window
// of the tower, in balls, and `inset`: the tower's glass against the house's sides, as the model builds them; for the lobby, a floor and the roof:
// how many burst out as it lights, how many a frame keep coming, how they are thrown (balls a frame) and how far they scatter.
const JACKPOT = {
  steps: 6, floors: 4, after: 2, bay: 31 / BALL, inset: 6 / BALL, roofDown: 6 / BALL,
  // HIS COLUMN: he climbs behind the middle of the front; so many balls to each side of it no coin leaves a floor (his glass's half
  // width and a coin's), and the gold in a floor's panes is open round his place from `open[0]` to `open[1]` balls from his middle.
  column: 0.5 + COIN.r + 0.1, open: [0.7, 1.25],
  // Each step gives its own coins once, few, flung outward and falling away: none keeps coming, so that no cloud stands before HQ.
  // The lobby's are as small as the tower's in the picture, and the lens is close there: so they are smaller still, fewer, flung out of the doorway
  // and gone in `life` frames, never a heap on the carpet.
  lobby: { burst: 14, flow: 0, way: { x: 0, y: 0.06, z: 0 }, up: 0.12, spread: 0.24, size: 0.45, life: 9 },
  // A floor's coins are seen `life` frames and are gone: with a floor every four frames no more than two floors' coins are in the air, so the
  // tower's face is seen through them on every frame.
  // They are flung OUTWARD AND DOWN, never up across the floors above. They are small (`size` against the old table's coin) and
  // go no faster than a third of their own width a frame, toward the lens least of all: a coin that flies at the lens is a pale disc before the
  // picture; the upper floors throw theirs hardly farther than the lower
  // (`far` in the ladder). A coin off the lens's sharp plane is drawn as a coin and a see-through twin by the draft tier's few samples of a
  // picture; with the review tier's samples it is one soft coin: nothing here doubles it.
  // THE POUR IS SEEN AT THE ROW HE IS PASSING: the coins fall slowly and go apart (`fan`), a floor lower and farther out two frames on, and are gone in `life`.
  // A FLOOR POURS: no burst; `flow` coins a frame come out of its windows for `pour` frames and FALL, thrown down (`way`), hardly to
  // the sides (`fan`), so that they are strung out down the front below him and left behind as he climbs.
  floor: { burst: 0, flow: 5, pour: 4, way: { x: 0, y: 0.03, z: -0.06 }, up: 0.04, spread: 0.12, fan: 0.1, life: 7, size: 0.8 },
  // THE RISING LADDER: every step is a blow, each larger than the one before it and the roof's the largest: step k (0 the lobby, 4
  // the top floor) has `more` times k more coins, thrown `far` times k farther, and a flash of its own, `flash`: its size step by step against
  // the plain flash, each larger than the one before (the strike's picture stays the brightest of the scene). THE FLOOR'S FLASH IS WHITE, ROUND HIM AND OPEN AT HIS PLACE
  // : it stands `held` frames, moving on by `step` of the flash's nine frames from one to the next so that the two are not alike. It
  // stands ROUND HIM (its middle where the lens sees him) and throws true light: `round` of the plain flash's on the last step, `roundLow` of that
  // on the first floor of glass, rising evenly between, and `roundLobby` of it on the lobby (the lens is closest there). NO RING OF WHITE round
  // his glass any more. THE LADDER RISES ON EVERY STEP, the lobby under the first floor (each window's picture brighter than the one before)
  // ; the frame after, the floor is gold.
  // ON HIS CROWN (the parts kit's switch floorsOnCrown) a floor's coins FALL AT ONCE: they leave as they did (on the next floor's name, from the floor under him, beside his column)
  //  and are thrown DOWN the front, `way.z` balls a frame (each floor
  // `ladder.far` harder than the one under it), a little out of it (`way.y`) and to the sides away from his column (`fan`), with no throw upward
  // and hardly scattered, each within `even` of the same speed (1: all alike), and are gone in `life` frames: none hangs by the pane it left.
  down: { way: { x: 0, y: 0.05, z: -0.155 }, up: 0, spread: 0.04, fan: 0.05, life: 6, even: 0.83 },
  // SEEN FROM OUTSIDE (the switch towerOutside): he is not in the tower, so no column is kept open and each floor pays on its
  // OWN name: `flow` coins a frame for `pour` frames out of all its windows, thrown down the front and a little out of it (`way`, balls a frame;
  // each floor `ladder.far` harder than the one under it), hardly scattered, each within `even` of the same speed, seen `life` frames: they are
  // strung down the front and out over the carpet behind him. The roof's burst leaves from the roof's edge over the front, thrown up and out
  // (`roofWay`, `roofUp`), and comes down before the tower. `flash`: a floor's two white flashes against their size on the climb: small, so
  // that the lowest floor's do not wash the sign under it.
  // A FLOOR'S COINS ARE NO ROW: each floor gives two lots, a larger and a smaller coin
  // (`sizes`, against the floor's coin), the smaller thrown slower (`slow`), both begun `lead` frames ahead and unlike in speed, so that on the
  // floor's own frame its coins stand at several heights and sizes, the first already well under its windows.
  outside: { flow: 1.8, pour: 4, way: { x: 0, y: 0.1, z: -0.24 }, up: 0.02, spread: 0.16, fan: 0.06, life: 10, even: 0.25, lead: 1.6, sizes: [1.05, 0.65], slow: 0.6, roofWay: { x: 0, y: 0.22, z: 0.1 }, roofUp: 0.6, flash: 0.45, roof: { burst: 110, spread: 1.3, fan: 0.1, clear: 0.6, flash: 0.4, flashLife: 10 } },
  // NO COIN WITHOUT A BLOW, NO HEAP OVER THE SIGN, NO WASH AFTER THE ROOF (all seen from outside only)
  // . A floor that lights while the door still holds him keeps its coins until the door sends him off
  // (`slungAt`): that blow throws them. No coin leaves a floor, or a spill, over the sign: `SIGN_CLEAR` balls to each side of the front's
  // middle are kept free (the sign's plate as the model builds it, and a coin), so they fall past the sign's two ends. The roof's burst is
  // smaller there (`roof`: its count, its scatter, `fan` balls a frame to the two sides and `clear` balls free in its middle, so that it parts
  // to the sides of the sign; its flash `flash` of the climb's and gone in `flashLife` frames): house and sign stay read after it.
  // THE SAVE'S CATCHES SHAKE COINS OUT (behind towerOutside): on each catch of `payCatches` the lowest floors of glass spill:
  // the first figure of each pair is a catch before the last (a little), the second the last catch (more). `floors`: how many floors spill,
  // from the lowest; `flow` coins a frame for `pour` frames out of each; `size` against the floor's coin; none leaves over the sign
  // (`SIGN_CLEAR`, below: the door, where he is held, lies under it); `flash`, `held`: a white blink on the spilling floor's two halves,
  // against the floor's own flash, for so many frames.
  // A SHORT SPILL ON THE CATCH'S OWN FRAMES: it pours `pour` frames and each coin is seen `life` frames, so none hangs at
  // the sign's ends between a catch and the next blow.
  spill: { floors: [1, 2], flow: [2, 3], pour: [2, 2], life: [3, 3], size: [0.8, 1], flash: [0.3, 0.42], held: 3 },
  // THE SPILL BESIDE THE DOOR (behind PAY_SWITCH.spillLow). The spill
  // out of the lowest floors stands at the sign's top corners, at the picture's edge, away from where he is caught, and on the first catch it
  // is not seen as a pay. With the switch on every catch of the save pays THE SAME FEW COINS (`count`, the same ones each time) out of the
  // sign's two LOWER corners, beside the door: a `band` balls wide at each end of the sign's plate, none under the sign; they go up and apart
  // from the door (`way`, `fan`), away from him, shrink over the last half of `life` and are drawn `seen` frames from the catch, three
  // pictures after the blink; the white blink (`flash`, against the spill's) lies on those two corners.
  spillLow: { count: 6, band: 0.3, way: { x: 0, y: 0.03, z: 0.03 }, up: 0, spread: 0.06, fan: 0.1, life: 8, seen: 7, size: 0.8, flash: 0.3 },
  // THE ROOF'S RAIN (behind PAY_SWITCH.roofRain, seen from outside only). A lens that stands at the door holds the tower's front only up
  // to the top of `seen` floors of glass; what lights above that is not in its picture. With the switch on, the gold of everything above
  // comes DOWN THE FRONT INTO THE PICTURE. A floor of glass above `seen`, and the tower's top, give the lot a floor gives (the top one
  // too, which has none otherwise), each more than the one under it by the ladder, thrown ahead by the frames its fall to that height
  // takes: on the step's own frame its first coins are in the picture. A floor's are seen there as long as a lower floor's. THE TOP'S ALONE
  // are each seen `brief` frames, fewer: they are gone in the air beside the sign, before they come to the ground beside the door. THE ROOF, on
  // `windowsRoof`, gives no burst upward and nothing that stays or keeps coming: it rains, the largest fall of all, OUT OF ONE MOUTH: the
  // roof's edge over the whole width of the front's glass (`high`: the mouth's height, in balls). Its coins are a floor's coins (`sizes`
  // against the floor's coin, one lot each, `speeds` against `way`), thrown straight down the front and hardly out (`way`, balls a frame;
  // `even`: how alike), the first of them `lead` frames under the lens's height on the roof's own frame, `pour` frames of them. What falls
  // over the sign (`flow` coins a frame in each lot) LANDS ON THE SIGN'S TOP and is gone there: none is drawn on the sign, the door or
  // him under it. What falls beside the sign's two ends (`side` coins a frame in each lot, `fan` balls a frame apart) falls on to the
  // ground beside the door and is gone where it lands. EVERY COIN IS SEEN UNTIL IT LANDS: none is taken out of the air (`life`: the most
  // frames one is seen, the longest fall's), none lies, none hops.
  rain: { seen: 3, brief: 6, lead: 2, pour: 3, flow: [10, 10, 8], side: [8, 8, 6], sizes: [1.05, 0.85, 0.65], speeds: [1.1, 1.05, 1], way: { x: 0, y: 0.04, z: -0.42 }, spread: 0.3, fan: 0.06, even: 0.8, high: 0.3, life: 10 },
  // THE ROOF'S RAIN RAGGED (behind PAY_SWITCH.rainRagged, only where the roof's rain is drawn). As it stands every coin of the rain leaves at
  // nearly one speed out of a low mouth: before the front it is one straight strip. With the switch on THE SAME COINS leave IN THE SAME
  // FRAMES, as many a frame, each thrown at its own speed: `fast` times the rain's way in the middle, `even` as the kit's coins take it
  // (0.4 is 0.73 to 1.27 of that), so that the slowest is no slower than the rain as it stands and the glass is clear no later; out of a
  // taller mouth (`high`, balls). They hang at many heights, the fast ones ahead, and no row stands. Each is seen until it lands; none
  // lies, none hops.
  ragged: { fast: 1.45, even: 0.4, high: 1 },
  // NO TWO PAYS ALIKE (behind PAY_SWITCH.rainsApart, seen from outside only). As it stands every step's coins fall the same way: two
  // columns past the sign's two ends. With the switch on each step keeps its count and falls in a shape of its own. THE FIRST FLOOR OF
  // GLASS, right over the sign, SPRINKLES: small coins (`sizes`, against the floor's coin) hop out of the windows over the sign's width (`up`,
  // against the plain burst; `way`, balls a frame; `spread`), drop on to the sign's top and are gone there (`life`: the most frames one is
  // seen; `sink`: the last balls of its fall over which it shrinks, so that it is whole until it is at the sign). THE SECOND FLOOR pours ONE COLUMN past ONE end of the sign (`side`: 1 the right, -1 the left), all its coins, large (`sizes`),
  // thrown `down` balls a frame. The third and fourth floors stay as they are: two columns. THE TOWER'S TOP throws TWO FANS: its coins
  // go apart to the two sides, up to `fan` balls a frame the further from the middle they leave, and `down` balls a frame downward.
  // The roof's rain is the roof's own (JACKPOT.rain, JACKPOT.ragged).
  apart: { sprinkle: { sizes: [0.75, 0.55], up: 0.25, way: { x: 0, y: 0.02, z: 0 }, spread: 0.25, life: 14, sink: 0.08 }, oneSide: { side: -1, sizes: [1.15, 0.95], down: 0.3 }, fans: { fan: 0.14, down: 0.26 } },
  // THE ROOF'S RAIN IS SEEN TO LAND (behind PAY_SWITCH.rainLands, only where the roof's rain is drawn). As it stands every coin of the
  // rain shrinks away over its last stretch of air and is gone where it lands: none is seen to come to the ground. With the switch on
  // EVERY COIN IS AS IT STANDS DOWN TO `own` BALLS OVER THE GROUND (and a quarter more). Of the coins that fall BESIDE the sign, on to the
  // ground beside the door, `share` are AT THEIR OWN SIZE from there down: each hops once (`hop` balls high, over `over` frames) and lies flat.
  // IT TOUCHES TIPPED, never face to the lens: over the last `ease` frames of its fall it comes out of its tumble to a tip of `tip`
  // (an angle, a fifth more or less) to one side, `lean` of it to the front; the tip dies over the hop.
  // ALL THAT LIE GO TOGETHER, on both sides of the door on one frame: `gone` frames after the roof's own frame (shrinking out over the
  // `shut` frames before it), and none is left on the frame the take names `drainIn`, where the take has one. None stays, none is added: the count is the rain's.
  // WHERE THE GROUND BESIDE THE DOOR IS TAKEN by a rail's foot (the table's rails; `reach`: how far before the front one is looked for,
  // `clear`: the balls kept from it), a coin that would lie under it lies beside it instead, on the door's side (`fold`) and nearer the
  // lens (`fore`), where it is seen. What falls over the sign lands on the sign's top and is gone there, as ever.
  lands: { hop: 0.15, over: 4, gone: 16, share: 0.34, shut: 2, reach: 1.5, clear: 0.45, fold: 0.8, fore: 1.2, tip: 0.6, lean: 0.45, ease: 2, own: 1.1 },
  ladder: { more: 0.35, far: 0.05, flash: [0.5, 0.6, 0.9, 0.98, 1.2, 1.34], held: 2, step: 1.5, round: 0.75, roundLobby: 0.12, roundLow: 0.66, side: 0.45 },
  // The roof: its burst is the largest thing the pay-out does (the largest thing in the picture after HQ), to every side and high,
  // thrown `lead` frames ahead so that it is wide on its own frame, its coins `size` against the old table's coin, with a flash that stands
  // `flashLife` frames. After it `flow` coins a frame keep coming from the roof while he goes down the table; the coins that go
  // down the table with him are streamCoins'.
  // ONE BURST, ONE MASS: the blast is over him, under the roof, and touches him not: the take throws him down and out
  // through the top of the front's glass, and no pair of fountains stands left and right of him. The burst leaves from there on its own frame: `behind` balls behind the front, `under` balls under the roof, a mouth as wide as
  // the hole in the front and `high` tall, flung THE WAY HE GOES, down and to the front (`way`, slower than he is: he leads it out), and the
  // roof's `flow` comes after it by the same way.
  roof: { burst: 240, lead: 1.8, size: 0.9, flash: 2.6, flashLife: 18, flow: 4, rise: [0.4, 0.7, 1], behind: 0.3, under: 0.35, high: 0.5, way: { x: 0, y: 0.34, z: -0.26 }, up: 0.1, spread: 2.2 },
  // The gold that stands in a floor's windows as it pays: full on the pay's own frames, then held lower to the end: a floor's panes stay gold once
  // blown.
  glare: { full: 4, fall: 6, held: 0.55 }
}
const HQ = table.models.find((m) => m.id === 'corporate.hq')
// The hole the roof's burst blows in HQ's front: so many bays wide, in the middle, on so many of the lowest floors of glass.
const PANES = { bays: 4, floors: 3 }
// The height of one floor of glass, in balls, as the model builds it.
// THE FIRST LIGHT'S NAME: `windowFirst`, or on a lay that has every step's own name and not that one, the lobby's own, `window.1`.
const firstName = (): string | null => (has('windowFirst') ? 'windowFirst' : has('window.1') ? 'window.1' : null)
const PANES_FLOOR = HQ ? (HQ.h - JACKPOT.roofDown - (DOORS.plate + DOORS.plateH)) / JACKPOT.floors : 0
/** The frame on which step `k` of HQ lights (0 the lobby, 1 to 4 the tower's floors from the lowest, 5 the tower's top under the roof), read from
 *  the take by name. The roof's burst is on `windowsRoof`: where the take puts that after `window.6` the tower's top is a blow of its own, the sixth,
 *  and the roof's the seventh; where they are one frame the roof's burst is the sixth. */
export const hqLitAt = (k: number): number => {
  // The take's own name for the step, where it has one: `window.1` (the lobby) to `window.6` (the tower's top).
  if (has(`window.${k + 1}`)) return frameOf(`window.${k + 1}`)
  const first = frameOf(firstName() ?? 'windowFirst')
  return first + ((Math.max(first, frameOf('windowsRoof')) - first) * k) / (JACKPOT.steps - 1)
}
/** THE JACKPOT'S COINS (shot 5.5), one call: HQ pays as he climbs it, from the street (`windowFirst`) to the roof (`windowsRoof`). Each step has a
 *  white flash round him on its own name, its panes turn gold after it and stay gold, and its coins leave when he is one step above it: few, from
 *  beside his column, flung outward and down, and gone. The roof bursts last and largest, gold, on `windowsRoof`; all of it until the cut into the
 *  pipe (`tableEnd`: the lens's own cut, at or after `shot5.6`). No glass flies here: the one break of HQ's front is shards({ id: 3 }).
 *  `n`: the scene's frame. `ball`: his place, if he is in the picture. `column`: his place on EVERY frame of the climb, seen or not:
 *  with it the gold in a floor's panes is open round him and each floor's white flash stands round him, open at his place. */
// The sign over HQ's doors: half its plate's width as the model builds it (the doors' and its overhang to each side) and a coin's radius.
const SIGN_CLEAR = DOORS.w / 2 + 0.2 + COIN.r
// The frames a coin thrown down at `v` balls a frame takes to fall `d` balls (none where it has not to fall).
const fallFrames = (d: number, v: number): number => {
  const g = COIN.fall / (FPS * FPS)
  return d > 0 ? (Math.sqrt(v * v + 2 * g * d) - v) / g : 0
}
export function jackpotCoins(out: DrawList, a: { n: number; ball?: Place; column?: Place }): void {
  const firstLit = firstName()
  if (!HQ || !firstLit || !has('windowsRoof')) return
  // On a take with the door's sling the tower is seen from outside, behind its switch; the climb is not laid there.
  const outside = slung()
  if (outside && !PAY_SWITCH.towerOutside) return
  const end = tableEnd()
  // EACH STEP ON ITS OWN NAME (behind PAY_SWITCH.ownSteps): on a lay that gives every floor a frame of its own on one of the door's events,
  // a step pays on its own name whether or not the door has sent him off, and a catch that is a floor's own frame has no spill beside it:
  // that floor's coins are its pay.
  const own = outside && PAY_SWITCH.ownSteps
  const lit = own ? Array.from({ length: JACKPOT.steps }, (_, k) => hqLitAt(k)) : []
  const catches = outside ? payCatches().filter((c) => !lit.some((f) => Math.floor(f) === Math.floor(c))) : []
  if (a.n < Math.min(frameOf(firstLit), ...catches) || a.n >= end) return
  const [x, y, w, h] = HQ.box
  const ground = floorZ(HQ.tier) + (HQ.base ?? 0)
  const mid = x + w / 2
  const front = y + h + 0.05
  // The tower's glass, as the model builds it: from the band over the doors to the roof, four floors, a window every bay.
  const glass0 = DOORS.plate + DOORS.plateH
  const fh = (HQ.h - JACKPOT.roofDown - glass0) / JACKPOT.floors
  const wide = w - 2 * JACKPOT.inset
  const bays = Math.max(1, Math.round(wide / JACKPOT.bay))
  const roofAt = frameOf('windowsRoof')
  const last = JACKPOT.steps - 1
  // Frames since step k turned gold: its panes are gold `after` frames after its light (the white flash stands till then).
  const pay = (k: number): number => a.n - (hqLitAt(k) + JACKPOT.after)
  // COINS LEAVE A FLOOR ONLY WHEN HE IS ONE FLOOR ABOVE IT: on the next step's name, the last step's on the roof's burst.
  // Seen from outside a step pays on its own name, and not before the door has sent him off.
  const left = (k: number): number => a.n - (own ? hqLitAt(k) : outside ? Math.max(hqLitAt(k), slungAt()) : k < last ? Math.min(hqLitAt(k + 1), roofAt) : roofAt)
  const L = JACKPOT.lobby, F = JACKPOT.floor, R = JACKPOT.roof, G = JACKPOT.glare, U = JACKPOT.ladder
  // The roof's rain (JACKPOT.rain): the height up to which the standing lens holds the front.
  const rain = outside && PAY_SWITCH.roofRain
  const N = JACKPOT.rain
  const seenTop = ground + glass0 + N.seen * fh
  const col = outside ? a.ball : a.column ?? a.ball
  // From the roof's burst he runs down the table: the gold keeps off what lights ahead of him there until he has passed it (RUN, above).
  // Seen from outside he runs down it from the door's sling.
  const keep = (outside ? a.n >= slungAt() : a.n >= roofAt) && a.ball ? { keep: a.ball.y } : {}
  // The save's catches: a spill out of the lowest floors on each, to both sides of the door, none over him.
  catches.forEach((c, i) => {
    const t = a.n - c
    if (t < 0) return
    const S = JACKPOT.spill, O = JACKPOT.outside
    if (PAY_SWITCH.spillLow) {
      const W = JACKPOT.spillLow
      const at = { x: mid, y: front, z: ground + DOORS.plate }
      if (t < W.seen) coins(out, { id: 600, at, age: t + 1, count: W.count, flow: 0, up: W.up, way: W.way, spread: W.spread, fan: W.fan, wide: 2 * (SIGN_CLEAR + W.band), high: 0.1, floor: ground, life: W.life, size: JACKPOT.floor.size * W.size, even: O.even, clear: SIGN_CLEAR, ball: a.ball })
      if (t >= S.held) return
      const him = a.ball ?? { x: at.x, y: at.y - 1, z: at.z - 0.5 }
      const U2 = JACKPOT.ladder
      for (const hand of [-1, 1]) {
        const lit = { x: at.x + hand * (SIGN_CLEAR + W.band / 2), y: at.y + 0.3, z: at.z }
        out.push(mark(`flash.spill${i}.0.${hand < 0 ? 'l' : 'r'}`, lit, [t * U2.step, 0, ...heroOf(lit, him), U2.flash[0]! * U2.side * W.flash, -1, 1, -U2.round * U2.roundLow, 1]))
      }
      return
    }
    const full = i === catches.length - 1 ? 1 : 0
    for (let k = 1; k <= Math.min(S.floors[full]!, JACKPOT.floors); k++) {
      const at = { x: mid, y: front, z: ground + glass0 + (k - 0.5) * fh }
      coins(out, { id: 600 + 10 * i + k, at, age: t + COIN.burst, count: 0, flow: S.flow[full]!, stop: S.pour[full]!, up: O.up, way: O.way, spread: O.spread, fan: O.fan, wide, bays, high: fh * 0.5, floor: ground, life: S.life[full]!, size: JACKPOT.floor.size * S.size[full]!, even: O.even, clear: SIGN_CLEAR, ball: a.ball })
      if (t >= S.held) continue
      const him = a.ball ?? { x: at.x, y: at.y - 1, z: at.z - 0.5 }
      const U2 = JACKPOT.ladder
      for (const hand of [-1, 1]) {
        const lit = { x: at.x + hand * wide * 0.25, y: at.y + 0.3, z: at.z }
        out.push(mark(`flash.spill${i}.${k}.${hand < 0 ? 'l' : 'r'}`, lit, [t * U2.step, 0, ...heroOf(lit, him), U2.flash[Math.min(k, U2.flash.length - 1)]! * U2.side * S.flash[full]!, -1, 1, -U2.round * U2.roundLow, 1]))
      }
    }
  })
  // A step's own flash, on its own name: WHITE, ROUND HIM, OPEN AT HIS PLACE, before the glass. Without his place it stands at
  // the middle of the step, where his column is.
  const stepFlash = (k: number, at: Place): void => {
    const t = a.n - hqLitAt(k)
    if (t < 0 || t >= U.held) return
    // On his crown the floors' own flashes are not laid; the lobby's and the tower top's stand.
    if (!outside && floorsOnCrown() && k >= 1 && k <= JACKPOT.floors) return
    const him = col ?? { x: at.x, y: at.y - 1, z: at.z - 0.5 }
    const size = U.flash[Math.min(k, U.flash.length - 1)]!
    const round = U.round * (k === 0 ? U.roundLobby : U.roundLow + ((1 - U.roundLow) * (k - 1)) / Math.max(1, last - 1))
    if (k === 0) {
      const mid2 = { x: him.x, y: at.y + 0.3, z: him.z + 0.5 }
      out.push(mark(`flash.step${k}`, mid2, [t * U.step, 0, ...heroOf(mid2, him), size, -1, 1, round, 1]))
      return
    }
    // A FLOOR'S FLASH LIES ON THE FLOOR'S WINDOWS, TO BOTH SIDES OF HIM, and is no ring round his glass: two white flashes, one
    // on the middle of the windows at each side of his column, each `side` of the step's size, open at his place.
    for (const hand of [-1, 1]) {
      // Seen from outside the two lie on the middles of the floor's two halves: the whole floor is lit.
      const lit = { x: at.x + hand * (outside ? wide / 2 : JACKPOT.column + wide / 2) * 0.5, y: at.y + 0.3, z: at.z }
      out.push(mark(`flash.step${k}.${hand < 0 ? 'l' : 'r'}`, lit, [t * U.step, 0, ...heroOf(lit, him), size * U.side * (outside ? JACKPOT.outside.flash : 1), -1, 1, -round, 1]))
    }
  }
  const lobby = { x: mid, y: front, z: ground + DOORS.h * 0.5 }
  stepFlash(0, lobby)
  coins(out, { id: 500, at: lobby, age: left(0), count: L.burst, flow: L.flow, up: L.up, way: L.way, spread: L.spread, wide: DOORS.w * 0.8, high: DOORS.h * 0.5, floor: ground, size: L.size, life: L.life, ball: a.ball, ...keep })
  const step = (k: number, id: number, at: Place, high: number): void => {
    const far = 1 + U.far * k
    stepFlash(k, at)
    // The pour begins on the frame the floor pays (the kit's flow begins a burst's frames after a call's age 0).
    // THE TOP FLOOR AND THE TOWER'S TOP GIVE NO LOT OF THEIR OWN: theirs would stand at the roof's corners on the frame before
    // the roof's burst and read as the burst begun early; their coins are the roof's. None of a floor's is left on the roof's burst.
    if (outside) {
      // Every floor of glass pays out of all its windows, on its own name; the tower's top gives no lot of its own (its coins are the roof's).
      // NO HEAP UNDER A COLUMN THAT STILL STANDS (behind
      // PAY_SWITCH.noHeap): a floor's coin is seen in the air alone; it shrinks over its last `COIN.sink` balls above the ground and is gone
      // where it lands, so the columns fall to the two sides of the door and nothing of them lies there.
      if (left(k) < 0 || (k > JACKPOT.floors && !rain)) return
      const O = JACKPOT.outside
      // No two pays alike (JACKPOT.apart): the first floor sprinkles on to the sign's top, the second pours one column, the top throws two fans.
      const A = PAY_SWITCH.rainsApart ? JACKPOT.apart : null
      const fans = A && k > JACKPOT.floors ? A.fans : null
      O.sizes.forEach((size, lot) => {
        const go = lot === 0 ? 1 : O.slow
        const lotOf = { id: id + 20 * lot, count: 0, flow: O.flow * (1 + U.more * k), stop: O.pour + O.lead, high, even: O.even, ball: a.ball, ...keep }
        if (A && k === 1) {
          const W = A.sprinkle
          const over = 2 * SIGN_CLEAR
          coins(out, { ...lotOf, at, age: left(k) + COIN.burst + O.lead, up: W.up, way: { x: W.way.x, y: W.way.y * go, z: W.way.z }, spread: W.spread, wide: over, bays: Math.max(1, Math.round((bays * over) / wide)), floor: ground + glass0, life: W.life, size: F.size * (W.sizes[lot] ?? size), air: true, sink: W.sink })
          return
        }
        if (A && k === 2) {
          const W = A.oneSide
          const slot = wide / 2 - SIGN_CLEAR
          coins(out, { ...lotOf, at: { x: at.x + W.side * (SIGN_CLEAR + slot / 2), y: at.y, z: at.z }, age: left(k) + COIN.burst + O.lead, up: O.up, way: { x: O.way.x, y: O.way.y * go, z: -W.down * go }, spread: O.spread, fan: O.fan, wide: slot, floor: ground, life: O.life, size: F.size * (W.sizes[lot] ?? size), ...(PAY_SWITCH.noHeap ? { air: true } : {}) })
          return
        }
        // With the roof's rain a step above the lens's picture is thrown ahead by its fall to it (none for a step the lens holds).
        const ahead = rain ? fallFrames(at.z - seenTop, (fans ? fans.down : -O.way.z * far) * go) : 0
        coins(out, { id: id + 20 * lot, at, age: left(k) + COIN.burst + O.lead + ahead, count: 0, flow: O.flow * (1 + U.more * k), stop: O.pour + O.lead, up: O.up, way: { x: O.way.x, y: O.way.y * go, z: (fans ? -fans.down : O.way.z * far) * go }, spread: O.spread, fan: fans ? fans.fan : O.fan, wide, bays, high, floor: ground, life: (ahead > 0 && k > JACKPOT.floors ? N.brief : O.life) + ahead, size: F.size * size, even: O.even, clear: SIGN_CLEAR, ball: a.ball, ...keep, ...(PAY_SWITCH.noHeap ? { air: true } : {}) })
      })
      return
    }
    if (left(k) < 0 || a.n >= roofAt || k >= JACKPOT.floors) return
    // THE FRAME BEFORE THE ROOF'S BURST IS CLEAR OF THE FLOORS' COINS: a floor that leaves late pours shorter, the same count,
    // and its coins are gone sooner, so that the last of them is out two frames before the burst and nothing of them reads as the burst begun.
    const room = roofAt - 1 - (a.n - left(k))
    const pour = Math.min(F.pour, Math.max(1, room - 3))
    const short = (life: number): number => Math.min(life, Math.max(2, room - pour))
    if (floorsOnCrown()) {
      const D = JACKPOT.down
      coins(out, { id, at, age: left(k) + COIN.burst, count: Math.round(F.burst * (1 + U.more * k)), flow: (F.flow * (1 + U.more * k) * F.pour) / pour, stop: pour, up: D.up, way: { x: D.way.x, y: D.way.y, z: D.way.z * far }, spread: D.spread, fan: D.fan, wide, bays, high, floor: ground, life: short(D.life), size: F.size, clear: JACKPOT.column, even: D.even, ball: a.ball, ...keep })
      return
    }
    coins(out, { id, at, age: left(k) + COIN.burst, count: Math.round(F.burst * (1 + U.more * k)), flow: (F.flow * (1 + U.more * k) * F.pour) / pour, stop: pour, up: F.up * far, way: { x: F.way.x, y: F.way.y * far, z: F.way.z * far }, spread: F.spread * far, fan: F.fan * far, wide, bays, high, floor: ground, life: short(F.life), size: F.size, clear: JACKPOT.column, ball: a.ball, ...keep })
  }
  for (let k = 1; k <= JACKPOT.floors; k++) {
    const at = { x: mid, y: front, z: ground + glass0 + (k - 0.5) * fh }
    const t = pay(k)
    step(k, 500 + k, at, fh * 0.5)
    // The gold in that floor's windows, open round him while he is before it.
    if (t >= 0) out.push(mark(`band.${k}`, at, [t < G.full ? 1 : Math.max(G.held, 1 - ((1 - G.held) * (t - G.full)) / G.fall), wide * BALL, fh * BALL, bays, k, ...heroOf(at, col), !outside && a.n >= roofAt ? (PANES.bays * JACKPOT.bay * BALL) / 2 : 0]))
  }
  // The tower's top, under the roof: the sixth blow, larger than the top floor's, out of the top of HQ's front (where the take gives it a name of
  // its own before the roof's burst).
  if (hqLitAt(last) < roofAt) step(last, 500 + JACKPOT.steps + 1, { x: mid, y: front, z: ground + HQ.h - JACKPOT.roofDown * 0.5 }, JACKPOT.roofDown * 0.5)
  const t = a.n - roofAt
  // The hole he is thrown through: the middle of the front's top panes. Nothing gold stands in it (the bands' gap, above).
  // Seen from outside there is no hole: the burst and its flash stand at the roof's edge over the middle of the front.
  const hole = outside ? { x: mid, y: front, z: ground + HQ.h } : { x: hqPanes.at.x, y: hqPanes.at.y, z: hqPanes.at.z + 0.5 }
  // THE ROOF'S BURST, one mass, from over and behind him, out through the front with him (JACKPOT.roof).
  const blast = { x: hole.x, y: front - R.behind, z: ground + HQ.h - R.under }
  const RO = JACKPOT.outside.roof
  if (rain) {
    // THE ROOF RAINS down the front out of its edge: over the sign on to the sign's top, beside the sign on to the ground.
    const edge = { x: mid, y: front, z: ground + HQ.h }
    N.sizes.forEach((size, lot) => {
      const G2 = PAY_SWITCH.rainRagged ? JACKPOT.ragged : null
      const go = (N.speeds[lot] ?? 1) * (G2 ? G2.fast : 1)
      const ahead = N.lead + fallFrames(edge.z - seenTop, -N.way.z * go)
      // Ragged (JACKPOT.ragged): the same coins in the same frames, unlike in speed, out of a taller mouth.
      const lotOf = { at: edge, age: t + COIN.burst + ahead, count: 0, stop: N.pour, up: 0, way: { x: N.way.x, y: N.way.y * go, z: N.way.z * go }, spread: N.spread, high: G2 ? G2.high : N.high, life: N.life, size: F.size * size, even: G2 ? G2.even : N.even, ball: a.ball, ...keep, air: true }
      if (t < 0) return
      coins(out, { ...lotOf, id: 500 + JACKPOT.steps + 20 * lot, flow: N.flow[lot] ?? 0, wide: 2 * SIGN_CLEAR, floor: ground + glass0 })
      // Seen to land (JACKPOT.lands): beside the sign a share of the coins come down whole, touch tipped, hop once and lie, clear of a rail's foot; all go together.
      const L = PAY_SWITCH.rainLands ? JACKPOT.lands : null
      const rim = (side: number): number => table.rails.filter((r) => r.hidden !== true).flatMap((r) => [r.points[0]!, r.points[r.points.length - 1]!]).filter((p) => (p[0] - mid) * side > 0 && p[1] > front && p[1] < front + (L ? L.reach : 0)).reduce((least, p) => Math.min(least, (p[0] - mid) * side - (L ? L.clear : 0)), Infinity)
      const down = L ? { land: { hop: L.hop, over: L.over, share: L.share, shut: L.shut, end: lotOf.age + Math.min(L.gone - t, has('drainIn') ? frameOf('drainIn') - a.n : Infinity), rim: [rim(-1), rim(1)] as [number, number], fold: L.fold, fore: L.fore, tip: L.tip, lean: L.lean, ease: L.ease, own: L.own } } : {}
      coins(out, { ...lotOf, id: 700 + 20 * lot, flow: N.side[lot] ?? 0, wide, fan: N.fan, clear: SIGN_CLEAR, floor: ground, ...down })
    })
  } else if (t >= 0) coins(out, { id: 500 + JACKPOT.steps, at: blast, age: t + R.lead, count: outside ? RO.burst : R.burst, flow: R.flow, up: outside ? JACKPOT.outside.roofUp : R.up, way: outside ? JACKPOT.outside.roofWay : R.way, spread: outside ? RO.spread : R.spread, wide: outside ? wide : PANES.bays * JACKPOT.bay, high: R.high, floor: ground, size: R.size, stay: true, ball: a.ball, ...(outside ? { fan: RO.fan, clear: RO.clear } : {}), ...keep })
  // The roof's flash: light and rays, and no ring running out from it (a ring round the tower reads as a drawn circle).
  // It stands at the hole in the front, behind him, open at his glass, and COMES UP over its first frames (`rise`: its size on each of them
  // against its full size), so that the picture does not turn gold in one frame; then it dies as before.
  const flashLife = outside ? RO.flashLife : R.flashLife
  if (t >= 0 && t < flashLife) {
    const lit = hole
    const up2 = R.rise.length - 1
    out.push(mark('flash.roof', lit, [(Math.max(0, t - up2) * FLASH.life) / (flashLife - up2), 1, ...heroOf(lit, a.ball), R.flash * (outside ? RO.flash : 1) * R.rise[Math.min(Math.floor(t), up2)]!, -1, 1, 0, 1]))
  }
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// COINS THAT GO WITH HIM

// A flock of coins that goes where he goes: `count` of them; each falls back along his way from `lag[0]` to `lag[1]` balls behind his middle and
// then comes again from the front of the flock, once in `round` frames; `wide`: how far to the sides of his way they lie, in balls; `under`: how far
// under his middle the flock rides, in balls; `ramp`: the frames over which the flock comes in.
const STREAM = { count: 46, lag: [0.25, 5], round: 38, wide: 1.1, under: 0.4, ramp: 4 }
// THE PAY-OUT GOES DOWN THE DRAIN AND HE RIDES IT: from `winLand` the coins COME WITH HIM: the gold pours down the
// table in a funnel that closes on the drain's mouth, he in the middle of it, and goes into the mouth with him: coins before him, beside him
// and behind him on every frame, and MORE of them frame by frame (`base` of the count on `winLand`, all of it `ramp` frames later). Each coin
// comes from `lag[0]` balls behind him, passes him at his sides (never over his glass, by the keep-clear rule every coin has) and outruns him,
// `lag[1]` balls ahead at the most and never past the mouth, once in `round` frames. The funnel is `wide` balls to each side of his line at the
// mouth and `cone` balls wider with every ball up the table from it, `flat` as high as it is wide, its coins from `ring` of its width outward; its far coins are drawn `small` of a coin, its near ones whole, over `deep`
// balls. At the mouth a coin sinks and is gone (`sink`: over so many balls before it). `near`: the share of the near-lens rule it keeps, for
// the lens that looks up the table from the mouth. THE MOUTH IS LIT GOLD BY THEM: a gold glow in the mouth, `glow` against the plain flash,
// with no ring, never the same on two frames. NO COIN LIES ON THE LANE BEFORE HIM: level with him and before him each keeps `lane` balls or more to its own side of his way.
const LEAD = { count: 300, lag: [6, -4.5], round: 14, wide: 1.4, cone: 0.56, flat: 0.35, ring: 0.45, small: 0.6, deep: 8, under: -0.2, base: 0.06, ramp: 5, past: 0.7, glow: 0.55, reach: 14, near: 0.3, band: 0.3, lane: 0.85 }
// The mouth he is bound for: the table's drain's mouth down the table from him, in his own lane.
const mouthAhead = (p: Place): Place | undefined => MOUTHS.find((m) => Math.abs(m.x - p.x) <= FILL.near && m.y > p.y - 1 && m.y - p.y <= LEAD.reach)
// The flock's shape on the list: at his middle, with his way and the frame it tumbles by. A flock that comes ONCE (`once`: the frames over which
// its coins set out, none after, the first `wait` frames in) is given its age for the frame and, as `lag[0]`, how far behind him its coins set
// out; each runs his way at `run` balls a frame; `ahead`: no coin of it is drawn farther before him than this, in balls. `keep`: the flock
// keeps off the pictures in the floor and the flippers' tops he has not passed yet (RUN, above).
const flock = (out: DrawList, id: string, n: number, ball: Place, was: Place, level: number, f: { count: number; lag: readonly number[]; round: number; wide: number; under: number; free?: boolean; near?: number; over?: boolean; streak?: number; cone?: number; small?: number; deep?: number; band?: number; ring?: number; past?: number; flat?: number; once?: number; ahead?: number; wait?: number; run?: readonly number[]; gain?: number; size?: number; hug?: number; side?: number; keep?: boolean; lane?: number; pass?: number; thin?: number; trail?: number; leave?: number; loss?: number; shut?: number }, mouth?: Place): void => {
  if (level <= 0) return
  const dx = ball.x - was.x, dy = ball.y - was.y, dz = ball.z - was.z
  const len = Math.hypot(dx, dy, dz)
  const at = { x: ball.x, y: ball.y, z: ball.z + 0.5 }
  // Standing still he has no way: the flock then lies down the table from him.
  let way = len > 1e-4 ? [dx / len, dy / len, dz / len] : [0, 1, 0]
  // A flock with a mouth runs level along the line from him to the mouth, however he himself sinks into it.
  if (mouth) {
    const mx = mouth.x - ball.x, my = mouth.y - ball.y, far = Math.hypot(mx, my)
    way = far > 0.2 && my > 0 ? [mx / far, my / far, 0] : [0, 1, 0]
  }
  out.push(mark(`flock.${id}`, at, [n, way[0]!, way[1]!, way[2]!, clamp01(level), f.count, f.lag[0]!, f.lag[1]!, f.round, f.wide, f.under, f.free ? -1e6 : floorAt(ball.y) - at.z, capOf(f.count), f.near ?? 1, f.over ? 1 : 0, f.streak ?? 0, mouth ? 1 : 0, mouth ? mouth.x - at.x : 0, mouth ? mouth.y - at.y : 0, mouth ? mouth.z + 0.5 - at.z : 0, f.cone ?? 0, f.small ?? 1, f.deep ?? 1, f.band ?? 0, f.ring ?? 0, f.past ?? 0, f.flat ?? 1, f.once ?? 0, f.ahead ?? -1, f.wait ?? 0, f.run?.[0] ?? 0, f.run?.[1] ?? 0, f.gain ?? 0, f.size ?? 0, f.hug ?? 0, f.side ?? 0, f.keep ? 1 : 0, ball.y, f.lane ?? 0, f.pass ?? 0, f.thin ?? 0, ...(f.trail ? [f.trail, f.leave ?? -1, f.loss ?? 0, f.shut ?? 0] : [])]))
}
// THE CHASE (the switch chase): the jackpot he does not get is FLUNG AFTER HIM. The coins that go with
// him are THROWN with him and nothing steers them afterwards. THE LAW: every coin of the chase leaves once, on the frame the door sends him
// off (`slungAt`) or within the kit's burst after it, from the door's own place beside his line, along the straight line from that place to
// the drain's gate, at a share of his mean pace on that run (the line's length over the frames from `slungAt` to `drainIn`, both read from
// the take by name); from then on it flies by the coin's own flight alone: steady along its line, falling, and at each landing it keeps
// `COIN.slide` of its pace and `COIN.bounce` of its fall, three landings at the most, then it lies. No coin knows where he is after it has
// left; none is thrown faster than `most` of his mean pace, so none comes level with his middle again, and none leaves nearer than `clear`
// balls to the side of his line, so none crosses his glass or touches its rim.
// TWO LOTS. `high`: thrown from near his middle's height, down, at `pace` of his mean pace: they fly beside him, skip once late and fall
// behind. `low`: thrown just over the carpet and down onto it, at more unlike paces: they skip early, slow at each skip and are strung out
// between the door and him, the slowest near the door. Each lot: `count` coins, `flow` more a frame for `pour` frames, `size` against the old coin,
// `pace` [least, most] of his mean pace, `z` balls over the floor and `tall` the mouth's height, `up` and `down` (balls a frame) how it is
// thrown up or down, `clear` and `wide` (balls from his line: none nearer, none farther), `fan` balls a frame outward at the mouth's ends.
// A THIRD LOT ON HIS OWN LINE: `trail` leaves the same place by the same law, but `wait` frames after him and slower than
// he at its fastest, on the line he has just left: he is ahead of every coin of it from its first frame and the gap only grows, so they are
// seen between the door and him, falling behind, and none comes before him or to his glass.
// NONE REACHES THE DRAIN'S MOUTH BEFORE HE IS IN THE PIPE: where the fastest coin
// of a lot would by `pipeIn` (else by the cut) have run to within `short` balls of the gate, by the coin's own flight, the whole lot is thrown
// that much slower. So both lots are thrown DOWN onto the carpet: a coin that has skipped has lost pace and falls short of the mouth.
// A TRIAL: `ahead`. On a take whose throw aims at the dead flipper the lots lag far behind him when they follow his first leg.
// With `ahead` on they leave on the same frame, from the door's place as before, DOWN THE CARPET along the old line to the drain's gate, at
// their share of his own pace on his first leg: they land before he is back from the flipper and the lamp, and he comes down into gold that
// already lies. The rule of the mouth holds for each lot by its own nearest coin: the fastest of a lot comes to rest outside the gate's own
// circle (its radius is the table's), so a lot down the carpet's middle stops before the mouth's rim.
// ONE STREAM DOWN THE CARPET (behind
// PAY_SWITCH.oneStream, and only where `ahead` throws the lots down the carpet). The two side lots, thrown wide of the old line, fell off the
// carpet as a clump of large coins at the picture's side. With the switch on they are thrown inside the carpet's own width (read from the
// table by the carpet's name; `inside`: its share), close to the line (`clear`), smaller (`size`: of the lot's own), and they open as they go (`fan`: of the lot's
// own): on the carpet the three lots are one stream, and below it coins come to lie beside his road as well as on it. And the bed is not dead at once: of each lot the fastest coins, which lie farthest down the table (`share`
// of them), tip round on their rims when they come to lie, by `lean` at first (a turn of 1 is all the way round), `turn` a frame round, and
// are still after about `settle` frames.
const ONE = { inside: 0.85, clear: 0.2, size: 0.72, fan: 2.2, share: 0.3, lean: 0.085, turn: 0.11, settle: 26 }
// THE STREAM'S TAIL BESIDE HIM (behind PAY_SWITCH.streamTail, and
// only with the one stream). The one stream lies under his road, so on his last leg into the drain the gold is behind him and out of the
// picture. With the switch on a dozen coins (`count`) FLY WITH HIM on that leg, on ONE side: they leave the place he has `run` frames before
// `drainIn`, set `aside` balls to the side of his way that has the smaller x (the picture's left for a lens that looks up the table), at his
// middle's height, and go his own way at `pace` of his mean pace on the leg, so that they trail him. They lie nowhere: each is seen `life`
// frames, shrinking over the last half, and its floor is set `deep` balls under the table's so that it lands on nothing. Every place is read from the take: his place `run` frames before
// `drainIn` and on `drainIn`; no frame and no spot of the table is typed.
const TAIL = { id: 533, run: 6, aside: 1.45, count: 12, pace: 0.85, even: 0.6, wide: 0.6, tall: 0.4, z: 0.5, size: 0.6, life: 8, deep: 9 }
const CHASE = {
  ahead: true,
  short: 0.7,
  high: { id: 530, wait: 0, count: 22, flow: 0, pour: 0, size: 0.85, pace: [0.66, 0.9], z: 0.45, tall: 0.3, up: 0, down: 0.05, clear: 1.05, wide: 1.9, fan: 0.01 },
  low: { id: 531, wait: 0, count: 26, flow: 6, pour: 4, size: 0.7, pace: [0.4, 0.95], z: 0.25, tall: 0.2, up: 0, down: 0.03, clear: 0.95, wide: 1.7, fan: 0.012 },
  trail: { id: 532, wait: 1, count: 5, flow: 3, pour: 5, size: 0.8, pace: [0.25, 0.62], z: 0.5, tall: 0.4, up: 0.15, down: 0, clear: 0, wide: 0.5, fan: 0.004 },
}
// The drain's gate down the table from HQ (the nearest gate hold below its doors on its own floor: the place of `drainIn`) and the door's
// place he is sent off from (the table's own: the revolving door's rim on the side of that gate, else the middle of HQ's doors).
// THE AIM IS HIS OWN ROAD. Where the take has the end's blow on the dead flipper (`flipperThud`) between the throw and the
// drain, he no more runs straight from the door to the drain: then the lots leave his own place on the frame of the throw, along the straight
// line to his place on that blow (both places read from the take by those names), at their share of his mean pace on that leg, and by the same
// rule the fastest of a lot falls `short` balls before the flipper. So they follow his first leg and fall short behind him; none knows of his
// later legs, and where he comes back over them the kit's rule of his glass holds: none is drawn over it. A take without that name: as before.
const chaseAim = (from: number): string => (has('flipperThud') && frameOf('flipperThud') > from && frameOf('flipperThud') < frameOf('drainIn') ? 'flipperThud' : 'drainIn')
const chaseLine = (aim: string, from: number): { from: Place; way: { x: number; y: number }; long: number } | undefined => {
  if (aim !== 'drainIn') {
    const p = standing.ballAt(from)
    const q = standing.ballAt(frameOf(aim))
    const far = Math.hypot(q.x - p.x, q.y - p.y)
    if (far < 1e-3) return undefined
    return { from: { x: p.x, y: p.y, z: floorAt(p.y) }, way: { x: (q.x - p.x) / far, y: (q.y - p.y) / far }, long: far }
  }
  if (!HQ) return undefined
  const [x, y, w, h] = HQ.box
  const door = [x + w / 2, y + h + 0.05]
  const far = (c: readonly number[], q: readonly number[]): number => Math.hypot(c[0]! - q[0]!, c[1]! - q[1]!)
  const to = table.holds.filter((q) => q.kind === 'gate' && q.c[1] > door[1]! && tierAt(clampY(q.c[1])) === tierAt(clampY(door[1]!))).map((q) => q.c).sort((a, b) => far(a, door) - far(b, door))[0]
  if (!to) return undefined
  const hold = table.holds.find((q) => q.id === 'corporate.revolving')
  const p = hold ? [hold.c[0] + Math.sign(to[0] - hold.c[0]) * hold.r, hold.c[1]] : door
  const long = far(to, p)
  if (long < 1e-3) return undefined
  return { from: { x: p[0]!, y: p[1]!, z: floorAt(p[1]!) }, way: { x: (to[0] - p[0]!) / long, y: (to[1] - p[1]!) / long }, long }
}
function chase(out: DrawList, a: { n: number; ball: Place; was: Place }): void {
  if (!has('drainIn')) return
  const from = slungAt()
  const end = tableEnd()
  const aim = chaseAim(from)
  const run = frameOf(aim) - from
  if (a.n < from || a.n >= end || !(run > 0)) return
  const leg = chaseLine(aim, from)
  if (!leg) return
  const down = CHASE.ahead && aim !== 'drainIn'
  const line = down ? chaseLine('drainIn', from) : leg
  if (!line) return
  // His mean pace on the run (on his own first leg), balls a frame.
  const mean = leg.long / run
  const rim = down ? (table.holds.find((q) => q.kind === 'gate' && Math.hypot(q.c[0] - (line.from.x + line.way.x * line.long), q.c[1] - (line.from.y + line.way.y * line.long)) < 1e-3)?.r ?? 0) : 0
  const last = (has('pipeIn') ? frameOf('pipeIn') : Number.isFinite(end) ? end : frameOf('drainIn')) - from
  const one = down && PAY_SWITCH.oneStream
  const carpet = table.flats.find((q) => q.id === 'corporate.carpet')
  for (const L0 of [CHASE.high, CHASE.low, CHASE.trail] as const) {
    const side = one && L0.clear > 0
    const size = side ? L0.size * ONE.size : L0.size
    const L = side ? { ...L0, size, clear: ONE.clear, wide: Math.max(ONE.clear + COIN.r, ((carpet ? carpet.box[2] / 2 : L0.wide) - COIN.r * size) * ONE.inside), fan: L0.fan * ONE.fan } : L0
    // The kit throws each coin at 1 - 0.45 (1 - even) to 1 + 0.45 (1 - even) of the way: the way is the middle of the lot's two paces.
    const even = 1 - (L.pace[1]! - L.pace[0]!) / (0.45 * (L.pace[0]! + L.pace[1]!))
    // How far the lot's fastest and highest coin has run by the last frame of the table's picture, thrown at the lot's most.
    const most = flight(mean * L.pace[1]!, (COIN.up[1]! / FPS) * L.up * 0.5 - L.down * (1 - 0.45 * (1 - even)), -(L.z + L.tall / 2), last - L.wait).run
    const short = Math.max(CHASE.short, rim > L.clear ? Math.sqrt(rim * rim - L.clear * L.clear) + COIN.r : 0)
    const mid = ((L.pace[0]! + L.pace[1]!) / 2) * Math.min(1, (line.long - short) / Math.max(1e-4, most))
    const at = { x: line.from.x, y: line.from.y, z: line.from.z + L.z }
    coins(out, { id: L.id, at, age: a.n - from - L.wait, count: L.count, flow: L.flow, stop: COIN.burst + L.pour, up: L.up, way: { x: line.way.x * mean * mid, y: line.way.y * mean * mid, z: -L.down }, even, spread: 0, fan: L.fan, wide: 2 * L.wide, clear: L.clear, high: L.tall, floor: line.from.z, size: L.size, life: end - from + COIN.burst + L.pour + COIN.fade + 1, ball: a.ball, ...(one ? { tip: ONE.lean } : {}) })
  }
  if (!one || !PAY_SWITCH.streamTail) return
  const gone = frameOf('drainIn'), off = gone - TAIL.run
  if (off < from || a.n < off) return
  const p0 = standing.ballAt(off), p1 = standing.ballAt(gone)
  const wx = (p1.x - p0.x) / TAIL.run, wy = (p1.y - p0.y) / TAIL.run
  const pace = Math.hypot(wx, wy)
  if (pace < 1e-3) return
  const hand = wy > 0 || (wy === 0 && wx > 0) ? -1 : 1
  const at = { x: p0.x + (hand * wy * TAIL.aside) / pace, y: p0.y - (hand * wx * TAIL.aside) / pace, z: line.from.z + TAIL.z }
  coins(out, { id: TAIL.id, at, age: a.n - off + 1, count: TAIL.count, flow: 0, up: 0, way: { x: wx * TAIL.pace, y: wy * TAIL.pace, z: 0 }, even: TAIL.even, spread: 0, fan: 0, wide: TAIL.wide, high: TAIL.tall, floor: line.from.z - TAIL.deep, size: TAIL.size, life: TAIL.life, ball: a.ball })
}
/** THE STREAM OF COINS HE RIDES (shot 5.5, after the roof's burst): from `windowsRoof`, when the burst throws him out of the roof, to `shot5.6`, the
 *  pipe's mouth, coins go with him: under and behind him, none between the lens and him; and from `winLand` the pay-out comes down the table
 *  with him into the drain's mouth (LEAD, above). Call it on every frame; outside those frames it draws nothing. `n`: the scene's frame; `ball`: his place on it (his foot, as the take gives it); `was`: his place on the frame before. */
export function streamCoins(out: DrawList, a: { n: number; ball: Place; was: Place }): void {
  if (slung()) {
    if (PAY_SWITCH.chase) chase(out, a)
    return
  }
  if (!has('windowsRoof')) return
  const from = frameOf('windowsRoof')
  const end = tableEnd()
  if (a.n < from || a.n >= end) return
  flock(out, 'stream', a.n, a.ball, a.was, (a.n - from + 1) / STREAM.ramp, { ...STREAM, keep: true })
  if (!has('winLand') || a.n < frameOf('winLand')) return
  const mouth = mouthAhead(a.ball)
  if (!mouth) return
  const level = LEAD.base + (1 - LEAD.base) * clamp01((a.n - frameOf('winLand')) / LEAD.ramp)
  // No coin runs farther ahead than the mouth is: near it the whole run is from him to the mouth.
  const ahead = Math.min(-LEAD.lag[1]!, mouth.y - a.ball.y + LEAD.past)
  flock(out, 'lead', a.n, a.ball, a.was, level, { ...LEAD, lag: [LEAD.lag[0]!, -ahead], keep: true }, mouth)
  // The gold in the mouth: light only, open where he is.
  const lit = { x: mouth.x, y: mouth.y, z: mouth.z + 0.5 }
  out.push(mark('flash.mouth', lit, [3 + (a.n % 3) * 0.7, 1, ...heroOf(lit, a.ball), LEAD.glow * level, -1, 1, 0, 1]))
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// THE PIPE'S COINS (shot 5.6). THIS PART STANDS ALONE: it came in a commit of its own (12fe76cc) and was mended in later ones; if the pipe ride is
// struck, this block and the cell's one call of pipeCoins go, and nothing else changes.
// THE COINS GO INTO THE PIPE WITH HIM: on the pipe's first pictures they run with him and PAST him, and are gone ahead, out of
// the picture, before the pipe's second turn. NONE IS BEFORE HIM BEFORE IT HAS PASSED HIM: each comes out of the riser's cap BEHIND him:
// it stands `lag[0]` balls behind his middle `wait` frames after he turned into the pipe or within `emit` frames more, none later; it gains on
// him by `run` balls a frame (least and most) and by `gain` more each frame, so it is seen behind him, then beside him, then before him, and is
// gone `-lag[1]` balls ahead; none runs farther ahead than the pipe's next turn is (as far as he goes at his own speed in the frames to it,
// less `turn` frames: there it grows small and is gone, round the turn before him). BESIDE HIM THERE IS ROOM ONLY AT THE PIPE'S WALL, past the
// round rim of his glass, above and below it in the picture: there a coin keeps `hug` balls from his way, on the side `side` (an angle about
// his way, found for the lens that rides beside the pipe) or the one across from it. THE SAME FEW, THE SAME SIZE, INSIDE THE PIPE
// : `count` of them
// in all, half at each wall, every one `size` of a coin behind him, beside him and before him; behind and before him it runs `wide` balls from
// his way, clear of the pipe's wall, and only beside him it goes out to the wall. Each is a coin, tumbling, drawn out `streak` times its width along the way and no more
// .
// The flock keeps inside the pipe and knows no floor (`free`: the pipe runs under the board), is drawn OVER THE FIRE'S TAIL (like every coin, never over his glass: it passes him at his glass's rim, `band`)
// ,
// and is seen from near (`near`: in the pipe the lens rides close, so its coins grow small only at this share of the usual distance from the
// lens). `clean`: the frames before `out` in which there is none, whatever the take's names say (he is clean at the cut).
// THE SAME THREE TRAVEL WITH HIM (this stands in place of what is
// written above about passing him): `count` coins, all `size` of a coin and so one size in the picture, come out of the riser's cap behind him
// `wait` frames after he turned into the pipe, the first `lag[0]` balls behind his middle, and are seen `seen` frames, the same ones on each;
// they go with him and fall back a little (`trail` balls a frame, each a little more than the one before, so they string out behind him), near
// his line (no farther than `wide` balls from it, on the side `side` points to and the one across from it), never at the pipe's wall, never
// beside or before him, never over his glass. Each shows its face to the lens and only rocks, so that it is a coin on every frame and no sliver.
// NONE VANISHES IN THE OPEN PIPE: after its `seen` frames a coin is not
// taken away; it LOSES ITS GO and falls back from him faster frame by frame (`loss` balls a frame more on each frame), back into the riser's cap
// it came out of, and the cap's collar and drum hide it. The cap lies as far behind him as he has run since he turned into the pipe; a coin that
// is `deep` balls short of the cap's middle or farther is well inside the drum and is drawn no more. `gone`: the most frames this may take.
const PIPE = { count: 3, lag: [0.72, 0], round: 1, wait: 7, seen: 4, trail: 0.04, loss: 0.12, deep: 0.2, gone: 6, size: 0.6, wide: 0.17, side: 2.74, under: 0, free: true, near: 0.25, over: true, band: 0.08, clean: 6 }
/** THE PIPE'S COINS (shot 5.6): from the pipe's first turn (`pipeTurn1`; without that name, from `shot5.6`) coins run with him and past him along
 *  the pipe, never over him, and are gone ahead before its second turn (`pipeTurn2`); there is none in the last 6 frames before `out`. Call it on
 *  every frame; outside those frames it draws nothing. The coins that travel with him are not taken away in the open: they fall back into the
 *  riser's cap behind him and it hides them. `n`: the scene's frame; `ball`: his place on it (his foot, as the take gives it); `was`:
 *  his place on the frame before. */
export function pipeCoins(out: DrawList, a: { n: number; ball: Place; was: Place }): void {
  if (!has('shot5.6') || !has('out')) return
  // On the pipe of two knocks (a take with the door's sling) its coins are behind their own switch.
  if (slung() && !PAY_SWITCH.pipeShort) return
  const from = has('pipeTurn1') ? frameOf('pipeTurn1') : frameOf('shot5.6')
  const end = Math.min(has('pipeTurn2') ? frameOf('pipeTurn2') : Infinity, frameOf('out') - PIPE.clean)
  const age = a.n - from - PIPE.wait
  if (age < 0 || age >= PIPE.seen + PIPE.gone || a.n >= end) return
  // How far behind him the middle of the riser's cap lies: his run since the turn, at the pace he has now.
  const cap = Math.hypot(a.ball.x - a.was.x, a.ball.y - a.was.y, a.ball.z - a.was.z) * (Math.floor(a.n) - from)
  flock(out, 'pipe', age, a.ball, a.was, 1, { ...PIPE, leave: PIPE.seen - 1, shut: cap - PIPE.deep })
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// GOLD LIGHT

// The flood: how far the light runs out over the floor from the doorway, in balls, and how much wider than the doorway it ends; the halo round the
// doorway, in balls; the true light it throws (power, reach in balls, how far before the doorway and how high it stands).
const GOLD = { run: 5.2, spread: 2.4, halo: 3.4, power: 3.2, reach: 6, before: 0.9, lift: 0.9, colour: [1, 0.74, 0.3] as [number, number, number] }
/** GOLD LIGHT floods out of a door. `from`: the doorway's box (it floods to the side of greater y, down the table; `turn` turns it; `high`: how tall
 *  the doorway is, default HQ's doors); `k` 0 to 1. It lies on the board's floor under the doorway and stands in the doorway. `ball`: his place
 *  on this frame; given, the floor's light, the doorway's light and the halo are OPEN ROUND HIS GLASS as the gold panes are (gold round him, none behind him)
 * ; not given, the flood is drawn as it always was. Its true light on what stands by is not changed. */
// His middle in the flood's own room: from the middle of the doorway's box on the floor, turned as the box is turned.
const heroOfBox = (b: Box, floor: number, ball: Place): number[] => {
  const dx = ball.x - (b.x + b.w / 2), dy = ball.y - (b.y + b.h / 2), t = b.turn ?? 0
  return [(dx * Math.cos(t) + dy * Math.sin(t)) * BALL, -(-dx * Math.sin(t) + dy * Math.cos(t)) * BALL, (ball.z + 0.5 - floor) * BALL, 1]
}
export function goldFlood(out: DrawList, a: { from: Box; k: number; ball?: Place }): void {
  const k = clamp01(a.k)
  if (k <= 0) return
  const b = a.from
  const floor = floorAt(b.y + b.h / 2)
  out.push({ id: `${PART}.gold.${Math.round(b.x * 10)}_${Math.round(b.y * 10)}`, part: PART, kind: 'box', x: b.x * BALL, y: b.y * BALL, w: b.w * BALL, h: b.h * BALL, z0: floor * BALL, z1: floor * BALL, rot: b.turn ?? 0, tone: 'light', v: [k, (b.high ?? DOORS.h) * BALL, ...(a.ball ? heroOfBox(b, floor, a.ball) : [])] })
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// THE FLASH OF A BLOW

// The flash: frames it lives, its size in balls, the true light it throws (power, reach in balls), and the radius of the opening in it, in balls (`round`: how much of that true light a flash that stands round him throws, against its own strength): it
// is a burst ROUND him, open where his ball is on every frame, so that it never hides him.
// The gold in a floor's windows: the true light it throws (power, reach in balls, how far before the glass it stands).
const BAND = { power: 1.6, reach: 3.2, before: 0.5 }
const FLASH = { life: 9, size: 3.2, power: 7, reach: 7, hole: 0.62, round: 1.1 }
// The white that opens from the blow (flash with `fill`). THE WHITE IS NEVER A CARD (on no frame of the drain or the
// pipe a mean over 190 of 255 or a share near white over 0.60): `most`: how far the round of white has run when it is whole, in half heights of
// the picture, times its torn edge; it grows to that by like steps of the caller's `fill` (`grow`: 1 evenly) and whole it is STILL the torn round
// burst, never the whole frame (the gold flash keeps the whole frame). `own`, `wane`: once he is far from the mouth it burst from (over the cut,
// in the pipe) what is left of it stands round HIM, that share of `most`, and that much smaller each frame; `tail`: the opening along his fire
// (how narrow at its end against his glass, how torn, how soft its edge); how much white it adds (enough to be white); `rim`: THE WHITE LEAVES OPEN NO MORE THAN HIS OWN GLASS: where the opening
// ends and where the white is whole, in balls from his middle, seen at his own depth
// ; `lead`: the part of a frame by
// which the white is already on its way on the blow's own frame, so that the blow's frame shows a round of white and not rays alone; `rays`: how
// much of the plain flash's rays stand in it; `torn`: the least share of its run the white reaches on any bearing, and how much more it reaches on
// its long and on its fine bearings (a burst, not a disc); `fall`: how fast it falls off from the blow (no line where it ends).
// THE WHITE COMES UP EVENLY: the picture's light rises by like steps from the blow's own frame (`lead`: it stands one step in on that
// frame) to the frame `fill` on which it is whole: no picture of it changes much more than the others. THE WHITE IS
// A COVER, NOT A LAMP: it lies over the picture where the burst is and adds nothing to what stands outside it, so a pale thing of
// the table at rest (the lane) is never lit to a column by it. `near`: A WHITE THAT OPENS AT A DRAIN HAS ITS MIDDLE IN THE DRAIN'S MOUTH
// : a blow within so many balls of a mouth of the table bursts from that mouth's own fixed place, not from where he is.
const FILL = { most: 1.6, grow: 1, own: 0.5, wane: 0.7, tail: [0.45, 0.6, 1.5], white: 2, rim: [0.46, 0.52], lead: 1, rays: 0.35, torn: [0.7, 0.45, 0.15], fall: 2.2, near: 1.5 }
// The drains' mouths: where a floor of the table opens into the chute below it, by the table's own layout: the middle of the opening, on the floor.
const MOUTHS: Place[] = table.rails.filter((r) => r.id.startsWith('chute.')).map((r) => {
  const a = r.points[0]!
  const b = r.points[r.points.length - 1]!
  return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, z: a[2] - 0.5 }
})
const mouthBy = (p: Place): Place => MOUTHS.find((m) => Math.hypot(m.x - p.x, m.y - p.y) <= FILL.near) ?? p
/** THE FLASH of a blow. `at`: the place of the blow; `age`: frames since it (it lives 9); `gold`: the gold flash at HQ; `ball` (optional): his place
 *  on the frame; `size`: against the plain flash (1); `life`: frames it lives, where it is to stand longer than the plain 9; `fill`: THE WHITE THAT OPENS FROM THE BLOW: the frames after the blow at which the white
 *  is whole (it grows out of the blow's place till then, then holds as long as `life` says: give `life` the frames from the blow to the cut).
 *  Whole, the white is a torn round burst at its largest reach and NEVER the whole frame; with `gold` it is gold, not
 *  white, and over the whole frame when whole (`fill: 0`: on the blow's own frame); `fade`: the frames after `life` over which it dies away (0
 *  without it); `tail` (optional, with `ball`): the place his fire ends, so that the white is open along his fire as well as at his glass
 *  (up to the cut and no further; without it nothing changes). The flash is open where he is: at the blow's place without
 *  `ball`, where his ball is with it. It is light only. */
export function flash(out: DrawList, a: { at: Place; age: number; gold?: boolean; ball?: Place; size?: number; life?: number; fill?: number; fade?: number; tail?: Place }): void {
  const life = Math.max(1, a.life ?? FLASH.life)
  const filled = a.fill !== undefined && a.fill >= 0
  const fade = filled ? Math.max(0, a.fade ?? 0) : 0
  if (a.age < 0 || a.age >= life + fade) return
  const mouth = filled && a.fill! > 0 ? mouthBy(a.at) : a.at
  // Once he is far from that mouth (the cut has taken him into the pipe) what is left of the white stands round HIM, small, and smaller each frame.
  const gone = filled && a.fill! > 0 && !a.gold && a.ball !== undefined && Math.hypot(a.ball.x - mouth.x, a.ball.y - mouth.y) > FILL.near * 2
  const from = gone ? a.ball! : mouth
  const at = { x: from.x, y: from.y, z: from.z + 0.5 }
  const v = [(a.age * FLASH.life) / life, a.gold ? 1 : 0, ...heroOf(at, a.ball), a.size ?? 1, filled ? (a.fill! > 0 ? Math.min(1, (a.age + FILL.lead) / (a.fill! + FILL.lead)) : 1) : -1, a.age < life ? 1 : 1 - (a.age - life + 1) / (fade + 1), 0, 0, gone ? FILL.own * Math.pow(FILL.wane, Math.max(0, a.age - a.fill!)) : 1, ...heroOf(at, filled && a.ball ? a.tail : undefined)]
  const id = `flash.${Math.round(a.at.x * 10)}_${Math.round(a.at.y * 10)}`
  out.push(mark(id, at, v))
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// GLASS BREAKS

// THE THINGS OF GLASS THAT BREAK, and no more: each is an event behind its own switch (../switches.ts). `id` names which:
// 0 the coil's glass lip (breakCoilLip), 1 the revolving door torn off (breakDoor), 2 HQ's doors blown in (breakHqDoors), 3 the middle of HQ's
// front (breakHqPanes), 4 one floor of his column in HQ's front (breakHqColumn; laid by columnShards, not by a caller). HQ's other windows do not
// break: no glass flies from them. Any other id draws nothing.
// For each: how many shards, how large (balls, least and most), how wide and how high the glass stood (balls), how many frames they are seen, how
// much of his speed they take, how far they scatter to the sides of his way (balls a frame), and whether the gold of the lobby lights them.
// The door's and HQ's doors' glass is seen 16 frames, whole for the first 8: the door is torn 4 frames after hqStrike, so the wreck is still in the
// air, whole, 12 frames after the blow.
// 3: THE MIDDLE OF HQ'S FRONT, blown out with the roof's burst (the take's `panesOut`) as he is thrown out through it: the
// panes of four bays on the three lowest floors of glass, as large splinters and fine glass together (the dust of the blow), flung outward ahead
// of him. The panes, mullions and rails that go are left out by the parts kit; the one switch for both is `breakHqPanes`: with it off this break
// draws nothing, so no glass flies from a window that is whole. Its place is `hqPanes` below.
// 4: ONE FLOOR OF HIS COLUMN, the four middle bays of a floor of glass, blown out one floor ahead of him: the glass
// that stood at the opening's two edges (`edges`), flung OUTWARD AND DOWN to both sides (`down`: no piece is thrown up), gone in 6 frames. It is
// PALE GLASS WITH A BODY (`dark`: how much of what lies behind a piece it covers, and how light the piece is all over) and never the coins' gold
// (`gold` 0), in fewer and larger pieces than splinters, so that it is told from the floor's coins and from the room's flung pieces
// .
// 5 (the parts kit's switch floorsOnCrown): ONE FLOOR OF HIS COLUMN, BROKEN ON HIS CROWN: the same pale glass, in smaller pieces,
// from the floor's foot rail close at both sides of his crown (`rim`: how far in from the opening's edge the pieces stand, of its half width),
// flung OUT OF THE FRONT AND DOWN and hardly to the sides, so that it falls down past him. `grain`, `band`: a piece's own half width against his
// radius and over how many of his radii past his glass it grows to whole (none
// lies over his glass).
// The largest splinter's half width against his radius, and the guard's band (see HE IS NOT HIDDEN, below).
const GRAIN_SHARD = 1.2
const KEEP_BAND = 0.65
const BREAKS = [
  { on: breakCoilLip, count: 30, size: [0.07, 0.2], wide: 0.7, high: 0.5, life: 30, take: 0.75, scatter: 0.09, gold: 0, down: 0, near: 1, edges: 0, dark: 0, rim: 0.14, grain: GRAIN_SHARD, band: KEEP_BAND },
  { on: breakDoor, count: 64, size: [0.16, 0.56], wide: 1.5, high: 1.3, life: 16, take: 0.5, scatter: 0.2, gold: 1, down: 0, near: 1, edges: 0, dark: 0, rim: 0.14, grain: GRAIN_SHARD, band: KEEP_BAND },
  { on: breakHqDoors, count: 54, size: [0.16, 0.6], wide: DOORS.w, high: DOORS.h, life: 16, take: 0.7, scatter: 0.12, gold: 1, down: 0, near: 1, edges: 0, dark: 0, rim: 0.14, grain: GRAIN_SHARD, band: KEEP_BAND },
  { on: breakHqPanes, count: 84, size: [0.04, 0.42], wide: PANES.bays * JACKPOT.bay, high: PANES.floors * PANES_FLOOR, life: 18, take: 0.9, scatter: 0.2, gold: 1, down: 0, near: 1, edges: 0, dark: 0, rim: 0.14, grain: GRAIN_SHARD, band: KEEP_BAND },
  { on: breakHqColumn, count: 14, size: [0.16, 0.42], wide: PANES.bays * JACKPOT.bay, high: PANES_FLOOR, life: 6, take: 1, scatter: 0.4, gold: 0, down: 1, near: 0.4, edges: 1, dark: 0.4, rim: 0.14, grain: GRAIN_SHARD, band: KEEP_BAND },
  { on: breakHqColumn, count: 14, size: [0.12, 0.3], wide: PANES.bays * JACKPOT.bay, high: 0.16, life: 7, take: 1, scatter: 0.15, gold: 0, down: 1, near: 0.4, edges: 1, dark: 0.4, rim: 0.45, grain: 0.45, band: 0.3 }
] as const
const GLASS = { fall: 30, fade: 8, fast: 0.9 }
/** Where the middle of HQ's front blows out (break 3): the middle of the hole, and the way straight out of the front, for a caller that has no way
 *  of his own on that frame. Give `at` to shards({ id: 3, at: hqPanes.at, way, age: since(n, 'panesOut'), ball }). */
export const hqPanes: { at: Place; way: { x: number; y: number; z: number } } = {
  at: HQ ? { x: HQ.box[0] + HQ.box[2] / 2, y: HQ.box[1] + HQ.box[3] + 0.05, z: floorZ(HQ.tier) + (HQ.base ?? 0) + DOORS.plate + DOORS.plateH + (PANES.floors * PANES_FLOOR) / 2 - 0.5 } : { x: 0, y: 0, z: 0 },
  way: { x: 0, y: 0.5, z: -0.2 }
}
/** GLASS BREAKS at a place: shards flying on the way he went. `id`: which of the breaks (0 the coil's lip, 1 the revolving door, 2 HQ's doors, 3 the
 *  glass of HQ's top floor);
 *  `at`: the place of the blow (it stands still: his place on the event's own frame); `way`: where he went, in balls a frame; `age`: frames since
 *  the blow; `ball` (optional): his place on the frame, so that no shard is drawn over him. With the break's switch off it draws nothing. */
export function shards(out: DrawList, a: { id: number; at: Place; way: { x: number; y: number; z: number }; age: number; ball?: Place }): void {
  // NO GLASS FROM THE FRONT ON A TAKE WHERE HE STAYS OUTSIDE THE TOWER (behind PAY_SWITCH.wholeFront). The glass only: the panes are not this file's.
  if (a.id === 3 && PAY_SWITCH.wholeFront && slung()) return
  if (a.id !== COLUMN.id && a.id !== COLUMN.crown) fling(out, a, 0)
}
// One break on the list. `seed`: which of a break's layings it is, so that two of one break are not alike.
function fling(out: DrawList, a: { id: number; at: Place; way: { x: number; y: number; z: number }; age: number; ball?: Place }, seed: number): void {
  const b = BREAKS[a.id]
  if (!b || !b.on || a.age < 0 || a.age >= b.life) return
  // His way in balls a frame; a way that is no speed (longer than any ball goes) gives its heading alone.
  const len = Math.hypot(a.way.x, a.way.y, a.way.z) || 1
  const speed = Math.min(len, GLASS.fast)
  const drop = Math.min(0, floorAt(a.at.y) - a.at.z)
  out.push(mark(seed > 0 ? `shards.${a.id}.${seed}` : `shards.${a.id}`, { x: a.at.x, y: a.at.y, z: a.at.z + 0.5 }, [a.age, a.id, (a.way.x / len) * speed, (a.way.y / len) * speed, (a.way.z / len) * speed, drop - 0.5, ...heroOf({ x: a.at.x, y: a.at.y, z: a.at.z + 0.5 }, a.ball), seed]))
}
// HIS COLUMN BREAKS AHEAD OF HIM: which break it is, the way its glass is flung (balls a frame: out of the front and down), how far
// `before` the front it starts (balls, so that it is seen before the room's pieces), the name the top floor goes on, counted as the floors are
// (a pick made, in this one place), and the names past the floors that throw glass once more (`again`, see columnShards).
// ON HIS CROWN: the break it is then (`crown`), its way out of the front and down (`down`, balls a frame), how far over
// the floor's foot rail the glass stands that goes (`over`, balls), and the frames of flight it has behind it on its own frame (`lead`: the
// glass is already out beside his rim on the frame of the blow, and none is laid before that frame; it is seen six frames, as the old break).
const COLUMN = { id: 4, way: { x: 0, y: 0.3, z: -0.1 }, before: 0.2, top: JACKPOT.floors, again: [0.5], crown: 5, down: { x: 0, y: 0.22, z: -0.18 }, over: 0.08, lead: 1 }
/** THE GLASS OF HIS COLUMN, one call for every frame of the climb: floor k of HQ's glass (1 the lowest, 4 the top) loses
 *  its four middle bays on the take's `window.k`, one floor ahead of him, so that he rises into an open bay; the hole is the parts kit's, the glass
 *  that flies is this: pale, outward and down to both sides from the opening's two edges, gone in 6 frames, none over his glass. The lobby has no pane there (its doors are
 *  break 2). `n`: the scene's frame; `ball` (optional): his place on it. With `breakHqColumn` off it draws nothing. */
export function columnShards(out: DrawList, a: { n: number; ball?: Place }): void {
  // Seen from outside no column of his breaks: he is not in the tower.
  if (!HQ || slung()) return
  const [x, y, w, h] = HQ.box
  const foot = floorZ(HQ.tier) + (HQ.base ?? 0) + DOORS.plate + DOORS.plateH
  if (floorsOnCrown()) {
    // Floor k goes on `window.(k+1)`, the frame his crown is through its foot rail: its glass leaves from that rail, at his crown's sides, out
    // of the front and down. Nothing flies on the lobby's name nor on the tower top's, and no last splinters: the top floor's own panes go last.
    for (let k = 1; k <= JACKPOT.floors; k++) {
      const name = `window.${k + 1}`
      if (!has(name) || a.n < frameOf(name)) continue
      fling(out, { id: COLUMN.crown, at: { x: x + w / 2, y: y + h + COLUMN.before, z: foot + (k - 1) * PANES_FLOOR + COLUMN.over - 0.5 }, way: COLUMN.down, age: a.n - frameOf(name) + COLUMN.lead, ball: a.ball }, k)
    }
    return
  }
  for (let k = 1; k <= JACKPOT.floors; k++) {
    const name = `window.${k < JACKPOT.floors ? k : COLUMN.top}`
    if (!has(name)) continue
    fling(out, { id: COLUMN.id, at: { x: x + w / 2, y: y + h + COLUMN.before, z: foot + (k - 0.5) * PANES_FLOOR - 0.5 }, way: COLUMN.way, age: a.n - frameOf(name), ball: a.ball }, k)
  }
  // PAST THE FOUR FLOORS no pane is left to go: on the names listed in `again` the last splinters fly from an edge ALREADY
  // BROKEN, the two sides of the top floor's opening as he passes it (`again`: how high in that floor, of its height, name by name), and none out
  // of an unbroken face. The last window of the take has none: nothing breaks there, and the roof's blow is not yet seen at the top of the front.
  COLUMN.again.forEach((high, i) => {
    const name = `window.${JACKPOT.floors + 1 + i}`
    if (!has(name)) return
    fling(out, { id: COLUMN.id, at: { x: x + w / 2, y: y + h + COLUMN.before, z: foot + (JACKPOT.floors - 1 + high) * PANES_FLOOR - 0.5 }, way: COLUMN.way, age: a.n - frameOf(name), ball: a.ball }, JACKPOT.floors + 1 + i)
  })
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// THE MAKER of the part `pinball-pay`. What changes from frame to frame comes in the shape's `v` and is set in `pose`; the maker reads no clock.
// Coins are small solid bodies of the old table's own gold; the light and the glass write no depth, so nothing of the table is cut by them.

const LIGHT = { transparent: true, depthWrite: false, depthTest: true, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, toneMapped: false } as const
const NOISE = /* glsl */ `
float hash1(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f); return mix(mix(hash1(i), hash1(i + vec2(1.0, 0.0)), u.x), mix(hash1(i + vec2(0.0, 1.0)), hash1(i + vec2(1.0, 1.0)), u.x), u.y); }
`
// HE IS NOT HIDDEN (no shard and no coin of the pay-out lies over his glass on any frame; they fly beside and behind him): a thing
// that comes to the line from the lens to his glass, before him or behind him, is drawn smaller the nearer it comes to that line, and not at all
// where any of it would lie over his glass in the picture. `payHero`: his middle against the object's own place and his radius (0: no hero given);
// `payGrain`: the thing's own half width against his radius, so that a large splinter keeps further off than a small coin.
// AND NO COIN FILLS THE PICTURE: a thing that comes nearer the lens than `NEAR[1]` balls is drawn smaller, and not at all nearer than `NEAR[0]`
// (`payNear`: a share of both, 1 everywhere but in the pipe). `payBand`: over how many of his radii past his glass a thing grows from nothing to
// whole (`KEEP_BAND` for all but the funnel of the way down, whose coins pass close by his sides).
const NEAR = [1.6, 3.4]
// A coin's and the largest splinter's half width against his radius.
const GRAIN = { coin: COIN.r / 0.5, shard: GRAIN_SHARD }
const KEEP = /* glsl */ `
uniform vec4 payHero;
uniform float payNear;
uniform float payGrain;
uniform float payBand;
uniform vec4 payOff[${RUN.most}];
float payKeepAt(vec4 thing) {
  float far = smoothstep(${(NEAR[0]! * BALL).toFixed(1)} * payNear, ${(NEAR[1]! * BALL).toFixed(1)} * payNear, -thing.z);
  // The places of the table kept clear on the frame: measured as he is, where each lies, in its own radii.
  for (int i = 0; i < ${RUN.most}; i++) {
    if (payOff[i].w > 0.0) {
      vec4 place = modelViewMatrix * vec4(payOff[i].xyz, 1.0);
      float by = min(6.0, place.z / min(thing.z, -0.001));
      float past = length(thing.xy * by - place.xy) / payOff[i].w;
      float own = payGrain * ${(BALL / 2).toFixed(1)} * by / payOff[i].w;
      far *= smoothstep(1.0 + own, 1.0 + own + ${RUN.band.toFixed(2)}, past);
    }
  }
  if (payHero.w <= 0.0) return far;
  vec4 him = modelViewMatrix * vec4(payHero.xyz, 1.0);
  // Both are measured where he stands, in his own radii: how far the thing is from his middle in the picture, and how far it reaches itself.
  float scale = min(6.0, him.z / min(thing.z, -0.001));
  float off = length(thing.xy * scale - him.xy) / payHero.w;
  float reach = 1.0 + payGrain * scale;
  return far * smoothstep(reach + 0.05, reach + 0.05 + payBand, off);
}
`
const quiet = <T extends THREE.Mesh>(m: T, order?: number): T => {
  m.frustumCulled = false
  m.castShadow = false
  m.receiveShadow = false
  if (order !== undefined) {
    m.userData.order = order
    m.renderOrder = order
  }
  return m
}

// The coin's body: the old table's disc with a raised rim round a sunk face on both sides, turned from its outline.
const coinShape = (): THREE.BufferGeometry => {
  const R = COIN.r * BALL, T = (COIN.thick * BALL) / 2, f = T * COIN.face
  const line: [number, number][] = [[0.001, -f], [R * COIN.rim, -f], [R * (COIN.rim + 0.06), -T], [R, -T], [R, T], [R * (COIN.rim + 0.06), T], [R * COIN.rim, f], [0.001, f]]
  return new THREE.LatheGeometry(line.map(([r, y]) => new THREE.Vector2(r, y)), 22).rotateX(Math.PI / 2)
}
// The coins: one body for every coin of a burst, the old table's gold.
// The place in the drawing order of coins that lie over the fire: after the fire kit's last light (9).
const OVER_FIRE = 12
// `over`: the pipe's coins, drawn after the fire so that they lie over its tail.
function coinsObject(cap: number, over = false): THREE.Object3D {
  const hero = { value: new THREE.Vector4() }
  const near = { value: 1 }
  const grain = { value: GRAIN.coin }
  const band = { value: KEEP_BAND }
  const off = runOff()
  const gold = studio(new THREE.MeshStandardMaterial({ color: new THREE.Color(1, 0.76, 0.22), metalness: 1, roughness: 0.28, emissive: new THREE.Color(0.2, 0.115, 0.014), envMapIntensity: 1.5, flatShading: true }))
  const law = gold.onBeforeCompile
  gold.onBeforeCompile = (shader, renderer) => {
    law.call(gold, shader, renderer)
    shader.uniforms.payHero = hero
    shader.uniforms.payNear = near
    shader.uniforms.payGrain = grain
    shader.uniforms.payBand = band
    shader.uniforms.payOff = off
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${KEEP}`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\ntransformed *= payKeepAt(modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0));\n#endif')
  }
  gold.customProgramCacheKey = () => 'wja-studio-pinball-pay-coin'
  if (over) gold.transparent = true
  const mesh = quiet(new THREE.InstancedMesh(coinShape(), gold, cap), over ? OVER_FIRE : undefined)
  mesh.count = 0
  mesh.userData.hero = hero
  mesh.userData.near = near
  mesh.userData.grain = grain
  mesh.userData.band = band
  mesh.userData.off = off
  return mesh
}
// One coin's flight, `t` frames after it was thrown: how far it has run along its way and how high it stands over its start, in balls. It is thrown
// out at `out` and up at `up` balls a frame, falls to the floor `drop` balls under its start, bounces there and lies.
const flight = (out: number, up: number, drop: number, t: number): { run: number; z: number; rest: boolean; lain: number; hops: number } => {
  const g = COIN.fall / (FPS * FPS)
  let run = 0
  let z0 = 0
  let vz = up
  let vo = out
  let left = t
  for (let hop = 0; hop < 3; hop++) {
    const hit = Math.sqrt(Math.max(0, vz * vz + 2 * g * (z0 - drop)))
    const tf = (vz + hit) / g
    if (left <= tf) return { run: run + vo * left, z: z0 + vz * left - (g * left * left) / 2, rest: false, lain: 0, hops: hop }
    run += vo * tf
    left -= tf
    vz = COIN.bounce * hit
    vo *= COIN.slide
    z0 = drop
    if (vz < 0.02) break
  }
  return { run, z: drop, rest: true, lain: left, hops: 3 }
}
const M = new THREE.Matrix4()
const Q = new THREE.Quaternion()
const Q2 = new THREE.Quaternion()
const E = new THREE.Euler()
const P = new THREE.Vector3()
const S = new THREE.Vector3()
const UP = new THREE.Vector3(0, 0, 1)
const N3 = new THREE.Vector3()
const T3 = new THREE.Vector3()
function poseCoins(o: THREE.Object3D, s: Shape): void {
  const mesh = o as THREE.InstancedMesh
  const v = s.v ?? []
  const age = v[0] ?? -1
  const seed = (v[1] ?? 0) * 7919 + 17
  const count = v[2] ?? 0
  const up = v[3] ?? 1
  const aimed = (v[4] ?? 0) > 0
  const wx = v[5] ?? 0, wy = v[6] ?? 0, wz = v[7] ?? 0
  const wide = v[8] ?? 0
  const flow = v[9] ?? 0
  const stop = (v[10] ?? -1) < 0 ? Infinity : v[10]!
  const drop = v[11] ?? 0
  const size = v[12] ?? 1
  ;(mesh.userData.hero as { value: THREE.Vector4 }).value.set(v[14] ?? 0, v[15] ?? 0, v[16] ?? 0, (v[17] ?? 0) > 0 ? BALL / 2 : 0)
  ;(mesh.userData.near as { value: number }).value = 1
  ;(mesh.userData.grain as { value: number }).value = GRAIN.coin * (v[12] ?? 1)
  ;(mesh.userData.band as { value: number }).value = KEEP_BAND
  runFill((mesh.userData.off as { value: THREE.Vector4[] }).value, s, (v[25] ?? 0) > 0, v[26] ?? 0)
  const bays = v[18] ?? 0
  const stay = (v[19] ?? 0) > 0
  const spread = v[20] ?? (aimed ? 0.3 : 1)
  const high = v[21] ?? 0
  const fan = v[22] ?? 0
  const life = v[23] ?? COIN.life
  const clear = Math.min(v[24] ?? 0, wide / 2)
  const fade = Math.min(v[30] ?? COIN.fade, life / 2)
  const tip = v[28] ?? 0
  const air = (v[29] ?? 0) > 0
  const sink = air && v[29]! < 1 ? v[29]! : COIN.sink
  const lands = air && v[31] !== undefined
  const landHop = v[31] ?? 0, landOver = v[32] ?? 1, landShare = v[33] ?? 0, landShut = v[34] ?? 1, landEnd = v[35] ?? 0, landFold = v[38] ?? 0, landFore = v[39] ?? 0, landTip = v[40] ?? 0, landLean = v[41] ?? 0, landEase = v[42] ?? 1, landOwn = v[43] ?? 0
  const cap = mesh.instanceMatrix.count
  let made = 0
  const one = (i: number, born: number): void => {
    const t = age - born
    const r = (k: number): number => rnd(seed + k * 101, i)
    // Of a lot that is seen to land, the coins that will hop and lie: they outlive the others, to the lot's end.
    const hops = lands && r(12) < landShare
    if (t < 0 || (!stay && t >= life && !hops) || made >= cap) return
    // Where it leaves: anywhere along the mouth, or out of the middle of one of its windows.
    const xAny = bays > 0 ? ((Math.floor(r(1) * bays) + 0.5 + (r(8) - 0.5) * 0.5) / bays - 0.5) * wide : (r(1) - 0.5) * wide
    // None leaves from the middle that is kept clear: the mouth is the two ends beside it.
    const turn = r(2) * Math.PI * 2
    const x0 = clear > 0 ? (xAny < 0 ? -1 : 1) * (clear + (Math.abs(xAny) / (wide / 2)) * (wide / 2 - clear)) : xAny
    const z0 = (r(9) - 0.5) * high
    // How it is thrown, in balls a frame along the page's x and y, and up: on its way if it has one, and scattered to every side.
    const outward = (mix(COIN.out[0]!, COIN.out[1]!, r(3)) / FPS) * spread
    const even = v[27] ?? 0
    const hard = aimed ? (even > 0 ? 1 + (0.9 * r(10) - 0.45) * (1 - even) : 0.55 + 0.9 * r(10)) : 0
    const vx = wx * hard + Math.cos(turn) * outward + (wide > 0 ? (x0 / (wide / 2)) * fan : 0)
    const vy = wy * hard + Math.sin(turn) * outward
    const vz = wz * hard + (mix(COIN.up[0]!, COIN.up[1]!, r(4)) / FPS) * up * (aimed ? 0.5 : 1)
    const speed = Math.hypot(vx, vy)
    const f = flight(speed, vz, drop - z0, t)
    let along = speed > 0 ? f.run / speed : 0
    let zAt = z0 + f.z, lies = f.rest, landed = false, whole = 1, tumble = 1, inX = 0, foreY = 0
    // A coin that will hop and touch tipped: the frame of its touch, and how far it has come out of its tumble (0 to 1).
    const fall = COIN.fall / (FPS * FPS)
    const touch = hops && landTip > 0 ? (vz + Math.sqrt(Math.max(0, vz * vz + 2 * fall * (z0 - drop)))) / fall : Infinity
    const near = Math.min(1, Math.max(0, (t - (touch - landEase)) / landEase))
    let left = 1
    // A coin that will hop is at its own size low over the ground: 0 above the height and a quarter more, 1 from the height down.
    const own = hops && landOwn > 0 ? Math.min(1, Math.max(0, (landOwn * 1.25 - (z0 + f.z - drop)) / (landOwn * 0.25))) : 0
    // A coin that is seen in the air alone is gone where it lands; of a lot that is seen to land a share hop once and lie to the lot's end.
    if (air && (f.rest || f.hops > 0)) {
      if (!hops || age >= landEnd) return
      const g = COIN.fall / (FPS * FPS)
      const down = (vz + Math.sqrt(Math.max(0, vz * vz + 2 * g * (z0 - drop)))) / g
      const h = Math.min(1, (t - down) / landOver)
      along = down + COIN.slide * landOver * h
      // Where the ground is taken on its side it comes to lie inside the rim and nearer the lens.
      const xLie = x0 + vx * (down + COIN.slide * landOver)
      const beyond = Math.max(0, Math.abs(xLie) - (xLie < 0 ? v[36]! : v[37]!))
      inX = -Math.sign(xLie) * beyond * (1 + landFold) * h
      foreY = beyond * landFore * h
      zAt = drop + 4 * landHop * h * (1 - h)
      lies = h >= 1
      landed = true
      tumble = (1 - h) * (1 - h)
      left = 1 - h
      // As small as it came down, grown whole over the hop; all that lie shrink out together before the lot's end.
      const came = landOwn > 0 ? 1 : Math.min(1, 0.25 + (0.75 * (down + 1)) / COIN.grow, (life - down) / fade)
      whole = Math.min(came + (1 - came) * h, (landEnd - age) / landShut)
    } else if (hops && !stay && t >= life) return
    // It grows as it comes out of its window, and shrinks out over its last frames unless it stays.
    const k = (landed ? Math.max(0, whole) : Math.min(1, 0.25 + (0.75 * (t + 1)) / COIN.grow, stay ? 1 : own > 0 ? Math.max(0, (life - t) / fade) * (1 - own) + own : (life - t) / fade, air && !hops ? Math.max(0, z0 + f.z - drop) / sink : 1)) * size
    const spin = (COIN.spin / FPS) * t
    // A coin that lies is flat; of a lot that tips (ONE, above) the fastest lean on their rims, the lean going round and dying away.
    const lean = tip > 0 && lies && !landed && r(10) > 1 - ONE.share ? tip * Math.PI * 2 * Math.exp(-f.lain / ONE.settle) : 0
    const round = (r(11) + f.lain * ONE.turn) * Math.PI * 2
    E.set(lies ? lean * Math.cos(round) : spin * (0.6 + r(5)) * tumble, lies ? lean * Math.sin(round) : spin * 0.7 * r(6) * tumble, r(7) * Math.PI * 2)
    P.set((x0 + vx * along + inX) * BALL, -(vy * along + foreY) * BALL, (zAt + COIN.thick * 0.5 + (lies ? COIN.r * k * Math.sin(lean) : COIN.r * 0.6 * (landed ? tumble : 1))) * BALL)
    Q.setFromEuler(E)
    if (near > 0 && !lies) {
      // Out of its tumble to the tip: to one side, a part of it to the front (the page's y grows to the front; the part's own y is the other way).
      const tau = landTip * (0.8 + 0.4 * r(14))
      T3.set((r(13) < 0.5 ? -1 : 1) * Math.sin(tau) * Math.cos(landLean), -Math.sin(tau) * Math.sin(landLean), Math.cos(tau))
      if (landed) N3.copy(T3).lerp(UP, 1 - left).normalize()
      else {
        N3.copy(UP).applyQuaternion(Q)
        if (N3.dot(T3) < 0) N3.negate()
        N3.lerp(T3, near * near * (3 - 2 * near)).normalize()
      }
      Q.setFromUnitVectors(UP, N3).multiply(Q2.setFromAxisAngle(UP, r(7) * Math.PI * 2))
    }
    mesh.setMatrixAt(made++, M.compose(P, Q, S.set(k, k, k)))
  }
  for (let i = 0; i < count; i++) one(i, rnd(seed, i) * COIN.burst)
  if (flow > 0) {
    const from = stay || lands ? 0 : Math.max(0, Math.ceil((age - COIN.burst - life) * flow))
    const to = Math.floor(Math.min(age, stop) * flow)
    for (let j = from; j <= to; j++) one(1000 + j, COIN.burst + j / flow)
  }
  mesh.count = made
  mesh.instanceMatrix.needsUpdate = true
}

const A3 = new THREE.Vector3()
const B3 = new THREE.Vector3()
const D3 = new THREE.Vector3()
const UP3 = new THREE.Vector3(0, 0, 1)
const SIDE3 = new THREE.Vector3(1, 0, 0)
const Y3 = new THREE.Vector3()
const M3 = new THREE.Vector3()
const Z3 = new THREE.Vector3()
const R4 = new THREE.Matrix4()
function poseFlock(o: THREE.Object3D, s: Shape): void {
  const mesh = o as THREE.InstancedMesh
  const v = s.v ?? []
  const n = v[0] ?? 0
  const level = v[4] ?? 0
  const count = Math.round(v[5] ?? 0)
  const lag0 = v[6] ?? 0, lag1 = v[7] ?? 1
  const round = Math.max(1, v[8] ?? 30)
  const wide = v[9] ?? 0
  const under = v[10] ?? 0
  const floor = (v[11] ?? -1e6) * BALL
  const streak = v[15] ?? 0
  // The mouth the flock runs into, in the shape's own room; none of it is drawn past it.
  const mouthed = (v[16] ?? 0) > 0
  M3.set((v[17] ?? 0) * BALL, -(v[18] ?? 0) * BALL, (v[19] ?? 0) * BALL)
  const cone = v[20] ?? 0, small = v[21] ?? 1, deep = Math.max(1e-3, (v[22] ?? 1) * BALL), ring = v[24] ?? 0, past = (v[25] ?? 0) * BALL, flat = v[26] ?? 1
  // A flock that comes once, and how far before him its coins may run (balls; under 0: as far as they go).
  const once = v[27] ?? 0, ahead = v[28] ?? -1, wait = v[29] ?? 0, run0 = v[30] ?? 0, run1 = v[31] ?? 0
  // How its coins gain on him (balls a frame more each frame), their size against the plain coin, and the wall they keep to beside him: `hug`
  // balls from his way, on the two sides `side` (an angle about his way) points to and away from.
  const gain = v[32] ?? 0, size = (v[33] ?? 0) > 0 ? v[33]! : 1, hug = v[34] ?? 0, side = v[35] ?? 0
  // The lane before him that the flock keeps clear: so many balls to each side of his way.
  const lane = (v[38] ?? 0) * BALL
  // THE SAME FEW GO PAST HIM: for
  // `pass` frames after it sets out a coin of a flock that comes once goes evenly, so that it is behind him, level with him and before him on
  // three frames; only then it gains. `thin`: beside him it lies FLAT AGAINST THE WALL (seen on its edge from the side, a dash of gold in the
  // little room past his glass) and counts as so much of a coin for the keep-clear rule.
  const pass = v[39] ?? 0, thin = v[40] ?? 0
  // A few that travel with him (`trail`: balls a frame by which they fall back behind him; 0: none do).
  const trail = v[41] ?? 0
  // From the frame `leave` on each of them loses its go: `loss` balls a frame more on every frame; one that is `shut` balls behind him or
  // farther is hidden in the cap it came from and is not drawn.
  // THE LOSS IS COUNTED IN WHOLE FRAMES (a coin that fell back fast was
  // smeared pale by the open shutter and its fall read as a fade): through all the moments of one frame a coin keeps the place that frame gives
  // it, so it is whole and gold on every frame until the collar hides it, and it moves from frame to frame.
  const lost = (v[42] ?? -1) >= 0 ? Math.max(0, Math.floor(n) - v[42]!) : 0, loss = v[43] ?? 0, shut = v[44] ?? 0
  // He is at this shape's own place: nothing of it is drawn over his ball.
  ;(mesh.userData.hero as { value: THREE.Vector4 }).value.set(0, 0, 0, BALL / 2)
  ;(mesh.userData.near as { value: number }).value = v[13] ?? 1
  ;(mesh.userData.grain as { value: number }).value = GRAIN.coin * ((v[33] ?? 0) > 0 ? v[33]! : 1) * ((v[40] ?? 0) > 0 ? v[40]! : 1)
  ;(mesh.userData.band as { value: number }).value = (v[23] ?? 0) > 0 ? v[23]! : KEEP_BAND
  runFill((mesh.userData.off as { value: THREE.Vector4[] }).value, s, (v[36] ?? 0) > 0, v[37] ?? 0)
  // His way in the shape's own room (the page's y runs the other way), and two ways across it.
  D3.set(v[1] ?? 0, -(v[2] ?? 1), v[3] ?? 0).normalize()
  A3.crossVectors(D3, Math.abs(D3.z) > 0.95 ? SIDE3 : UP3).normalize()
  B3.crossVectors(D3, A3).normalize()
  const cap = mesh.instanceMatrix.count
  let made = 0
  for (let i = 0; i < count && made < cap; i++) {
    if (i >= count * level) break
    const r = (k: number): number => rnd(7001 + k * 101, i)
    if (trail > 0) {
      // It keeps its own place behind his middle and near his line, falls back a little frame by frame, and shows its face to the lens that rides
      // beside the pipe (the lens looks across his way and across the side the flock is given), rocking a little: the same coin on every frame.
      Y3.copy(A3).multiplyScalar(Math.cos(side)).addScaledVector(B3, Math.sin(side))
      const back = lag0 + trail * (1 + 1.5 * i) * n + 0.5 * loss * lost * (lost + 1)
      if (shut > 0 && back >= shut) continue
      P.copy(D3).multiplyScalar(-back * BALL).addScaledVector(Y3, wide * Math.sin((i * Math.PI * 2) / 3) * BALL)
      P.z -= under * BALL
      Z3.crossVectors(D3, Y3)
      E.set(0.3 * Math.sin(n * 1.3 + i * 2.1), 0.3 * Math.sin(n * 0.9 + i * 4.4), n * 0.6 + i)
      mesh.setMatrixAt(made++, M.compose(P, Q.setFromRotationMatrix(R4.makeBasis(D3, Y3, Z3)).multiply(Q2.setFromEuler(E)), S.set(size, size, size)))
      continue
    }
    // A coin of a flock that comes once sets out within `once` frames and runs its way one time, from `lag0` behind him to `lag1`; else it comes
    // again, round after round.
    const went = n - wait - r(1) * once
    const late = Math.max(0, went - pass)
    const ran = once > 0 ? mix(run0, run1, r(2)) * went + 0.5 * gain * (pass > 0 ? late * late : went * went * Math.sign(went)) : 0
    const u = once > 0 ? ran / Math.max(1e-4, lag0 - lag1) : (r(1) + (n / round) * (0.6 + 0.8 * r(2))) % 1
    if (u < 0 || u >= 1) continue
    const lag = (once > 0 ? lag0 - ran : mix(lag0, lag1, u)) * BALL
    const turn = hug > 0 ? side + (r(3) < 0.5 ? 0 : Math.PI) + (r(4) - 0.5) * 0.5 : r(3) * Math.PI * 2 + n * 0.07 * (r(4) - 0.5)
    // How far up the table from the mouth the coin is, along his way (a flock with a mouth is a funnel that closes on it).
    const up = mouthed ? Math.max(0, (M3.x * D3.x + M3.y * D3.y) / Math.max(1e-4, Math.hypot(D3.x, D3.y)) + lag) : 0
    // Beside him a coin of a flock that hugs keeps to the wall, where there is room for it past his round glass; behind and before him it runs
    // inside the pipe, `wide` balls from his way. `beside`: 1 level with him, 0 from 1.4 balls behind or before his middle.
    const beside = clamp01((1.4 - Math.abs(lag) / BALL) / 0.6)
    const out = mouthed ? (wide * BALL + cone * up) * (ring + (1 - ring) * Math.sqrt(r(5))) : hug > 0 ? mix(wide, hug, beside) * BALL : wide * Math.sqrt(r(5)) * (0.45 + 0.55 * u) * BALL
    // It comes in small at the front of the flock and goes out small at its tail.
    const k0 = once > 0 ? Math.min(1, ran / 0.3, (lag0 - ran - lag1) / 0.8) : Math.min(1, u / 0.1, (1 - u) / 0.22)
    if (k0 <= 0) continue
    // Level with him and before him no coin lies on his lane: it keeps to its own side of it (it comes in from behind him over a ball).
    const across = Math.cos(turn) * out
    const aside = lane > 0 ? mix(across, (across < 0 ? -1 : 1) * Math.max(Math.abs(across), lane), clamp01(1 - lag / BALL)) : across
    P.copy(D3).multiplyScalar(-lag).addScaledVector(A3, aside).addScaledVector(B3, Math.sin(turn) * out * flat)
    P.z = Math.max(P.z - under * BALL, floor + COIN.r * BALL)
    // It is `size` of a coin wherever it is.
    let k = k0 * size
    if (ahead >= 0) {
      // Near the farthest it may run before him it grows small and is gone.
      k *= clamp01((ahead + lag / BALL) / 0.6)
      if (k <= 0) continue
    }
    if (mouthed) {
      const short = -((P.x - M3.x) * D3.x + (P.y - M3.y) * D3.y) / Math.max(1e-4, Math.hypot(D3.x, D3.y))
      // It is whole to the mouth's middle and gone `past` balls beyond it, sinking into the mouth.
      if (short + past <= 0) continue
      const into = Math.min(1, (short + past) / Math.max(1e-4, past))
      k *= into * mix(1, small, Math.min(1, up / deep))
      P.z -= (1 - into) * 1.1 * BALL
    }
    if (streak > 0) {
      // A streak: the coin as the eye has it in one frame of so fast a fall: drawn out along the way, its face rolled about the way.
      // Beside him, flat against the wall: its face is turned to the wall (its edge to the lens that rides beside the pipe).
      const roll = thin > 0 && hug > 0 && beside > 0.5 ? turn + Math.PI / 2 : r(8) * Math.PI * 2 + n * 0.5 * (0.6 + r(6))
      Y3.copy(A3).multiplyScalar(Math.cos(roll)).addScaledVector(B3, Math.sin(roll))
      Z3.crossVectors(D3, Y3)
      Q.setFromRotationMatrix(R4.makeBasis(D3, Y3, Z3))
      mesh.setMatrixAt(made++, M.compose(P, Q, S.set(k * streak, k, k)))
      continue
    }
    E.set(n * 0.42 * (0.6 + r(6)), n * 0.3 * r(7), r(8) * Math.PI * 2)
    mesh.setMatrixAt(made++, M.compose(P, Q.setFromEuler(E), S.set(k, k, k)))
  }
  mesh.count = made
  mesh.instanceMatrix.needsUpdate = true
}

// The gold flood: the light on the floor running out from the doorway, the doorway itself standing full of light, and a halo with rays round it.
function goldObject(): THREE.Object3D {
  const group = new THREE.Group()
  const uniforms = { uK: { value: 0 }, uTime: { value: 0 }, uDoor: { value: new THREE.Vector2(BALL, BALL) }, uHero: { value: new THREE.Vector4() } }
  // Open round him: how far from his middle the lens sees a point pass, at his own depth (as in the gold panes).
  const OPEN = /* glsl */ `(uHero.w > 0.0 ? smoothstep(${(JACKPOT.open[0]! * BALL).toFixed(1)}, ${(JACKPOT.open[1]! * BALL).toFixed(1)}, length(vSeen.xy / vSeen.z - vHim.xy / vHim.z) * abs(vHim.z)) : 1.0)`
  // The floor: a sheet from the doorway (v = 0) out to the flood's end (v = 1), u from -1 to 1 across.
  const SEG = 14
  const at: number[] = []
  const idx: number[] = []
  for (let j = 0; j <= SEG; j++) for (let i = 0; i <= SEG; i++) at.push((i / SEG) * 2 - 1, j / SEG, 0)
  for (let j = 0; j < SEG; j++) for (let i = 0; i < SEG; i++) { const a = j * (SEG + 1) + i; idx.push(a, a + 1, a + SEG + 1, a + 1, a + SEG + 2, a + SEG + 1) }
  const sheet = new THREE.BufferGeometry()
  sheet.setAttribute('position', new THREE.BufferAttribute(new Float32Array(at), 3))
  sheet.setIndex(idx)
  const floor = quiet(new THREE.Mesh(sheet, new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
uniform vec2 uDoor;
uniform vec4 uHero;
varying vec2 vUv;
varying vec3 vSeen;
varying vec3 vHim;
void main() {
  vUv = position.xy;
  float half = uDoor.x * 0.5 * (1.0 + ${GOLD.spread.toFixed(2)} * position.y);
  vec3 p = vec3(position.x * half, -position.y * ${(GOLD.run * BALL).toFixed(1)}, 1.5);
  vec4 q = modelViewMatrix * vec4(p, 1.0);
  vSeen = q.xyz;
  vHim = (modelViewMatrix * vec4(uHero.xyz, 1.0)).xyz;
  gl_Position = projectionMatrix * q;
}`,
    fragmentShader: /* glsl */ `
uniform float uK;
uniform float uTime;
uniform vec4 uHero;
varying vec2 vUv;
varying vec3 vSeen;
varying vec3 vHim;
${NOISE}
void main() {
  float across = 1.0 - smoothstep(0.35, 1.0, abs(vUv.x));
  float along = pow(1.0 - vUv.y, 1.5) * smoothstep(0.0, 0.03, vUv.y);
  // The light pours: bands of it run out from the door, never the same on two frames.
  float pour = 0.55 + 0.45 * noise(vec2(vUv.x * 5.0, vUv.y * 4.0 - uTime * 9.0)) + 0.25 * noise(vec2(vUv.x * 13.0 + 3.0, vUv.y * 9.0 - uTime * 15.0));
  float l = across * along * pour * uK * ${OPEN};
  gl_FragColor = vec4(vec3(1.25, 0.82, 0.28) * l, 0.0);
}`,
    ...LIGHT
  })), 7)
  group.add(floor)
  // The doorway: a sheet standing in it, full of light, soft at its edges.
  const door = quiet(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
uniform vec2 uDoor;
uniform vec4 uHero;
varying vec2 vUv;
varying vec3 vSeen;
varying vec3 vHim;
void main() {
  vUv = uv;
  vec3 p = vec3(position.x * uDoor.x * 1.06, -3.0, (position.y + 0.5) * uDoor.y * 1.04);
  vec4 q = modelViewMatrix * vec4(p, 1.0);
  vSeen = q.xyz;
  vHim = (modelViewMatrix * vec4(uHero.xyz, 1.0)).xyz;
  gl_Position = projectionMatrix * q;
}`,
    fragmentShader: /* glsl */ `
uniform float uK;
uniform float uTime;
uniform vec4 uHero;
varying vec2 vUv;
varying vec3 vSeen;
varying vec3 vHim;
${NOISE}
void main() {
  float edge = smoothstep(0.0, 0.08, vUv.x) * smoothstep(0.0, 0.08, 1.0 - vUv.x) * smoothstep(0.0, 0.05, 1.0 - vUv.y);
  // Gold, never white: strongest at the sill, and it pours, so that the doorway is not the same on two frames.
  float pour = 0.5 + 0.5 * noise(vec2(vUv.x * 4.0 + 2.0, vUv.y * 3.0 + uTime * 11.0));
  float l = edge * mix(0.45, 1.0, pow(1.0 - vUv.y, 1.4)) * (0.55 + 0.45 * pour) * uK * ${OPEN};
  gl_FragColor = vec4(vec3(0.74, 0.47, 0.13) * l, 0.3 * l);
}`,
    ...LIGHT
  })), 8)
  group.add(door)
  // The halo: it faces the lens, stands at the doorway's middle, and its rays turn.
  const halo = quiet(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
uniform vec2 uDoor;
uniform vec4 uHero;
varying vec2 vUv;
varying vec3 vSeen;
varying vec3 vHim;
void main() {
  vUv = position.xy;
  vec4 c = modelViewMatrix * vec4(0.0, -${(0.3 * BALL).toFixed(1)}, uDoor.y * 0.5, 1.0);
  vSeen = c.xyz + vec3(position.xy * ${(GOLD.halo * BALL).toFixed(1)}, 0.0);
  vHim = (modelViewMatrix * vec4(uHero.xyz, 1.0)).xyz;
  gl_Position = projectionMatrix * vec4(vSeen, 1.0);
}`,
    fragmentShader: /* glsl */ `
uniform float uK;
uniform float uTime;
uniform vec4 uHero;
varying vec2 vUv;
varying vec3 vSeen;
varying vec3 vHim;
${NOISE}
void main() {
  float d = length(vUv);
  float a = atan(vUv.y, vUv.x);
  float rays = noise(vec2(a * 5.0 + uTime * 1.7, 1.0 + uTime * 3.1)) * 0.6 + noise(vec2(a * 11.0 - uTime * 2.6, 7.0)) * 0.4;
  float core = exp(-d * d * 9.0);
  float beam = pow(max(0.0, 1.0 - d), 2.2) * smoothstep(0.42, 0.8, rays);
  float l = (core * 0.16 + beam * 0.42) * uK * ${OPEN};
  gl_FragColor = vec4(vec3(1.3, 0.86, 0.3) * l, 0.0);
}`,
    ...LIGHT
  })), 9)
  group.add(halo)
  group.userData.uniforms = uniforms
  return group
}

// The gold in a floor's windows: a sheet standing on the glass, a pane to every window and two panes high, each pane flickering on its own.
function bandObject(): THREE.Object3D {
  return quiet(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    uniforms: { uK: { value: 0 }, uTime: { value: 0 }, uBox: { value: new THREE.Vector3(BALL, BALL, 1) }, uSeed: { value: 0 }, uHero: { value: new THREE.Vector4() }, uGap: { value: 0 } },
    vertexShader: /* glsl */ `
uniform vec3 uBox;
uniform vec4 uHero;
varying vec2 vUv;
varying vec3 vSeen;
varying vec3 vHim;
void main() {
  vUv = uv;
  vec4 p = modelViewMatrix * vec4(position.x * uBox.x, -1.5, position.y * uBox.y, 1.0);
  // As the lens sees them: this point of the sheet, and his middle behind it.
  vSeen = p.xyz;
  vHim = (modelViewMatrix * vec4(uHero.xyz, 1.0)).xyz;
  gl_Position = projectionMatrix * p;
}`,
    fragmentShader: /* glsl */ `
uniform float uK;
uniform float uTime;
uniform vec3 uBox;
uniform float uSeed;
uniform float uGap;
uniform vec4 uHero;
varying vec2 vUv;
varying vec3 vSeen;
varying vec3 vHim;
${NOISE}
void main() {
  // Open round him: how far from his middle the lens sees this point pass, at his own depth.
  float by = length(vSeen.xy / vSeen.z - vHim.xy / vHim.z) * abs(vHim.z);
  float open = uHero.w > 0.0 ? smoothstep(${(JACKPOT.open[0]! * BALL).toFixed(1)}, ${(JACKPOT.open[1]! * BALL).toFixed(1)}, by) : 1.0;
  vec2 cell = vec2(vUv.x * uBox.z, vUv.y * 2.0);
  vec2 f = fract(cell);
  float pane = smoothstep(0.0, 0.14, f.x) * smoothstep(0.0, 0.14, 1.0 - f.x) * smoothstep(0.0, 0.1, f.y) * smoothstep(0.0, 0.1, 1.0 - f.y);
  float own = 0.62 + 0.38 * noise(vec2(floor(cell.x) * 3.7 + floor(cell.y) * 11.3 + uSeed * 5.1, uTime * 14.0));
  // The panes of his column are gone once he is out of the house: no gold stands in the hole.
  float l = pane * own * uK * open * step(uGap, abs(vUv.x - 0.5) * uBox.x);
  gl_FragColor = vec4(vec3(1.15, 0.78, 0.26) * l, 0.34 * l);
}`,
    ...LIGHT
  })), 7)
}

// The flash: one sheet that faces the lens. A burst round the blow, a ring that runs out, rays; open where his ball is, on every frame.
function flashObject(): THREE.Object3D {
  return quiet(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: { uAge: { value: 0 }, uGold: { value: 0 }, uHero: { value: new THREE.Vector3() }, uSize: { value: 1 }, uFill: { value: -1 }, uWhite: { value: 1 }, uOpen: { value: 1 }, uRound: { value: 0 }, uSoft: { value: 0 }, uReach: { value: 1 }, uTail: { value: new THREE.Vector4() } },
    vertexShader: /* glsl */ `
uniform vec3 uHero;
uniform float uSize;
uniform float uFill;
uniform float uRound;
uniform vec4 uTail;
varying vec2 vUv;
varying vec2 vHero;
varying vec2 vTail;
varying vec2 vFrame;
varying float vDeep;
varying float vDeepTail;
void main() {
  vUv = position.xy;
  vFrame = vec2(0.0);
  vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  vec4 h = modelViewMatrix * vec4(uHero, 1.0);
  // His ball's middle on this sheet: where the line from the lens to him crosses it.
  vHero = (h.xy * (c.z / h.z) - c.xy) / (uSize * ${(FLASH.size * BALL).toFixed(1)});
  // How much smaller a thing at his depth is seen than one on the sheet.
  vDeep = h.z / c.z;
  // Where his fire ends, on this sheet, and how deep it lies (a white that opens along his fire).
  vec4 t = modelViewMatrix * vec4(uTail.xyz, 1.0);
  vTail = (t.xy * (c.z / min(t.z, -1e-3)) - c.xy) / (uSize * ${(FLASH.size * BALL).toFixed(1)});
  vDeepTail = min(t.z, -1e-3) / c.z;
  // A flash that stands ROUND HIM: its middle is where the lens sees him, at the sheet's own depth.
  if (uRound > 0.0) { c.xy = h.xy * (c.z / h.z); vHero = vec2(0.0); }
  gl_Position = projectionMatrix * vec4(c.xyz + vec3(position.xy * uSize * ${(FLASH.size * BALL).toFixed(1)}, 0.0), 1.0);
  if (uFill >= 0.0) {
    // The white that opens from the blow: the sheet is the whole frame, before everything; the flash keeps its place and size on it.
    vec4 pc = projectionMatrix * c;
    vec2 mid = pc.xy / pc.w;
    vec2 half2 = vec2(projectionMatrix[0][0], projectionMatrix[1][1]) * uSize * ${(FLASH.size * BALL).toFixed(1)} / pc.w;
    vUv = (position.xy - mid) / half2;
    // The way from the blow in the frame, in half heights of the picture.
    vFrame = (position.xy - mid) * vec2(projectionMatrix[1][1] / projectionMatrix[0][0], 1.0);
    // A blow behind the lens has no place in the picture: no white from it.
    if (pc.w <= 0.0) vFrame = vec2(1e4);
    gl_Position = vec4(position.xy, -0.999, 1.0);
  }
}`,
    fragmentShader: /* glsl */ `
uniform float uAge;
uniform float uGold;
uniform float uSize;
uniform float uFill;
uniform float uWhite;
uniform float uOpen;
uniform float uRound;
uniform float uSoft;
uniform float uReach;
uniform vec4 uTail;
varying vec2 vUv;
varying vec2 vHero;
varying vec2 vTail;
varying vec2 vFrame;
varying float vDeep;
varying float vDeepTail;
${NOISE}
void main() {
  float d = length(vUv);
  float a = atan(vUv.y, vUv.x);
  float u = uFill >= 0.0 ? 1.0 - uWhite : uAge / ${FLASH.life.toFixed(1)};
  float die = (1.0 - u) * (1.0 - u);
  float hole = uFill >= 0.0 ? smoothstep(${FILL.rim[0].toFixed(2)}, ${FILL.rim[1].toFixed(2)}, length(vUv - vHero) * uSize * vDeep * ${FLASH.size.toFixed(2)}) : smoothstep(${(FLASH.hole / FLASH.size).toFixed(3)}, ${((FLASH.hole * 1.9) / FLASH.size).toFixed(3)}, length(vUv - vHero) * uSize);
  hole = mix(1.0, hole, uOpen);
  // HIS FIRE IS SEEN GOING INTO THE MOUTH: where the caller gives the place his fire ends, the white is open
  // along it too, from his glass back to that place: as wide as his glass at him, narrower at its end, its edge soft and torn, never the same on
  // two frames. Without that place the white leaves open no more than his own glass.
  if (uFill >= 0.0 && uTail.w > 0.5 && uOpen > 0.5) {
    vec2 back = vTail - vHero;
    float along = clamp(dot(vUv - vHero, back) / max(1e-6, dot(back, back)), 0.0, 1.0);
    float wide = mix(1.0, ${FILL.tail[0].toFixed(2)}, along) * (${FILL.tail[1].toFixed(2)} + ${(1 - FILL.tail[1]).toFixed(2)} * 2.0 * noise(vec2(along * 6.0, 4.0 + floor(uAge) * 2.7)));
    float off2 = length(vUv - vHero - back * along) * uSize * mix(vDeep, vDeepTail, along) * ${FLASH.size.toFixed(2)};
    hole = min(hole, smoothstep(${FILL.rim[0].toFixed(2)} * wide, ${FILL.rim[1].toFixed(2)} * wide * ${FILL.tail[2].toFixed(2)}, off2));
  }
  float core = exp(-d * d * mix(16.0, 7.0, u)) * die * 1.8;
  float ringAt = 0.2 + 0.8 * (1.0 - (1.0 - u) * (1.0 - u));
  // A glow that stands (the gold in the drain's mouth) has no ring: it is light, not a drawn round.
  float ring = exp(-pow((d - ringAt) * 16.0, 2.0)) * die * (1.0 - u) * (1.0 - uSoft);
  float rays = smoothstep(0.5, 0.85, noise(vec2(a * 7.0, 3.0 + floor(uAge) * 1.7))) * pow(max(0.0, 1.0 - d), 1.5) * die;
  // A flash that stands round him has NO RING OF WHITE round his glass (it read as a drawn circle and as a band louder
  // than the glass): it is the core and its rays, and round him the rays are short and thin.
  float l = (core + rays * (uRound != 0.0 ? 0.45 : uFill >= 0.0 ? ${(0.9 * FILL.rays).toFixed(3)} : 0.9) + ring * 0.8) * hole;
  // The light the white's burst adds (its core, its rays) dies within two balls of the blow: past that it lights nothing of the table.
  // It comes up with the white: on the blow's own frame it is as far in as the white is.
  if (uFill >= 0.0) l *= mix(smoothstep(${(2 / FLASH.size).toFixed(3)}, ${(1 / FLASH.size).toFixed(3)}, d * uSize) * clamp(uFill, 0.0, 1.0), 1.0, uGold);
  // The gold flash stays gold: it is never brighter than the gold of the doorway, so it does not burn out to white.
  l = mix(l, min(l, 0.85), uGold);
  vec3 hue = mix(vec3(1.5, 1.45, 1.32), vec3(1.0, 0.74, 0.27), uGold);
  // The white that opens from the blow: a round of white that runs out from the blow's place to the frame's last corner, then the whole frame.
  // It is A BURST, round and torn, never a disc with an edge: it falls off evenly from the blow with no line where it ends, reaches farther on
  // some bearings than on others (never the same on two frames), and runs out past the frame's corners as it comes whole.
  vec2 bearing = vFrame / max(1e-4, length(vFrame));
  float tornAt = ${FILL.torn[0].toFixed(2)} + ${FILL.torn[1].toFixed(2)} * noise(bearing * 2.6 + vec2(5.0 + floor(uAge) * 1.9, 3.0)) + ${FILL.torn[2].toFixed(2)} * noise(bearing * 7.0 + vec2(2.0, 8.0 + floor(uAge) * 3.1));
  float reach = pow(clamp(uFill, 0.0, 1.0), ${FILL.grow.toFixed(2)}) * ${FILL.most.toFixed(2)} * uReach * tornAt;
  float run = length(vFrame) / max(1e-4, reach);
  // THE WHITE IS NEVER A CARD: whole, it is still the torn round burst, at its largest reach. The gold keeps the whole frame.
  float white = uFill >= 1.0 && uGold > 0.5 ? 1.0 : uFill > 0.0 ? exp(-run * run * run * run * ${FILL.fall.toFixed(1)}) : 0.0;
  // The gold is light laid on the picture, as it was. The white is a cover: it hides the picture where the burst is and lights nothing outside it;
  // it dies as the gold does.
  float lit = ${FILL.white.toFixed(1)} * white * hole;
  float cover = (1.0 - uGold) * min(1.0, lit) * (uFill >= 1.0 ? uWhite * uWhite : 1.0);
  gl_FragColor = vec4(hue * l * (1.0 - cover) + vec3(1.0, 0.8, 0.42) * uGold * lit * (uFill >= 1.0 ? uWhite * uWhite : 1.0) + vec3(${FILL.white.toFixed(1)}) * cover, cover);
}`,
    ...LIGHT
  })), 9)
}

// The glass: one body for every shard of a break. A shard is a thin splinter of four corners (never an arrowhead), bright along its edges, flashing as it turns to the lens.
function shardsObject(count: number): THREE.Object3D {
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-0.62, -0.14, 0, 0.5, -0.3, 0, 0.66, 0.1, 0, -0.4, 0.3, 0]), 3))
  geo.setAttribute('aCorner', new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0]), 3))
  geo.setIndex([0, 1, 2, 0, 2, 3])
  const mat = new THREE.ShaderMaterial({
    uniforms: { payHero: { value: new THREE.Vector4() }, payNear: { value: 1 }, payGrain: { value: GRAIN.shard }, payBand: { value: KEEP_BAND }, uGold: { value: 0 }, uDark: { value: 0 } },
    vertexShader: /* glsl */ `
attribute vec3 aCorner;
varying vec3 vCorner;
varying float vFace;
${KEEP}
void main() {
  vCorner = aCorner;
  vec4 middle = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  vec4 c = modelViewMatrix * instanceMatrix * vec4(position * payKeepAt(middle), 1.0);
  vec3 nrm = normalize((modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 1.0, 0.0)).xyz);
  vFace = abs(dot(nrm, normalize(-c.xyz)));
  gl_Position = projectionMatrix * c;
}`,
    fragmentShader: /* glsl */ `
uniform float uGold;
uniform float uDark;
varying vec3 vCorner;
varying float vFace;
void main() {
  float edge = 1.0 - smoothstep(0.0, 0.12, min(min(vCorner.x, 1.0 - vCorner.x), min(vCorner.y, 1.0 - vCorner.y)));
  float glint = pow(vFace, 9.0);
  // A shard with a body (uDark) is pale glass all over, not an outline: lighter than a grey wall behind it.
  float l = mix(0.12, 0.34, uGold) + mix(0.42, 0.8, uGold) * edge + mix(1.1, 2.0, uGold) * glint + 1.4 * uDark;
  gl_FragColor = vec4(mix(vec3(0.62, 0.92, 0.98), vec3(1.25, 0.88, 0.38), uGold) * l, min(1.0, mix(0.16, 0.3, uGold) + 0.22 * edge + uDark));
}`,
    ...LIGHT
  })
  const mesh = quiet(new THREE.InstancedMesh(geo, mat, count), 8)
  mesh.count = 0
  return mesh
}
function poseShards(o: THREE.Object3D, s: Shape): void {
  const mesh = o as THREE.InstancedMesh
  const v = s.v ?? []
  const age = v[0] ?? -1
  const b = BREAKS[v[1] ?? -1]
  if (!b) { mesh.count = 0; return }
  const wx = v[2] ?? 0, wy = v[3] ?? 0, wz = v[4] ?? 0
  const drop = v[5] ?? -1
  ;((mesh.material as THREE.ShaderMaterial).uniforms.payHero!.value as THREE.Vector4).set(v[6] ?? 0, v[7] ?? 0, v[8] ?? 0, (v[9] ?? 0) > 0 ? BALL / 2 : 0)
  ;(mesh.material as THREE.ShaderMaterial).uniforms.uGold!.value = b.gold
  // `dark`: how much of what lies behind it a shard takes away, so that it has a body and an edge against a pale wall.
  ;(mesh.material as THREE.ShaderMaterial).uniforms.uDark!.value = b.dark
  // Small glass may come nearer the lens than a coin may before it is held back (`near`: the share of the two distances that stands for this break).
  ;(mesh.material as THREE.ShaderMaterial).uniforms.payNear!.value = b.near
  ;(mesh.material as THREE.ShaderMaterial).uniforms.payGrain!.value = b.grain
  ;(mesh.material as THREE.ShaderMaterial).uniforms.payBand!.value = b.band
  const seed = (v[1] ?? 0) * 3571 + 29 + (v[10] ?? 0) * 977
  const g = GLASS.fall / (FPS * FPS)
  const flat = Math.hypot(wx, wy)
  // Across his way on the page: the glass stood across it.
  const ax = flat > 0.001 ? -wy / flat : 1
  const ay = flat > 0.001 ? wx / flat : 0
  let made = 0
  for (let i = 0; i < b.count; i++) {
    const r = (k: number): number => rnd(seed + k * 131, i)
    // Where the piece stood in the glass, and how it is thrown: on his way, a share of his speed, scattered to the sides and up; the middle pieces fastest.
    // `edges`: the glass stands at the opening's two edges, half of it at each, and is thrown outward from them: a cluster to each side of him.
    const u = b.edges ? (i % 2 ? 1 : -1) * (1 - b.rim * r(1)) : r(1) * 2 - 1
    const h = r(2)
    const hard = b.take * (0.25 + 0.95 * r(3)) * (1 - 0.35 * Math.abs(u))
    const side = (b.edges ? Math.sign(u) * (0.4 + 0.6 * r(4)) : u * 0.7 + (r(4) - 0.5) * 0.9) * b.scatter
    const vx = wx * hard + ax * side
    const vy = wy * hard + ay * side
    const vz = wz * hard + (b.down ? -0.5 * r(5) : (r(5) - 0.25) * 1.4) * b.scatter
    const z0 = (h - 0.5) * b.high
    // It flies until it meets the floor; there it is gone.
    const hit = Math.sqrt(Math.max(0, vz * vz + 2 * g * (z0 - drop)))
    const land = (vz + hit) / g
    const t = Math.min(age, land)
    const k = Math.min(1, (b.life - age) / (b.life < GLASS.fade ? b.life / 3 : GLASS.fade), age > land ? 1 - (age - land) / 4 : 1)
    if (k <= 0) continue
    const size = mix(b.size[0], b.size[1], r(6) * r(6)) * BALL * k
    P.set((ax * u * b.wide * 0.5 + vx * t) * BALL, -(ay * u * b.wide * 0.5 + vy * t) * BALL, (z0 + vz * t - (g * t * t) / 2) * BALL)
    E.set(r(7) * 6.3 + t * (0.25 + 0.5 * r(8)), r(9) * 6.3 + t * (0.2 + 0.45 * r(10)), r(11) * 6.3)
    mesh.setMatrixAt(made++, M.compose(P, Q.setFromEuler(E), S.set(size, size * (0.5 + 0.9 * r(12)), size)))
  }
  mesh.count = made
  mesh.instanceMatrix.needsUpdate = true
}

const kindOf = (s: Shape): string => s.id.split('.')[1] ?? ''
const maker: PartMaker = {
  key(s: Shape): string | null {
    const kind = kindOf(s)
    if (kind === 'coins') return `coins:${s.v?.[13] ?? COIN.most}`
    if (kind === 'flock') return `${(s.v?.[14] ?? 0) > 0 ? 'over' : 'coins'}:${s.v?.[12] ?? COIN.most}`
    if (kind === 'shards') return `shards:${BREAKS[s.v?.[1] ?? -1]?.count ?? 0}`
    if (kind === 'gold' || kind === 'flash' || kind === 'band') return kind
    return null
  },
  make(s: Shape): THREE.Object3D {
    const kind = kindOf(s)
    return kind === 'coins' ? coinsObject(s.v?.[13] ?? COIN.most) : kind === 'flock' ? coinsObject(s.v?.[12] ?? COIN.most, (s.v?.[14] ?? 0) > 0) : kind === 'shards' ? shardsObject(BREAKS[s.v?.[1] ?? -1]?.count ?? 1) : kind === 'gold' ? goldObject() : kind === 'band' ? bandObject() : flashObject()
  },
  pose(o: THREE.Object3D, s: Shape, ctx: RealContext): void {
    const v = s.v ?? []
    const kind = kindOf(s)
    if (kind === 'coins') poseCoins(o, s)
    else if (kind === 'flock') poseFlock(o, s)
    else if (kind === 'shards') poseShards(o, s)
    else if (kind === 'gold') {
      const k = v[0] ?? 0
      const u = o.userData.uniforms as { uK: THREE.IUniform; uTime: THREE.IUniform; uDoor: THREE.IUniform; uHero: THREE.IUniform }
      ;(u.uHero.value as THREE.Vector4).set(v[2] ?? 0, v[3] ?? 0, v[4] ?? 0, v[5] ?? 0)
      u.uK.value = k
      u.uTime.value = ctx.time
      ;(u.uDoor.value as THREE.Vector2).set(s.w, v[1] ?? BALL)
      // The true light of the flood: it stands before the doorway and lights what is near, breathing a little so that no two frames are lit alike.
      const turn = s.rot ?? 0
      const breath = 0.86 + 0.14 * Math.sin(ctx.time * 37)
      ctx.light({ x: s.x + s.w / 2 - Math.sin(turn) * GOLD.before * BALL, y: s.y + s.h / 2 + Math.cos(turn) * GOLD.before * BALL, z: s.z0 + GOLD.lift * BALL, colour: GOLD.colour, power: GOLD.power * k * breath, reach: GOLD.reach * BALL })
    } else if (kind === 'band') {
      const u = ((o as THREE.Mesh).material as THREE.ShaderMaterial).uniforms
      u.uK!.value = v[0] ?? 0
      u.uTime!.value = ctx.time
      ;(u.uBox!.value as THREE.Vector3).set(v[1] ?? BALL, v[2] ?? BALL, Math.max(1, v[3] ?? 1))
      u.uSeed!.value = v[4] ?? 0
      ;(u.uHero!.value as THREE.Vector4).set(v[5] ?? 0, v[6] ?? 0, v[7] ?? 0, v[8] ?? 0)
      u.uGap!.value = v[9] ?? 0
      // The floor's own light on what stands before it.
      ctx.light({ x: s.x, y: s.y + BAND.before * BALL, z: s.z0, colour: GOLD.colour, power: BAND.power * (v[0] ?? 0), reach: BAND.reach * BALL })
    } else if (kind === 'flash') {
      const u = ((o as THREE.Mesh).material as THREE.ShaderMaterial).uniforms
      const age = v[0] ?? 0
      u.uAge!.value = age
      u.uGold!.value = v[1] ?? 0
      ;(u.uHero!.value as THREE.Vector3).set(v[2] ?? 0, v[3] ?? 0, (v[5] ?? 0) > 0 ? (v[4] ?? 0) : 0)
      u.uSize!.value = v[6] ?? 1
      u.uFill!.value = v[7] ?? -1
      u.uWhite!.value = v[8] ?? 1
      u.uOpen!.value = (v[5] ?? 0) > 1 ? 0 : 1
      u.uRound!.value = v[9] ?? 0
      u.uSoft!.value = v[10] ?? 0
      u.uReach!.value = v[11] ?? 1
      ;(u.uTail!.value as THREE.Vector4).set(v[12] ?? 0, v[13] ?? 0, v[14] ?? 0, v[15] ?? 0)
      const die = ((v[7] ?? -1) >= 0 ? ((v[1] ?? 0) > 0 ? 1 : (v[8] ?? 1) * (v[11] ?? 1)) : Math.max(0, 1 - age / FLASH.life)) * ((v[9] ?? 0) !== 0 ? FLASH.round * Math.abs(v[9] ?? 0) : 1)
      ctx.light({ x: s.x, y: s.y, z: s.z0, colour: (v[1] ?? 0) > 0 ? GOLD.colour : [1, 0.95, 0.85], power: FLASH.power * die * die * (v[6] ?? 1), reach: FLASH.reach * BALL * (v[6] ?? 1) })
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
/** The scene's own real part: every shape this file pushes with the part `pinball-pay` is made here. */
export const parts: Record<string, PartMaker> = { [PART]: maker }
