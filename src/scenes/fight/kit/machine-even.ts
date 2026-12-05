import type { Emitter, PartMaker } from '../../../real/types'
import type { Draw, Spot, Where } from '../contract'
import { BORES, HIT, HOT, HULL, LEFT, OLD, ROCKET, SHED, act, arc, ease, glint, pointOf, rocket, sparks, type Flame, type Stance, type Stand } from './machine-acts'
import { bound53, parts } from './machine-beating'
import type { Machine } from './machine-stand'

// THE MACHINE STRUCK AND STRIKING BACK, bars 29 to 41 of the 53-bar cut: one file, one function for the thin cells of those bars.
// It CALLS the figure of the kit (machine-acts.ts) and changes nothing of it. What moves is what the figure has: its place, its lean (the old body's
// own frames of bracing, feet planted), its tip and its sag (the body turned or sunk over planted feet, the legs solved again), a shove of the whole
// posed figure (a skid: the feet scrape with it) and the levels of its eye and lamps. Nothing is added, taken away or coloured.
//
// THE CLOCK IS HANDED IN: this file imports no clock. A place is written as bar.beat of the 53-bar cut and asked of the clock it is given.
// KEYED SO FAR: bars 29 to 36 and bar 37 to its third beat. The later bars wait for their rows; outside the keyed bars the function answers with the nearest keyed frame.
//
// THE SWITCH: off, and with it off `machineEven` gives null, so a cell that asks it draws what it drew before.
// `thrown`: the clear lid over its cap is a part on trial; where it is false this file says nothing of a lid that flies off.
// `spun`: a turn of the hull under the kick is a move on trial; where it is false (as committed) the hull keeps its heading all the way.
export const EVEN: { on: boolean; thrown: boolean; spun: boolean } = { on: false, thrown: true, spun: false }

// The clock a caller hands in: the scene frame of a bar.beat of the 53-bar cut, and the frame of the 55-bar cut on the same place of the music
// (the kit reads what the body has lost, and its idle time, by that frame).
export interface Beats {
  at(name: string): number
  today(frame: number): { frame: number } | null
}
export type V3 = [number, number, number]

// ---- WHERE IT COMES FROM: the bars before leave it braced, leaned back over planted feet, on this stand ----
// `turns`: the beat its first moves end on; from there to `until` the moves are those of the bars it goes dark, bursts and fires in.
const ENTRY = { x: 700, y: 535, heading: LEFT, from: '29.1', turns: '35.1', until: '37.3' } as const

// ---- WHAT EACH OF HIS BLOWS DOES TO IT (no two alike) ----
// 29.1, a blow from below under the chin while it is leaned back: DRIVEN. The whole figure skids one foothold straight back, its feet scraping,
// and its nose is THROWN UP over the lean it came in with. It does not right itself: it REELS, the nose sinking back with a wobble, the body
// swaying over its feet so that a forefoot leaves the floor, reaches and comes down again, twice.
// 29.3+, 29.4, 29.4+, three fists on the helm while it reels, each a bigger answer of the whole body than the last, on the frame after the fist.
// Each knocks it back toward its deepest lean. The first SNAPS its head over to its right, feet planted. The second snaps it over to its left,
// further, the helm's lamps dip and the body is DRIVEN A WHOLE STEP to its left: one pair of feet is in the air on the frame after the fist and
// stamped down, the other pair follows. The third STAGGERS it: nose thrown up, top over, knees giving, eye stuttering, it is thrown a step
// further out past its footing, a pair of feet off the floor on the frame after the fist, and catches itself in a step back: four footfalls.
// (The way to its left is also what the floor asks: straight back along the line it comes in on, its right forefoot would be dragged through the
// foot plate of the pillar behind its right shoulder when it is next driven back.)
// 30.1 to 30.2, nobody strikes: it hangs at its lean a moment and FALLS level, lunging half a stride forward with two feet thrown out ahead to
// catch it; the nose dips, the knees take it and bounce; then it steps back onto its stand, lifting those two feet, and squares itself.
// 30.2+, a kick into the eye: DRIVEN FAR. The eye flares; it skids three footholds back, sinking on its legs, and the skid dies on 30.3, where its
// feet bite. It SHAKES the blow off as it stands up out of the sink, the eye guttering and then lit again, and braces low.
//
// A SKID is a shove of the posed figure, whole footholds long (the feet stand on a grid of FOOTHOLD pixels by the body's place, so the figure shoved a
// whole foothold is the figure standing one foothold on): fastest on the frame after the blow, dead when it ends. `sharp` is how much of it the
// first frame takes: the higher, the more (3 unless said).
export const FOOTHOLD = 40
// `frames` or `to`: how long it runs, or the beat it dies on. `feet`: where each foot stands when the skid starts, from the body's place (page pixels;
// 0 left fore, 1 right fore, 2 left hind, 3 right hind), read off the posed figure; they go with the shove. `late`: it is driven after its walk,
// from the stand the walk ends on. `air`: the feet that are off the floor through it (they go with the shove and scrape nothing).
const SKIDS: readonly { at: string; far: number; frames?: number; to?: string; sharp?: number; late?: boolean; air?: readonly number[]; feet: readonly (readonly [number, number])[] }[] = [
  { at: '29.1', far: 1 * FOOTHOLD, frames: 10, sharp: 7, feet: [[-158.8, 140.8], [-213.4, -151.8], [161.3, 189.5], [215.9, -200.8]] },
  { at: '30.2+', far: 3 * FOOTHOLD, to: '30.3', feet: [[-159.2, 143.9], [-213.6, -141.1], [161.2, 200.4], [215.6, -197.6]] },
  { at: '33.4', far: 1 * FOOTHOLD, frames: 12, sharp: 9, late: true, air: [1], feet: [[-173.1, 179.8], [-181.1, -187.9], [195, 192.2], [180.8, -193.5]] }
]
// The lean, by its share: 1 is the brace it comes in with, the deepest the body has; 0 is level. Between the beats named it goes smoothly (still on
// each beat); `hit` is a fist: from that beat the share jumps, most of it on the first frame, whole on the second. `after`: frames after the beat.
// Under `LEVELS.legs` of lean the legs go over from the brace's own to the standing ones, so the forefeet come down as the hull does.
// It hangs at its lean until `from` frames after the beat and then FALLS level, fast, and is down `after` frames after the beat.
const FALLS_LEVEL = { at: '30.1', from: 7, after: 15 } as const
const LEAN: readonly (readonly [at: string, share: number, hit?: number, after?: number])[] = [
  ['29.2', 0.76], ['29.2+', 0.88], ['29.3', 0.72], ['29.3+', 0.62, 0.82], ['29.4', 0.68, 0.96], ['29.4+', 0.55, undefined, -3], ['29.4+', 0.55, 1], ['30.1', 0.97, undefined, FALLS_LEVEL.from], [FALLS_LEVEL.at, 0, undefined, FALLS_LEVEL.after]
]
const LEVELS = { at: FALLS_LEVEL.at, after: FALLS_LEVEL.after, legs: 0.3, dips: 0.06, gives: 20, over: 8, every: 7, dies: 24 } as const
// The blow from below: the nose thrown up by `up` radians in two frames, over the lean; it sinks back over `sinks` frames, wobbling by `wobble`
// every `every` frames until the wobble has died after `dies`.
const REEL = { at: '29.1', up: -0.22, sinks: 34, wobble: 0.035, every: 11, dies: 56 } as const
// 29.2 and 29.2+, something hanging on to its crest: IT BUCKS, twice, to throw it off, the second time harder. It gathers itself over `winds`
// frames (the knees taking `crouch` pixels, the nose dipping by `dips`), then HEAVES over `heaves` frames from `after` frames after the beat,
// each of them as hard as the others: the nose thrown up and the top over to one side (`to`, radians: [nose down, top to its left]), the
// lean deeper by `leans`, the knees straight again; it comes back down over `down` frames (with `whips`: fastest on the first of them, so
// what hangs on is flung off as the heave ends). The body lurches with each heave, so that a pair of feet leaves the floor and stamps down
// again: the first time to its left, the second time to its right, the way its top goes over (the moves of `ASIDE` on those beats).
const BUCKS: readonly { at: string; after: number; winds: number; heaves: number; down: number; whips?: number; crouch: number; dips: number; leans: number; to: readonly [number, number] }[] = [
  { at: '29.2', after: 2, winds: 5, heaves: 3, down: 8, crouch: 12, dips: 0.03, leans: 0.09, to: [-0.14, 0.12] },
  { at: '29.2+', after: 1, winds: 5, heaves: 3, down: 6, whips: 2, crouch: 16, dips: 0.04, leans: 0.12, to: [-0.24, -0.18] }
]
// THE FRAMES IT HEAVES ON in each buck, first and last, and the last frame it is coming down again; for whoever is swung by it.
export function evenBucks(c: Beats): { from: number; until: number; down: number }[] {
  return BUCKS.map((b) => { const from = c.at(b.at) + b.after + 1; return { from, until: from + b.heaves - 1, down: from + b.heaves - 1 + b.down } })
}
// The tips laid over it, radians: [nose down, top to its left]. Up in two frames, back level in `down`. `after`: so many frames after the beat.
const TIPS: readonly { at: string; after?: number; to: readonly [number, number]; down: number }[] = [
  { at: '29.3+', to: [0, -0.2], down: 10 },
  { at: '29.4', to: [0, 0.28], down: 10 },
  { at: '29.4+', to: [-0.24, 0.2], down: 12 },
  { at: LEVELS.at, after: LEVELS.after, to: [LEVELS.dips, 0], down: LEVELS.over },
  { at: '30.3', after: 1, to: [0.06, 0], down: 20 },
  { at: '30.3', to: [0, 0.08], down: 3 },
  { at: '30.3', after: 4, to: [0, -0.07], down: 3 },
  { at: '30.3', after: 8, to: [0, 0.04], down: 4 },
  { at: '30.4', to: [-0.03, 0], down: 4 },
  { at: '30.4', after: 7, to: [0.045, 0], down: 6 },
  { at: '33.2+', to: [-0.04, 0.04], down: 14 },
  { at: '33.4', to: [0.02, 0.05], down: 9 },
  { at: '34.2+', after: 3, to: [0.043, 0], down: 6 },
  { at: '34.3', to: [0.06, -0.04], down: 12 }
]
// The sinks: the knees give on the third fist and it comes up again as it comes level; it sinks through the long skid and stands up after it.
const SINKS = { gives: '29.4+', by: 14, over: 3, level: ['30.1', '30.1+'], low: 20, held: 12, rises: 12 } as const
// ITS WAY TO ITS OWN LEFT, move by move (pixels; each starts so many frames after its beat and takes so many frames). With `sharp` it is driven:
// fastest on its first frame. Without, it goes smoothly. The feet stand on a grid by the body's place, each pair of them lifting as the body
// crosses a band of it: so a move across a band is a footfall of two feet, lifted and set down a foothold on.
// The first two are the reel's sway, the next two the lurch of its first buck, the two after that of its second, the other way (the other
// pair of feet), then a forefoot pawing for the floor: each time a forefoot and the hind foot across from it leave the floor and come down
// where they stood. Then the whole step the second fist drives it; the last two are the stagger under the third, out past its footing and
// a step back onto it.
const ASIDE: readonly { at: string; after: number; by: number; frames: number; sharp?: number }[] = [
  { at: '29.1', after: 10, by: 4, frames: 7 }, { at: '29.1', after: 17, by: -8, frames: 9 }, { at: '29.2', after: 2, by: 7, frames: 3 }, { at: '29.2', after: 6, by: -7, frames: 5 },
  { at: '29.2+', after: 1, by: -15, frames: 3 }, { at: '29.2+', after: 5, by: 15, frames: 5 },
  { at: '29.3', after: 0, by: 6, frames: 4 }, { at: '29.3', after: 4, by: -6, frames: 4 },
  { at: '29.4', after: 0, by: 36, frames: 9, sharp: 1.8 },
  { at: '29.4+', after: 0, by: 39, frames: 7, sharp: 2 }, { at: '29.4+', after: 7, by: -39, frames: 8 }
]
// ITS WAY FORWARD AND BACK ALONG ITS OWN LINE as it comes level (pixels back along its line, the same way keyed): falling level it lunges
// half a stride forward, two feet thrown out ahead to catch it; then it steps back onto the stand it fell from and squares itself.
const ALONG: readonly { at: string; after: number; by: number; frames: number }[] = [
  { at: FALLS_LEVEL.at, after: FALLS_LEVEL.from + 1, by: -20, frames: 7 }, { at: FALLS_LEVEL.at, after: 28, by: 20, frames: 10 },
  { at: '30.3', after: 1, by: FOOTHOLD, frames: 11 }, { at: '30.3', after: 14, by: -FOOTHOLD, frames: 12 }
]
// The eye: `hot` is its level in these bars. The kick makes it flare, then it gutters, and it is lit again: `gutters` is
// [frames after the kick, level], straight between.
const EYE = { hot: 2, stutters: '29.4+', low: 0.5, flares: '30.2+', gutters: [[0, 2], [1, 3.2], [4, 3.2], [6, 0.3], [8, 1.2], [10, 0.2], [13, 1.5], [16, 0.3], [19, 1], [22, 0.4], [25, 2]] } as const
const HELM_LAMP = { group: 4, on: '29.4', low: 0.2, held: 3, back: 6 } as const

// ---- 30.4 TO 31.4+: IT STRIKES BACK FROM ITS BACK ----
// The hull braces low on its legs (from `braces`, over `sets` frames); then the lid of the bay on its back is thrown open in `bangs` frames
// (the lid goes back; what lies under it stays down, out of sight), the hull jolting under it (`jolt`, over `over` frames), and the eye rises;
// fourteen rockets leave it one after another, the hull shuddering by `shudder` under each; the lid shuts behind the last.
// `mouth`: the middle of the open bay, ahead of the hull's middle, to its left, over the floor.
const BAY = { opens: ['30.4', '30.4+'], bangs: 3, open: 0.14, shuts: 4, mouth: [-147, 0, 66], braces: ['30.3', 14], sets: 10, braced: 12, jolt: 5, over: 8, shudder: 3, eye: 2.8, back: 8 } as const
// Thirteen fall on the room, each on its own frame: the beat it is counted from, the frames after that beat, page x, page y. They leave in this
// order, one a frame. The fourth and the last of the thirteen are the two that fall beside him and at his heels: they are keyed on their own
// beats. From the seventh on they fall farthest from him first, so that the line of bursts walks across the room at him.
// The fourteenth is for him: it comes down last and bursts in the air, on `last`. A rocket's hump is as high as its flight is long (`high`:
// pixels, and pixels by the square of its frames); only in its last `glow` frames does it light the floor under it.
// A burst's LIGHT (its ball, its white core, the light it throws) is spent in `dies` frames; its smoke and its mark go on as the kit has them,
// and nothing is left glowing where it fell. A burst on the floor stands on the floor as the kit lifts it; the burst in the air is round its own place.
const VOLLEY = {
  leaves: '30.4+', apart: 1,
  lands: [
    ['31.1', 0, 1465, 563], ['31.1', 5, 558, 477], ['31.1', 10, 1782, 740], ['31.1+', 0, 408, 674], ['31.1', 20, 82, 987], ['31.1', 25, 77, 203], ['31.1', 30, 1831, 82],
    ['31.1', 35, 1838, 237], ['31.1', 40, 1318, 197], ['31.1', 45, 1269, 716], ['31.1', 50, 1121, 474], ['31.1', 55, 593, 228], ['31.3', 0, 521, 211]
  ],
  last: { lands: '31.4+', to: [483, 308, 115] },
  high: [400, 0.25], glow: 6, dies: 8
} as const

// ---- 31.1 TO 32.4+: IT COMES FOR HIM ----
// It sets off `early` frames before the lid of its bay is shut: it comes on while its last rockets are still leaving it, braced low, its bay
// open, shuddering under each, so that the one aimed near where it stood falls well behind it; and it walks to the stand its blow is struck
// from. Each rocket leaves the mouth of the bay where the hull is on that frame.
// IT DOES NOT GO STRAIGHT: one of its own rockets opens a hole in the floor on the straight way, under where its right forefoot would come
// down. So it goes ROUND: down the page past the corners in `round`, then along a row on which no foot of it comes down in a hole, and from
// the last place of that row back onto the straight way, `joins` pixels along it; from there on it is the straight way.
// It walks in LEGS: its way is cut at the places in `halts` (page pixels; places where all four feet stand). On each leg its feet are lifted
// and set down a foothold on, under the built pace (eased in and out over `eases` frames); the first leg, round the corners to the first of
// those places, has its own pace `runs`, and the legs between them share the frames that are left before the stamped legs. At each halt it
// stands `halt` frames, its knees taking its weight (`dips` pixels, back up over `over` frames) and its nose pitching down with the stop
// (`pitch`).
// ITS COUNT OF THE WAY (`walked`, which the figure sets its feet and rocks its body by) is the straight way's own from the join on; on the
// way round it is the way gone, scaled so that it comes to the join with exactly that count. So on the way round the count runs slower than
// the floor passes, and from the join on every frame is as the straight way has it.
// ITS LAST TWO LEGS ARE STAMPED ON THE BEATS (`stomps`): each is walked at its own `pace` (pixels a frame; eased in and out over `eases`
// frames) so as to end `after` frames after the beat `on`, at `to` pixels along the straight way (the last: at its end), which sets its last two feet
// down ON the beat and the two before them on the frame before. The first ends short of a stop, the second stops dead. Between the two the
// hull takes its own footfall: it sinks on its legs and bounces (`sinks`, once every `every` frames, dying over `dies`), and its nose goes by
// `nods`: [frames after the beat, radians nose down], straight between: thrown down, rocked back up past level and held there, gathered, and
// thrown down again into the second, which it takes with the shorter nod `ends`.
// The last leg ends on the frame its right forefoot leaves the floor: it does not stand there.
const WALK = {
  to: '32.3', stand: { x: 660, y: 704 }, early: 14, round: [[844, 585], [838, 668], [817, 686]], runs: 2.55,
  halts: [[800, 688], [780, 688], [760, 688], [740, 688], [720, 688]], joins: 198, halt: 6, eases: 3, dips: 5, over: 4, pitch: 0.075,
  stomps: [{ on: '32.2', after: 2, to: 218, pace: 3.8, eases: [3, 1.5] }, { on: '32.3', after: 0, to: Infinity, pace: 3.6, eases: [3, 0] }],
  sinks: 9, every: 7, dies: 16,
  nods: [[0, 0], [1, 0.05], [2, 0.075], [5, 0], [8, -0.075], [15, -0.075], [18, 0], [21, 0.03], [28, 0]], ends: [[0, 0], [1, 0.04], [2, 0.05], [8, 0]]
} as const
// The foot RISES from `up`, slowly and steadily, and is at its full height `still` frames before `lands` (`soon`: while the legs come over
// from the walk's to the borrowed move's own, the first [share] of the rise, the move is run a little ahead of the clock, most at the start
// ([by]), so that the foot never goes faster than the walk went); the legs' lamps and the eye rise
// from `waits`; from `falls` frames before `lands` the sole COMES DOWN, faster on every frame; on `lands` it meets him in the air, and on the
// frame after it is down ON HIM, the lamps at rest, and stays there: the pin. He lies under it, so the sole does not reach the floor: it rests `PIN.high` over it (the height asked of the kit's own held
// foot; the sole's middle then reads 36 over the floor).
// `over`: the old frames the legs take from where the walk left them to the borrowed move's own. `lamps`: the groups of the legs' lamps.
const SLAM = { up: WALK.to, still: 8, falls: 7, soon: [0.66, 0.3], waits: '32.3', lands: '32.4+', over: 6, lamps: [0, 1], lit: 1.3, eye: 2.5, drops: 3 } as const
// WHILE THE FOOT RISES THE HULL TAKES ITS WEIGHT OFF THAT LEG: `shifts` is [frames after `up`, radians nose down, radians top to its left,
// pixels sunk], eased from one to the next: it rocks back and over, slowly, onto the three legs it stands on, comes a little way back and
// sinks on them, and stays so; over the `back` frames before the contact, as the sole comes down, it goes back over that leg and is plumb,
// its legs straight, on the frame before the sole meets him.
const SHIFT = { shifts: [[9, 0, 0, 0], [26, -0.08, 0.1, 0], [33, -0.055, 0.07, 7]], back: 6 } as const
// THE PIN, 32.4+ to 33.2+: the foot BEARS DOWN on him in steps, on the beats `presses`: each time the sole comes `down` pixels lower over `in`
// frames and is shoved back up by `shoved` over the `out` frames after; so it ends lower than it began. THE HULL THROWS ITS WEIGHT ON THE FOOT
// each time, and once as the foot comes down on him: `nods` is [frames after, radians nose down], straight between: the nose goes down
// with the step, is borne slowly back, and is heaved up again in two frames, hung there for the next.
// Under the first two (`bears`) the hull sinks on its legs a little more each time, the legs' lamps and the eye rising with it.
// On `heaved` he throws it off: the frame after, the foot is thrown up
// (fastest on that frame), the frame after that it is at its full height again, and the hull, thrown up by its right shoulder, tips nose up
// and over to its left on three feet, the sink gone, the eye knocked dim; it does not stand again: it totters there, the foot up.
const PIN = { high: 33.2, bears: ['33.1', '33.1+'], by: 5, over: 6, lit: 0.4, eye: 0.6, heaved: '33.2+', dim: 1, held: 3, back: 6, presses: ['33.1', '33.1+', '33.2'], down: 6, in: 3, shoved: 4, out: 8, nods: [[0, 0], [1, 0.035], [2, 0.07], [9, 0.05], [11, -0.01], [14, 0]] } as const
// 33.4, a blast from the side into the thigh plate of the leg it stands on (the left foreleg; the right is in the air): THE PLATE BURSTS OFF.
// It is on the leg on the contact frame and off it on the next, thrown to `to` (page pixels) by the kit's own flight; the knees' lamps gutter;
// the hull is DRIVEN one foothold back on three scraping feet, the fourth still raised, lurching over the struck leg as its knee gives.
// `on`: the plate's middle before the blast, by the hull's measures at rest (ahead of the middle, to its left, over the floor). It is a place
// of the planted leg, not of the hull: it goes with the stand and the skid; the hull's tips move it by a few pixels only, and on the frame of the blast the hull is level.
const PLATE = { at: '33.4', on: [108.1, 108, 162.2], to: { x: 680, y: 1010, z: 0 }, lamps: 1, low: 0.25, held: 4, back: 8, gives: 6, over: 8 } as const
// 33.4+: the raised foot comes down a foothold back of where it was thrown off and STAMPS the floor: two frames of fall, down on the beat;
// the hull sinks on the landing and bounces on its legs, once every `every` frames, until it has died away after `dies`; it does not tip.
const STAMP = { at: '33.4+', sinks: 10, every: 8, dies: 26 } as const

// ---- BAR 34: THE CANNON ----
// From `rises[0]` to `rises[1]` the bay opens and the cannon climbs out of it, upright (the eye rising with it). It stands upright; then it
// FALLS FORWARD along the hull's middle line like a mast: `falls` is the share of the fall done on each frame from `met` frames before the
// beat it strikes on, so on that beat it is falling its fastest, and it goes on as fast until it STOPS DEAD on the last of them. The hull
// takes the stop on the frame after: it sinks on its legs and its nose dips, once. On `tears` the cannon is still on its seat; from the frame
// after, it is gone from the hull, the bay shut, and the hull, pulled by the one who tore it, pitches nose down and over to its right, its
// hull lamps gutter and the eye dims.
// Before the fall the hull WINDS: from `winds[0]` frames before the strike it rocks back, nose up by `rocks`, and crouches by `crouches`; from
// `winds[1]` frames before it, it throws itself forward and up again, and is level `winds[2]` before it: on the frame the barrel begins to fall.
// The fall is so many degrees over level at its stop that the barrel's underside rests at `rider.under` over the floor, `rider.ahead` of the
// hull's middle (where the one it fell on has braced himself on the helm's crest).
const CANNON = { rises: ['34.1', '34.2'], strikes: '34.2+', met: 3, falls: [0, 0.07, 0.24, 0.43, 0.62, 0.81, 1], tears: '34.3', rider: { ahead: 130, under: 284 }, eye: 3, jolt: 12, over: 6, lamps: 2, low: 0.2, held: 3, back: 8, dim: 0.8, winds: [18, 8, 3], rocks: -0.1, crouches: 8 } as const
// BETWEEN THE BLOWS OF BARS 33 AND 34 THE HULL DOES NOT STAND: its top goes round off plumb on its planted feet. From so many frames `after`
// a beat until another: `by` radians off plumb at the start and at the end, once round every `every` frames, starting toward `turn` (radians:
// 0 nose down, a quarter turn top to its left); it comes on over `on` frames, ends `short` frames before that
// beat and is gone `off` frames after its end (0: it goes on).
// The first is its weight ground round on what its foot holds down, the nose kept `nose` low over it; the second, its totter on three feet
// when the foot has been thrown off; the third, its stagger when the cannon has been torn out of it.
const ROUNDS: readonly { from: string; after: number; to: string; by: readonly [number, number]; every: number; turn: number; on: number; off: number; short?: number; nose?: number }[] = [
  { from: SLAM.lands, after: 1, to: PIN.heaved, by: [0.035, 0.035], every: 18, turn: 0, on: 5, off: 2, nose: 0.03 },
  { from: PIN.heaved, after: 2, to: PLATE.at, by: [0.05, 0.02], every: 16, turn: 2.36, on: 4, off: 4, short: 6 },
  { from: CANNON.tears, after: 2, to: ENTRY.turns, by: [0.04, 0.018], every: 14, turn: -0.59, on: 4, off: 0 }
]
// ---- BAR 35 TO 37.3: ITS LIGHTS GO OUT; IT BURSTS; WHAT STANDS UP OUT OF THE BURST FIRES AND COMES ON ----
// BAR 35. Nobody strikes it. The stagger it was left in goes on: its top still goes round off plumb, less and less (down to `rolls` radians by
// `stills`). Its lamps go out group by group (`out`: the beat, the frames after it, the groups, and whether the eye goes with them), each
// with a flicker (`flickers`: [frames after, share of the level], straight between). From `whitens` the core under the glass goes white over
// `over` frames, the going round dies over `fades` and the hull TREMBLES from side to side, a little and then more (`trembles`, radians).
const DARK = {
  rolls: 0.014, stills: '35.4',
  out: [{ at: '35.1', after: 1, lamps: [3], eye: false }, { at: '35.2', after: 0, lamps: [0, 1], eye: false }, { at: '35.3', after: 0, lamps: [2, 4], eye: true }],
  flickers: [[-1, 1], [0, 0.25], [2, 0.8], [4, 0.1], [7, 0.5], [9, 0.05], [12, 0.25], [15, 0]],
  whitens: '35.4', over: 8, fades: 10, trembles: [0.004, 0.012]
} as const
// 36.1, THE BURST: on the beat the lid and the wings are still on it, under whoever has his hand there; from the frame after they fly off (the
// kit's own burst, by the seconds since the beat) and every lamp and the eye come on at once, hot, and settle: a FLASH. `eye` and `lamps` are
// its top and where it settles; it stands at its top `held` frames and is down where it settles `spent` frames after its first. The hull is slammed down on its legs by it (`jolt` pixels, nose down by `nose`, back up over `over`) and its legs, which
// stood as the stamp left them, find their footing: over `plants` frames they go over to the standing ones while the body gives `sets`
// pixels to its left, which takes its left forefoot and right hind foot off the floor and sets them down again.
const BURSTS = { at: '36.1', jolt: 14, nose: 0.05, over: 8, plants: 8, legs: 4, sets: -13, eye: [3.2, 2], lamps: [1.6, 1], held: 2, spent: 12 } as const
const flashed = (k: number, [top, rest]: readonly [number, number]): number => keyed(k, [[0, 0], [1, top], [BURSTS.held, top], [1 + BURSTS.spent, rest]])
// SIX HEAVY SHOTS out of the three bores under its nose, each on an arc (`high`: pixels, and by the pixel of its way over the floor) to a
// place of the floor it comes down on `flight` frames later: the beat its landing is counted from, the frames after, page x, page y. `bores`:
// which bore each leaves (0 its right, 1 the middle, 2 its left). The bores come alight before the first (`lit`), the one that fires flares to
// `flash`; after the last they cool to `cools`. Each shot KICKS the hull: nose up by `nose`, over to the far side of the bore by `rolls`, down
// on its legs by `sinks`, gone over `over` frames. `mouth`: where a bore's mouth is at rest (ahead of the hull's middle, to its side for the
// outer two, over the floor). A shot leaves along the bore and LOW: it goes on over the floor more than it climbs. `ways`, for each: how
// far it goes straight out of its bore, and the radius of the bend it then takes toward the side its place lies on; from the bend it goes
// straight to its place, at one pace over the floor from mouth to place, so one that comes down behind the machine goes out ahead of it,
// round wide of its forelegs and back along its flank. Over the floor it is on an arc whose top is `high[1]` of the length of that way
// (`high[0]` at the least). One without a way of its own goes in a straight line from its mouth down to its place, which lies too near
// ahead of the bores for a bend: `first` pixels over the floor on its first frame, which takes it clear of the mouth it left, and at one
// pace over the frames after. `meets`: whether its place is where the other fighter stands on the frame it comes down (none is).
const SHOTS = {
  flight: 40, high: [150, 0.16], mouth: [120, 28.3, 91], ways: [[40, 110], [40, 200], null, [40, 200], [40, 230], [40, 90]], first: 6,
  meets: [false, false, false, false, false, false],
  lands: [['36.3', 0, 1316, 369], ['36.3', 12, 1283, 771], ['36.3', 24, 457, 701], ['36.3', 36, 1115, 895], ['36.4+', 5, 1004, 258], ['37.1', 3, 676, 269]],
  bores: [0, 2, 1, 0, 2, 1], warms: 8, lit: BORES.full, flash: 3, cools: 0.3, cooled: 10,
  nose: -0.035, rolls: 0.015, sinks: 5, over: 6
} as const
// IT GIVES GROUND AS IT FIRES, and then comes on. Its way is straight back along its line in legs of half a foothold, each `frames` long
// (eased in and out over `eases`), on each of which two of its feet are lifted and set down a foothold on: one under each shot, from the
// frame the shot leaves. Where the last of them stops, the hull rocks back over its hind legs (`rocks`: radians nose up, gone over `over`
// frames). Then a leg FORWARD (`comes`: the beat, the frames after it, how long), ending on the last keyed frame. (Six legs back and no
// more: a seventh would set its left hind foot on the rim of the hole its own fourth shot opens.)
const BACKS = { leg: FOOTHOLD / 2, frames: 8, eases: 2, rocks: -0.04, over: 5, comes: [['37.3', -9, 9]] } as const
// Between its last shot and its last leg it does not stand: it PAWS THE FLOOR. On each of `stamps` its left forefoot and its right hind foot
// come down: over the `frames` before, the body goes `by` pixels to its left or back to its right, turn about, which takes that pair off the
// floor and sets it down again on the stamp's frame. (`frames`, `late`: the first figure where it goes to its left, the second where it
// comes back to its right, which takes a frame more and ends a frame later.) Each stamp throws the nose down (`nose`: radians, the first
// stamp and the last, harder each time) and the hull down on its legs by `sinks`, gone over `over` frames. Its last leg forward takes the
// body back onto its line. Meanwhile its bores come alight again one by one (`lights`, each over `lit` frames).
const PAWS = { stamps: ['36.4+', '37.1', '37.1+', '37.2', '37.2+'], by: 13, frames: [6, 7], late: [0, 1], eases: 1, nose: [0.03, 0.05], sinks: 5, over: 5, lights: ['37.1', '37.2', '37.2+'], lit: 6 } as const
// The cannon by the figure's own number for it (read off the posed figure on the stand of this bar; the test holds it): from `upright` the
// barrel swings down by the square of the share of `swing` done, a quarter turn in all, about a pivot that goes back and down as it swings;
// the deck it stands on slopes down toward the nose by `deck`, so upright it stands that much short of plumb. `pivot`: ahead of the hull's
// middle, over the floor, and how far the mouth is from it (the barrel runs out of its sleeve as it comes down), at every `step` of the number.
const BARREL = {
  upright: 0.46, swing: 0.48, deck: 0.13, step: 0.02, seat: [-178, 0, 191],
  pivot: [
    [-129.94, 199.62, 228.7], [-130.21, 199.62, 228.7], [-130.98, 199.6, 228.7], [-132.21, 199.56, 228.7], [-133.85, 199.49, 228.7], [-135.86, 199.39, 228.7], [-138.2, 199.25, 238],
    [-140.82, 199.07, 241.7], [-143.67, 198.84, 288], [-146.71, 198.56, 337.8], [-149.89, 198.21, 378.8], [-153.18, 197.79, 411.8], [-156.52, 197.3, 437.6], [-159.87, 196.74, 457.1],
    [-163.18, 196.08, 470.9], [-166.42, 195.34, 480], [-169.53, 194.5, 485], [-172.47, 193.55, 486.8], [-175.2, 192.5, 486.1], [-177.67, 191.34, 483.8], [-179.84, 190.05, 480.6],
    [-181.66, 188.64, 477.4], [-183.09, 187.09, 474.9], [-184.07, 185.41, 473.8], [-184.58, 183.59, 473.8]
  ],
  // half its thickness by how far along it from the pivot: the breech, the ribbed jacket, the sleeve, then the tube; its last `brake[0]` pixels are `brake[1]` thick
  thick: [[125, 39.2], [155, 31.2], [238, 27.2], [250, 21.5], [275, 16.5], [Infinity, 10.4]], brake: [48, 15.3]
} as const
// The slam foot, read off the posed figure on its stand: ahead of the hull's middle, to its left, over the floor. `walked` is where the walk
// leaves it; `down` where the borrowed move starts and would end on a bare floor; `top` where it waits (it rises to it smoothly). Between `top`
// and `down` it falls along one straight line, its height by the kit's square law.
// The figures are of this stand: the feet stand on a grid, and on another stand they differ by a few pixels.
const SOLE = { walked: [213.6, -164.3, 0], down: [216.5, -142.6, 2.9], top: [181.1, -187.9, 117.8] } as const

// The points of the hull his blows land on: ahead of the middle, to its left, over the floor, at rest. (`plate` is of the leg: ask `evenPlate`.)
export const EVEN_POINTS = { chin: [164, 0, 128], eye: [HULL.eye.fore, 0, HULL.eye.z], face: [HULL.eye.fore, 0, 200], plate: PLATE.on, seat: BARREL.seat } as const
export const EVEN_STRUCK: readonly { at: string; point: keyof typeof EVEN_POINTS; answer: string }[] = [
  { at: '29.1', point: 'chin', answer: 'driven one foothold, leaned, its nose thrown up; it reels, a forefoot pawing' },
  { at: '29.3+', point: 'face', answer: 'knocked back on planted feet, its head snapped over to its right' },
  { at: '29.4', point: 'face', answer: 'its head snapped over to its left, further; helm lamps dip; driven a whole step to its left, two footfalls' },
  { at: '29.4+', point: 'face', answer: 'staggered: thrown a step out to its left and back in four footfalls, nose thrown up, top over, knees give, eye stutters' },
  { at: '30.2+', point: 'eye', answer: 'eye flares; driven three footholds, sinking; the skid dies on the next beat; it shakes the blow off, the eye guttering' },
  { at: '33.4', point: 'plate', answer: 'the thigh plate bursts off the leg it stands on; knee lamps gutter; driven one foothold on three feet, lurching over the struck leg' },
  { at: '34.3', point: 'seat', answer: 'the cannon is torn off its seat; the hull, wrenched after it, pitches nose down and over to its right; hull lamps gutter, eye dims' }
]

const unit = (u: number): number => Math.min(1, Math.max(0, u))
// How much of a skid is done `k` frames after its blow: most on the first frame.
const slid = (k: number, frames: number, sharp = 3): number => 1 - (1 - unit(k / frames)) ** sharp
// A knock: most of it on the first frame, whole on the second, then gone smoothly over `down`.
const knock = (k: number, down: number): number => (k <= 0 ? 0 : k < 1 ? 0.7 * k : k < 2 ? 0.7 + 0.3 * (k - 1) : 1 - ease((k - 2) / down))
// THE TURN UNDER THE KICK (on trial, see the switch): the kick in the eye turns the hull as it skids, nose up the page: `turn` is how many
// degrees stand so many frames after the kick (none on the kick's own frame, the first on the frame after and no more for two frames, while its
// right forefoot is carried in the air past the corner of the plate of the pillar it stands by; then on, less on each frame). It staggers and
// fires turned so and does not set off: turned, it holds the place its stagger left it, braced on all four feet while its rockets leave, to the
// frame before the beat `until`, on which its first rocket comes down and the view is another: on that beat and after it stands and walks
// square, the track without the turn, where that has walked to by then. With the turn the kick knocks its place `sets` pixels to its left,
// whole on the frame after, so that every foot finds a foothold at the turned stand; that too holds to the frame before the same beat.
const SPUN = { at: '30.2+', turn: [[0, 0], [1, 6], [2, 6], [3, 6], [4, 10], [5, 13.7], [6, 16.7], [7, 19], [8, 20.7], [9, 21.7], [10, 22]], until: '31.1', sets: 9 } as const
// A level struck low: there on the first frame, held, then back.
const dipped = (k: number, held: number, back: number): number => (k <= 0 ? 0 : k < 1 ? k : k <= held ? 1 : 1 - ease((k - held) / back))

// What the body does on a frame, as plain numbers.
export interface EvenBody {
  x: number
  y: number
  heading: number
  shove: { x: number; y: number }
  lean: number
  tip: readonly [number, number]
  sag: number
  eye: number
  lamps: readonly number[]
  // its count of the way it has walked (see WALK: not the floor's own length where it goes round); the figure's number for the bay and the
  // cannon, 0 shut; the borrowed frame of its own blow (null: none) and the share of the walk's legs in it
  walked: number
  turret: number
  old: number | null
  calm: number
  // what it has lost: the frames since the thigh plate left the leg (null: it is on), and whether the cannon is on its seat
  shed: number | null
  carriage: boolean
  // from the bar its lights go out in: whether it has burst, the seconds since it burst (below nought: not yet), the core's level and its
  // white, and the levels of its three bores (its right, the middle, its left)
  form?: { stage: 0 | 1; burst: number; core: number; white: number; bores: readonly [number, number, number] }
}
// The core's level while it is calm (the kit's own).
const CORE = 0.3
// The frames of a second: the kit is told its burst in seconds.
const FPS = 60
const whole = (v: number): number => Math.round(v * 1e6) / 1e6 + 0
// A walk's share of its way after `k` of `frames`: one pace, eased in over `ramp` frames and out over `out`.
const paced = (k: number, frames: number, ramp: number, out = ramp): number => {
  const top = 1 / (frames - (ramp + out) / 2)
  if (k <= 0) return 0
  if (k >= frames) return 1
  if (k < ramp) return (top * k * k) / (2 * ramp)
  if (k > frames - out) return 1 - (top * (frames - k) * (frames - k)) / (2 * out)
  return top * (k - ramp / 2)
}
const sooner = (u: number): number => { const x = unit(u) / SLAM.soon[0]; return x >= 1 ? unit(u) : SLAM.soon[0] * (x + SLAM.soon[1] * x * (1 - x)) }
// A share that climbs at one speed where `ease` would have it climb smoothly: what to hand `ease` to get `u` back.
const even = (u: number): number => 0.5 - Math.sin(Math.asin(1 - 2 * unit(u)) / 3)
// A number keyed on frames: held before the first key and after the last, straight between two.
const keyed = (n: number, keys: readonly (readonly [number, number])[]): number => {
  let v = keys[0]![1]
  for (let i = 1; i < keys.length; i++) {
    const [f0, v0] = keys[i - 1]!, [f1, v1] = keys[i]!
    if (n >= f1) v = v1
    else { if (n > f0) v = v0 + ((v1 - v0) * (n - f0)) / (f1 - f0); break }
  }
  return v
}
// A landing taken on the legs: down on the first frame, then up to its standing height and down again, less each time, dying away. It never
// comes up past its standing height: the legs are solved for a hull that is sunk, and a hull asked to stand taller than it stands does not.
const bounced = (k: number, every: number, dies: number): number => (k <= 0 ? 0 : k < 1 ? k : (1 - unit((k - 1) / dies)) ** 2 * (1 + Math.cos((2 * Math.PI * (k - 1)) / every)) / 2)
// The cannon's number for so many radians over level, and back; where its pivot is and how far its mouth, by the number.
const UPRIGHT = Math.PI / 2 - BARREL.deck
const numbered = (over: number): number => BARREL.upright + BARREL.swing * Math.sqrt(unit(1 - (over + BARREL.deck) / (Math.PI / 2)))
const raised = (turret: number): number => (Math.PI / 2) * (1 - unit((turret - BARREL.upright) / BARREL.swing) ** 2) - BARREL.deck
const pivoted = (turret: number): readonly [number, number, number] => {
  const u = unit((turret - BARREL.upright) / (BARREL.step * (BARREL.pivot.length - 1))) * (BARREL.pivot.length - 1), i = Math.min(BARREL.pivot.length - 2, Math.floor(u)), a = BARREL.pivot[i]!, z = BARREL.pivot[i + 1]!
  return [a[0] + (z[0] - a[0]) * (u - i), a[1] + (z[1] - a[1]) * (u - i), a[2] + (z[2] - a[2]) * (u - i)]
}
const thick = (d: number, reach: number): number => (d > reach - BARREL.brake[0] ? BARREL.brake[1] : BARREL.thick.find(([to]) => d < to)![1])
// Where the fall stops: the angle at which the underside of the tube passes through the rider's place, and how far along the barrel that is.
const STOPS = ((): { over: number; along: number } => {
  const r = BARREL.thick[BARREL.thick.length - 1]![1]
  const off = (over: number): number => { const [fore, up] = pivoted(numbered(over)); return (CANNON.rider.ahead - fore) * Math.sin(over) - (CANNON.rider.under - up) * Math.cos(over) - r }
  let lo = 0, hi = 1
  for (let i = 0; i < 50; i++) { const mid = (lo + hi) / 2; if (off(mid) < 0) lo = mid; else hi = mid }
  const over = (lo + hi) / 2, [fore, up] = pivoted(numbered(over))
  return { over, along: (CANNON.rider.ahead - fore) * Math.cos(over) + (CANNON.rider.under - up) * Math.sin(over) }
})()
// The frames the rockets leave on, the first and the last.
const fired = (c: Beats): [number, number] => { const a = c.at(VOLLEY.leaves); return [a, a + VOLLEY.apart * VOLLEY.lands.length] }
export function evenBody(c: Beats, asked: number): EvenBody {
  const turns = c.at(ENTRY.turns)
  return asked > turns ? second(c, Math.min(asked, c.at(ENTRY.until)), first(c, turns)) : first(c, asked)
}
function first(c: Beats, asked: number): EvenBody {
  const n = Math.min(Math.max(asked, c.at(ENTRY.from)), c.at(ENTRY.turns))
  const heading = ENTRY.heading, bx = -Math.cos(heading), by = -Math.sin(heading)
  let far = 0, slide = 0, sunk = 0, late = 0
  for (const s of SKIDS) {
    const frames = s.frames ?? c.at(s.to!) - c.at(s.at), k = n - c.at(s.at)
    if (k >= frames) { if (s.late) late += s.far; else far += s.far } else if (k > 0) slide += s.far * slid(k, frames, s.sharp)
    if (s.to) sunk = SINKS.low * unit(k / frames) * (1 - ease((k - frames - SINKS.held) / SINKS.rises))
  }
  // the lean: held through the first skid, then from beat to beat
  let lean = 1, from = c.at(SKIDS[0]!.at) + SKIDS[0]!.frames!
  for (const [beat, share, hit, after] of LEAN) {
    const to = c.at(beat) + (after ?? 0)
    if (n <= from) break
    lean += (share - lean) * ease((n - from) / (to - from))
    if (n <= to) break
    lean = share
    from = to
    if (hit !== undefined) { const k = n - to; lean += (hit - share) * (k < 1 ? 0.7 * k : k < 2 ? 0.7 + 0.3 * (k - 1) : 1); if (k < 2) break; lean = hit; from = to + 2 }
  }
  let fore = 0, left = 0, crouched = 0
  for (const b of BUCKS) {
    const k = n - c.at(b.at) - b.after, gathers = ease((k + b.winds) / b.winds) * (1 - ease(k / b.heaves))
    const thrown = k <= 0 ? 0 : k < b.heaves ? k / b.heaves : b.whips ? 1 - slid(k - b.heaves, b.down, b.whips) : 1 - ease((k - b.heaves) / b.down)
    fore += b.dips * gathers + b.to[0] * thrown
    left += b.to[1] * thrown
    lean = Math.min(1, lean + b.leans * thrown)
    crouched += b.crouch * gathers
  }
  for (const t of TIPS) { const u = knock(n - c.at(t.at) - (t.after ?? 0), t.down); fore += t.to[0] * u; left += t.to[1] * u }
  // the blow from below: the nose thrown up, sinking back with a wobble
  const reels = n - c.at(REEL.at) - 2
  fore += REEL.up * (reels <= 0 ? knock(reels + 2, 1) : 1 - ease(reels / REEL.sinks)) + (reels > 0 ? REEL.wobble * Math.sin((2 * Math.PI * reels) / REEL.every) * unit(1 - reels / REEL.dies) : 0)
  // the bay: open in the half beat before the first rocket, shut behind the last; the hull braced low and the eye up while it fires
  const [fires, spent] = fired(c)
  const bay = slid(n - c.at(BAY.opens[0]), BAY.bangs, 2) * (1 - ease((n - spent) / BAY.shuts))
  const calls = ease((n - c.at(BAY.opens[0])) / (fires - c.at(BAY.opens[0]))) * (1 - ease((n - spent) / BAY.back))
  const braced = ease((n - c.at(BAY.braces[0]) - BAY.braces[1]) / BAY.sets) * (1 - ease((n - spent) / BAY.back))
  const shudders = n > fires && n < spent ? (BAY.shudder / 2) * (1 - Math.cos(Math.PI * (n - fires))) : 0
  // its own blow: the foot up from `up`; it comes down over the frames before the contact, as far as the borrowed blow's first frame of fall;
  // then it rests on him, borne down and shoved back, until he throws it off: up in two frames, up while it is struck and driven, and down in
  // two frames on the floor, a foothold back
  const up = c.at(SLAM.up), lands = c.at(SLAM.lands), heaved = c.at(PIN.heaved), stamps = c.at(STAMP.at), top = OLD.slam(0), hit = HIT.lifted(0), falls = lands - SLAM.falls
  const pressed = (f: number): number => HIT.lifted(PIN.high - PIN.presses.reduce((sum, beat) => sum + PIN.down * unit((f - c.at(beat)) / PIN.in) - PIN.shoved * unit((f - c.at(beat) - PIN.in) / PIN.out), 0))
  const old = n < up ? null : n < falls ? OLD.rear(0) + (OLD.rear(1) - OLD.rear(0)) * even(sooner((n - up) / (lands - SLAM.still - up)))
    : n <= lands + 1 ? keyed(n, [[falls, top], [lands, hit - 1], [lands + 1, pressed(lands + 1)]])
      : n <= heaved ? pressed(n) : keyed(n, [[heaved, pressed(heaved)], [heaved + 1, hit - 1], [heaved + 2, top], [stamps - 2, top], [stamps - 1, hit - 1], [stamps, hit]])
  const calm = old === null ? (lean > 0 ? unit(1 - lean / LEVELS.legs) : 0) : unit(1 - (old - OLD.rear(0)) / SLAM.over)
  const waits = ease((n - c.at(SLAM.waits)) / (c.at(SLAM.lands) - c.at(SLAM.waits))) * (1 - unit((n - c.at(SLAM.lands)) / SLAM.drops))
  // its weight off the rising leg
  const shifted = (i: 1 | 2 | 3): number => {
    const k = n - up, rows = SHIFT.shifts
    let v: number = rows[0][i]
    for (let j = 1; j < rows.length; j++) { const a = rows[j - 1]!, z = rows[j]!; if (k <= a[0]) break; v = a[i] + (z[i] - a[i]) * ease((k - a[0]) / (z[0] - a[0])) }
    return v * (1 - ease((n - (lands - 1 - SHIFT.back)) / SHIFT.back))
  }
  fore += shifted(1)
  left += shifted(2)
  // the pin: the hull sinks under its first two steps, and all of it is gone two frames after he throws the foot off; its nose lurches with each
  const bears = (ease((n - c.at(PIN.bears[0])) / PIN.over) + ease((n - c.at(PIN.bears[1])) / PIN.over)) * (1 - unit((n - heaved) / 2))
  for (const f of [lands + 1, ...PIN.presses.map((beat) => c.at(beat))]) fore += keyed(n - f, PIN.nods) * (1 - unit((n - heaved) / 2))
  // the blast on the standing leg, and the stamp
  const blast = c.at(PLATE.at), shed = n > blast ? n - blast : null
  // the cannon: up out of the bay, upright; the fall; the dead stop; gone from the frame after it is torn
  const strikes = c.at(CANNON.strikes), stops = strikes - CANNON.met + CANNON.falls.length - 1, tears = c.at(CANNON.tears), carriage = n <= tears
  const fallen = keyed(n, CANNON.falls.map((share, i) => [strikes - CANNON.met + i, share] as const))
  const cannon = !carriage ? 0 : n <= c.at(CANNON.rises[1]) ? BARREL.upright * ease((n - c.at(CANNON.rises[0])) / (c.at(CANNON.rises[1]) - c.at(CANNON.rises[0]))) : numbered(UPRIGHT - (UPRIGHT - STOPS.over) * fallen)
  const winds = keyed(n - strikes, [[-CANNON.winds[0], 0], [-CANNON.winds[1], 1], [-CANNON.winds[2], 0]])
  fore += CANNON.rocks * winds
  // between the blows its top goes round off plumb
  for (const r of ROUNDS) {
    const starts = c.at(r.from) + r.after, ends = c.at(r.to) - (r.short ?? 0), k = n - starts
    if (k <= 0) continue
    const on = ease(k / r.on) * (r.off ? 1 - unit((n - ends) / r.off) : 1), by = r.by[0] + (r.by[1] - r.by[0]) * unit(k / (ends - starts)), turn = r.turn + (2 * Math.PI * k) / r.every
    fore += on * ((r.nose ?? 0) + by * Math.cos(turn))
    left += on * by * Math.sin(turn)
  }
  const looms = ease((n - c.at(CANNON.rises[0])) / (strikes - c.at(CANNON.rises[0]))) * (1 - unit((n - stops) / SLAM.drops))
  const sag = crouched + SINKS.by * ease((n - c.at(SINKS.gives)) / SINKS.over) * (1 - ease((n - c.at(SINKS.level[0])) / (c.at(SINKS.level[1]) - c.at(SINKS.level[0])))) + sunk + BAY.braced * braced
    + LEVELS.gives * bounced(n - c.at(LEVELS.at) - LEVELS.after, LEVELS.every, LEVELS.dies) + BAY.jolt * knock(n - c.at(BAY.opens[0]), BAY.over) + shudders
    + shifted(3) + PIN.by * bears + PLATE.gives * knock(n - blast, PLATE.over) + STAMP.sinks * bounced(n - stamps, STAMP.every, STAMP.dies) + CANNON.crouches * winds + CANNON.jolt * knock(n - stops, CANNON.over)
  const eye = EYE.hot + (EYE.low - EYE.hot) * dipped(n - c.at(EYE.stutters), 2, 3) + keyed(n - c.at(EYE.flares), EYE.gutters) - EYE.hot + (BAY.eye - EYE.hot) * calls + (SLAM.eye - EYE.hot) * (n > lands ? 0 : waits)
    + PIN.eye * bears + (PIN.dim - EYE.hot) * dipped(n - heaved, PIN.held, PIN.back) + (CANNON.eye - EYE.hot) * looms + (CANNON.dim - EYE.hot) * dipped(n - tears, CANNON.held, CANNON.back)
  const lamps = [1, 1, 1, 1, 1]
  for (const g of SLAM.lamps) lamps[g] = 1 + (SLAM.lit - 1) * (n > c.at(SLAM.lands) ? 0 : waits) + PIN.lit * bears
  lamps[PLATE.lamps] *= 1 + (PLATE.low - 1) * dipped(n - blast, PLATE.held, PLATE.back)
  lamps[CANNON.lamps] = 1 + (CANNON.low - 1) * dipped(n - tears, CANNON.held, CANNON.back)
  lamps[HELM_LAMP.group] = 1 + (HELM_LAMP.low - 1) * dipped(n - c.at(HELM_LAMP.on), HELM_LAMP.held, HELM_LAMP.back)
  // the hull's left on the page, and how far the side step has gone
  const lx = Math.sin(heading), ly = -Math.cos(heading)
  let aside = 0
  for (const a of ASIDE) { const k = n - c.at(a.at) - a.after; aside += a.by * (a.sharp ? slid(k, a.frames, a.sharp) : ease(k / a.frames)) }
  let along = 0
  for (const a of ALONG) along += a.by * ease((n - c.at(a.at) - a.after) / a.frames)
  // the walk to the stand of its own blow, from where the last skid left it
  const x0 = ENTRY.x + bx * (far + along) + lx * aside, y0 = ENTRY.y + by * (far + along) + ly * aside
  const way = Math.hypot(WALK.stand.x - x0, WALK.stand.y - y0), ux = (WALK.stand.x - x0) / way, uy = (WALK.stand.y - y0) / way, off = spent + BAY.shuts - WALK.early
  // the way round, corner by corner, and how far along it each corner is: the start, the corners, the halts, the place it joins the straight way
  const turns: (readonly [number, number])[] = [[x0, y0], ...WALK.round, ...WALK.halts, [x0 + ux * WALK.joins, y0 + uy * WALK.joins]], reach = [0]
  for (let i = 1; i < turns.length; i++) reach.push(reach[i - 1]! + Math.hypot(turns[i]![0] - turns[i - 1]![0], turns[i]![1] - turns[i - 1]![1]))
  const cuts = WALK.halts.map((_, i) => reach[WALK.round.length + 1 + i]!), free = cuts[cuts.length - 1]!, joined = reach[reach.length - 1]!
  // the two stamped legs, each ending by its beat (`to` is counted along the straight way); the first leg has its own pace, and the legs
  // between share the frames that are left, all at one pace
  const counted = (to: number): number => joined + Math.min(to, way) - WALK.joins
  const stomps = WALK.stomps.map((s, i) => {
    const from = i ? counted(WALK.stomps[i - 1]!.to) : free, leg = counted(s.to) - from, frames = leg / s.pace + (s.eases[0] + s.eases[1]) / 2, ends = c.at(s.on) + s.after
    return { leg, frames, starts: ends - frames, eases: s.eases, beat: c.at(s.on) }
  })
  const run = cuts[0]! / WALK.runs + WALK.eases
  const pace = (free - cuts[0]!) / (stomps[0]!.starts - off - run - WALK.halt * cuts.length - WALK.eases * (cuts.length - 1))
  let gone = 0, steps = 0
  for (let i = 0, starts = off; i < cuts.length; i++) {
    const leg = cuts[i]! - (i ? cuts[i - 1]! : 0), frames = leg / (i ? pace : WALK.runs) + WALK.eases
    gone += leg * paced(n - starts, frames, WALK.eases)
    steps += knock(n - starts - frames, WALK.over)
    starts += frames + WALK.halt
  }
  for (const s of stomps) gone += s.leg * paced(n - s.starts, s.frames, s.eases[0], s.eases[1])
  // where that is: on the straight way from the join on, and its count is the straight way's own there; on the way round, between two corners
  let wx = x0 + ux * (WALK.joins + gone - joined), wy = y0 + uy * (WALK.joins + gone - joined), walked = WALK.joins + gone - joined
  if (gone < joined) {
    let i = 1
    while (reach[i]! < gone) i++
    const u = (gone - reach[i - 1]!) / (reach[i]! - reach[i - 1]!)
    wx = turns[i - 1]![0] + (turns[i]![0] - turns[i - 1]![0]) * u
    wy = turns[i - 1]![1] + (turns[i]![1] - turns[i - 1]![1]) * u
    walked = (gone * WALK.joins) / joined
  }
  const stamped = WALK.sinks * bounced(n - stomps[0]!.beat, WALK.every, WALK.dies) * (1 - unit((n - stomps[1]!.starts) / 3))
  fore += WALK.pitch * steps + keyed(n - stomps[0]!.beat, WALK.nods) + keyed(n - stomps[1]!.beat, WALK.ends)
  // the turn on trial: how much of it stands on this frame; while it stands the hull has not set off, and is where the last skid left it
  const spins = n - c.at(SPUN.at), stands = EVEN.spun && n < c.at(SPUN.until) ? 1 : 0
  const spun = keyed(spins, SPUN.turn) * stands, set = SPUN.sets * unit(spins) * stands
  if (stands) { wx = x0; wy = y0; walked = 0 }
  const x = wx + bx * late + lx * set, y = wy + by * late + ly * set
  return { x: whole(x), y: whole(y), heading: heading + (spun * Math.PI) / 180, shove: { x: whole(bx * slide), y: whole(by * slide) }, lean: whole(lean), tip: [whole(fore), whole(left)], sag: whole(sag + WALK.dips * steps + stamped), eye, lamps, walked: whole(walked), turret: whole(BAY.open * bay + cannon), old, calm: whole(calm), shed, carriage }
}

// The frames the heavy shots leave on: its legs back start on them.
const shot = (c: Beats): number[] => SHOTS.lands.map(([at, after]) => c.at(at) + after - SHOTS.flight)
// The body from the bar its lights go out in: `b` is the body as the last frame of its first moves leaves it.
function second(c: Beats, n: number, b: EvenBody): EvenBody {
  const turns = c.at(ENTRY.turns), k = n - turns, burst = c.at(BURSTS.at), since = n - burst, whitens = c.at(DARK.whitens)
  const bx = -Math.cos(b.heading), by = -Math.sin(b.heading), lx = Math.sin(b.heading), ly = -Math.cos(b.heading)
  // its top goes on round off plumb from where it was, less and less; then it trembles until it bursts
  const off = Math.hypot(b.tip[0], b.tip[1]), toward = Math.atan2(b.tip[1], b.tip[0]) + (2 * Math.PI * k) / ROUNDS[2]!.every
  const round = (off + (DARK.rolls - off) * unit(k / (c.at(DARK.stills) - turns))) * (1 - ease((n - whitens) / DARK.fades))
  let fore = round * Math.cos(toward), left = round * Math.sin(toward)
  if (n > whitens && n < burst) left += (DARK.trembles[0] + (DARK.trembles[1] - DARK.trembles[0]) * ((n - whitens) / (burst - whitens)) ** 2) * Math.cos(Math.PI * (n - whitens))
  // the burst slams it down; each shot kicks it
  fore += BURSTS.nose * knock(since, BURSTS.over)
  const leaves = shot(c), last = leaves[leaves.length - 1]!
  let kicks = 0
  leaves.forEach((at, i) => { const u = knock(n - at, SHOTS.over); kicks += u; fore += SHOTS.nose * u; left += SHOTS.rolls * (1 - SHOTS.bores[i]!) * u })
  // its legs find their footing in the burst; then its way back, leg by leg, and its leg forward
  const planted = ease(since / BURSTS.plants), comes = BACKS.comes.map(([at, after, frames]) => [c.at(at) + after, frames] as const)
  let back = 0
  for (const at of leaves) back += BACKS.leg * paced(n - at, BACKS.frames, BACKS.eases)
  for (const [at, frames] of comes) back -= BACKS.leg * paced(n - at, frames, BACKS.eases)
  const calm = Math.max(b.calm, ease(since / BURSTS.legs)), stands = b.old === null || calm >= 1
  // between its last shot and its last leg it paws the floor: the body goes over to one side and back, each time setting a pair of feet down
  // on the stamp's frame; each stamp throws the nose down and the hull down on its legs
  let side = 0, stamps = 0
  fore += BACKS.rocks * knock(n - last - BACKS.frames, BACKS.over)
  PAWS.stamps.forEach((at, i) => {
    const on = c.at(at), u = knock(n - on, PAWS.over)
    side += (i % 2 ? -1 : 1) * paced(n - on - PAWS.late[i % 2]! + PAWS.frames[i % 2]!, PAWS.frames[i % 2]!, PAWS.eases)
    stamps += u
    fore += (PAWS.nose[0] + ((PAWS.nose[1] - PAWS.nose[0]) * i) / (PAWS.stamps.length - 1)) * u
  })
  for (const [at, frames] of comes) side -= (PAWS.stamps.length % 2) * paced(n - at, frames, BACKS.eases)
  const sag = b.sag * (1 - unit(k / BURSTS.over)) + BURSTS.jolt * knock(since, BURSTS.over) + SHOTS.sinks * kicks + PAWS.sinks * stamps
  // the lamps go out group by group and the eye with the last; all come on in the burst
  const lamps = [...b.lamps]
  let eye = b.eye
  for (const o of DARK.out) { const level = keyed(n - c.at(o.at) - o.after, DARK.flickers); for (const g of o.lamps) lamps[g] = lamps[g]! * level; if (o.eye) eye *= level }
  if (since > 0) { lamps.fill(flashed(since, BURSTS.lamps)); eye = flashed(since, BURSTS.eye) }
  // the core whitens; the bores come alight before the first shot, flare as they fire, cool, and come alight again one by one
  const white = since >= 0 ? 1 : ease((n - whitens) / DARK.over), warm = burst + SHOTS.warms
  const bores = [0, 1, 2].map((i) => {
    const lit = SHOTS.lit * ease((n - warm) / (leaves[0]! - warm)), flare = leaves.reduce((most, at, j) => (SHOTS.bores[j] === i ? Math.max(most, knock(n - at + 2, 4)) : most), 0)
    const cool = ease((n - last - 4) / SHOTS.cooled), again = ease((n - c.at(PAWS.lights[i]!)) / PAWS.lit)
    return whole(lit + (SHOTS.flash - SHOTS.lit) * flare * (lit > 0 ? 1 : 0) + (SHOTS.cools - SHOTS.lit) * cool + (SHOTS.lit - SHOTS.cools) * again)
  }) as [number, number, number]
  return {
    x: whole(b.x + bx * back + lx * (BURSTS.sets * planted + PAWS.by * side)), y: whole(b.y + by * back + ly * (BURSTS.sets * planted + PAWS.by * side)), heading: b.heading, shove: { x: 0, y: 0 }, lean: 0,
    tip: [whole(fore), whole(left)], sag: whole(sag), eye, lamps, walked: b.walked, turret: b.turret, old: stands ? null : b.old, calm: stands ? 1 : whole(calm),
    shed: b.shed === null ? null : b.shed + k, carriage: b.carriage,
    form: { stage: since > 0 ? 1 : 0, burst: since >= 0 ? since / FPS : -1, core: whole(CORE + (1 - CORE) * white), white: whole(white), bores }
  }
}

// ---- WHERE A POINT OF THE HULL IS under the tip, the lean and the sink (each law read off the posed figure; the test holds them to it) ----
// The tip turns the body about a point of its own middle line; its own long axis runs down toward the nose by the deck's slope.
const TIP = { pivot: 55.9, slope: 0.13 } as const
// The lean, by its share: the middle goes back and sinks, the nose comes up, and the body lies a little over to one side.
// `rides`: the leaned body, stood on another place than the one it comes in on, sits a little lower for every pixel its stand lies off that place,
// back along its line and to its left: each [plain, by the share].
const LEANT = { back: [1, 107.66], side: [1, -0.22], high: [60.33, -17, -1.16], pitch: [0.0167, 0.4168], roll: [-0.0161, -0.0017], rides: [[0.0164, 0.0072], [0.0162, 0.0016]] } as const
function tipped(p: V3, tip: readonly [number, number], sag: number): V3 {
  const t = Math.hypot(tip[0], tip[1])
  if (t === 0) return [p[0], p[1], p[2] - sag]
  const a: V3 = [(-tip[1] / t) * Math.cos(TIP.slope), tip[0] / t, (tip[1] / t) * Math.sin(TIP.slope)]
  const q: V3 = [p[0], p[1], p[2] - TIP.pivot], c = Math.cos(t), s = Math.sin(t), d = (a[0] * q[0] + a[1] * q[1] + a[2] * q[2]) * (1 - c)
  const x: V3 = [a[1] * q[2] - a[2] * q[1], a[2] * q[0] - a[0] * q[2], a[0] * q[1] - a[1] * q[0]]
  return [q[0] * c + x[0] * s + a[0] * d, q[1] * c + x[1] * s + a[1] * d, q[2] * c + x[2] * s + a[2] * d + TIP.pivot - sag]
}
function leant(p: V3, v: number): V3 {
  const th = LEANT.pitch[0] + LEANT.pitch[1] * v, ro = LEANT.roll[0] + LEANT.roll[1] * v
  const c = Math.cos(th), s = Math.sin(th), cr = Math.cos(ro), sr = Math.sin(ro), up = p[2] - HULL.z
  return [
    -(LEANT.back[0] + LEANT.back[1] * v) + p[0] * c - up * s * cr,
    LEANT.side[0] + LEANT.side[1] * v - p[0] * s * sr * cr + p[1] * cr - up * c * sr,
    LEANT.high[0] + LEANT.high[1] * v + LEANT.high[2] * v * v + p[0] * s * cr * cr + p[1] * sr + up * c * cr
  ]
}
// The hull while the striking foot is up: the borrowed blow heaves the whole hull up over that shoulder, by the share `w` of the foot's way up
// (read off the posed figure; the test holds it). Its middle rises by `mid` and it is turned, in its own measures, about its left by
// `turn[1]`, then about its nose by `turn[0]`, then about its top by `turn[2]`, each [by the share, by its square].
const HEAVED = { mid: [0.4, 0.6, 87.8], turn: [[-0.6137, 0], [0.5, -0.03], [0.0765, 0.0158]] } as const
const heavedBy = (old: number | null): number => (old === null ? 0 : old <= OLD.slam(0) ? ease((old - OLD.rear(0)) / (OLD.rear(1) - OLD.rear(0))) : 1 - unit((old - OLD.slam(0)) / (HIT.lifted(0) - OLD.slam(0))) ** 2)
function heaved(p: V3, w: number): V3 {
  if (w === 0) return p
  const [a, b, g] = HEAVED.turn.map(([one, two]) => one * w + two * w * w) as [number, number, number], q: V3 = [p[0], p[1], p[2] - HULL.z]
  const z: V3 = [q[0] * Math.cos(g) - q[1] * Math.sin(g), q[0] * Math.sin(g) + q[1] * Math.cos(g), q[2]]
  const x: V3 = [z[0], z[1] * Math.cos(a) - z[2] * Math.sin(a), z[1] * Math.sin(a) + z[2] * Math.cos(a)]
  return [HEAVED.mid[0] * w + x[0] * Math.cos(b) + x[2] * Math.sin(b), HEAVED.mid[1] * w + x[1], HULL.z + HEAVED.mid[2] * w - x[0] * Math.sin(b) + x[2] * Math.cos(b)]
}
// The figure's own rock on the walk (read off the posed figure; the test holds it): the roll to its side, radians, and the dip, pixels.
const ROCKS = { roll: 0.012, dips: 1.9 } as const
// A point of the hull, given by its place at rest (ahead of the middle, to its left, over the floor), on the page and over the floor on a frame.
// It reads nobody: whoever strikes it may ask it while his own keys are laid. It answers whatever the switch says: it draws nothing.
export function evenHull(c: Beats, n: number, fore: number, left: number, up: number): V3 {
  const b = evenBody(c, n)
  // the figure rocks as it walks: over every foothold of its way the hull rolls to one side and back and dips once
  const gait = Math.sin((Math.PI * b.walked) / FOOTHOLD), roll = ROCKS.roll * gait, high = up - HULL.z
  const rocked: V3 = [fore, left * Math.cos(roll) - high * Math.sin(roll), HULL.z + left * Math.sin(roll) + high * Math.cos(roll) - ROCKS.dips * gait * gait]
  // the tip turns the body in its own measures; the lean carries that; the sink is a plain drop
  const t = tipped(rocked, b.tip, 0), p = b.lean > 0 ? leant(t, b.lean) : heaved(t, heavedBy(b.old))
  const back = -(b.x - ENTRY.x) * Math.cos(b.heading) - (b.y - ENTRY.y) * Math.sin(b.heading), aside = (b.x - ENTRY.x) * Math.sin(b.heading) - (b.y - ENTRY.y) * Math.cos(b.heading)
  const rides = b.lean > 0 ? (LEANT.rides[0][0] + LEANT.rides[0][1] * b.lean) * back + (LEANT.rides[1][0] + LEANT.rides[1][1] * b.lean) * aside : 0
  const on = pointOf({ x: b.x + b.shove.x, y: b.y + b.shove.y, heading: b.heading }, p[0], p[1], p[2] - b.sag - rides)
  return [on.x, on.y, on.z]
}

// THE DECK: the flat plate on the hull's top between the lid of the bay and the helm, by its place at rest (read off the posed figure; the
// test holds it): it runs from `from` to `to` ahead of the middle and `half` to either side of the middle line, and lies `high` over the
// floor at the middle, lower by `slope` for every pixel ahead. Behind it is the lid, ahead of it the helm's wall, beside it the rails.
const DECK = { from: -70, to: 85, half: 22, high: 131.6, slope: 0.1305 } as const
// OVER THE PLATE lies a clear lid, rigid with the hull: its top is `lid` pixels above the plate's at rest, and it is larger than the plate:
// `reach` is its own outline in the hull's measures, from so far ahead of the middle to so far and `half` to either side, its four corners
// rounded by `round`. ON THE PLATE, under the lid, are the letters: `word` is their box, from so far ahead of the middle to so far, and so
// far to its left (all read off the posed figure; the test holds them).
const CAP = { lid: 5.8, reach: { from: -83, to: 103, half: 34, round: 32 }, word: { from: -31, to: 50, left: [-10.1, 9.8] } } as const
// The point of a sheet lying `lift` over the plate at rest that is over a page place on a frame: ahead of the hull's middle, to its left, and
// how high over the floor it is there.
function sheet(c: Beats, n: number, x: number, y: number, lift: number): V3 {
  const b = evenBody(c, n), ch = Math.cos(b.heading), sh = Math.sin(b.heading)
  let fore = (x - b.x) * ch + (y - b.y) * sh, left = (x - b.x) * sh - (y - b.y) * ch, high = 0
  for (let i = 0; i < 24; i++) {
    const p = evenHull(c, n, fore, left, DECK.high + lift - DECK.slope * fore), ex = x - p[0], ey = y - p[1]
    high = p[2]
    if (Math.hypot(ex, ey) < 0.0005) break
    fore += ex * ch + ey * sh
    left += ex * sh - ey * ch
  }
  return [fore, left, high]
}
const lettered = (fore: number, left: number): boolean => fore >= CAP.word.from && fore <= CAP.word.to && left >= CAP.word.left[0] && left <= CAP.word.left[1]
// What of the deck lies over a page place on a frame: how high it is over the floor there, and which point of the deck it is (ahead of the
// middle, to its left, and its height at rest: `evenHull` follows that point on any other frame); how high the top of the clear lid is over
// the same place; and whether the place is over the letters' box. Null where the deck is not over that place.
export function evenDeck(c: Beats, n: number, x: number, y: number): { high: number; fore: number; left: number; rest: number; lid: number; word: boolean } | null {
  const [fore, left, high] = sheet(c, n, x, y, 0)
  if (fore < DECK.from || fore > DECK.to || Math.abs(left) > DECK.half) return null
  return { high: whole(high), fore: whole(fore), left: whole(left), rest: whole(DECK.high - DECK.slope * fore), lid: whole(sheet(c, n, x, y, CAP.lid)[2]), word: lettered(fore, left) }
}
// What of the clear lid lies over a page place on a frame, over the lid's own reach (it is wider and longer than the flat of the plate): how
// high its top is over the floor there, which point of it that is (ahead of the middle, to its left, its height at rest), and whether the
// place is over the letters' box. Null where the lid is not over that place, and on every frame after the one it bursts on: the lid has
// left the hull (`evenThrown` follows it).
export function evenLid(c: Beats, n: number, x: number, y: number): { high: number; fore: number; left: number; rest: number; word: boolean } | null {
  if (n > c.at(BURSTS.at)) return null
  const [fore, left, high] = sheet(c, n, x, y, CAP.lid), R = CAP.reach
  if (fore < R.from || fore > R.to || Math.abs(left) > R.half) return null
  // past the straight of an end and of a side at once: inside the corner's round or not on the lid
  const along = Math.max(R.from + R.round - fore, fore - (R.to - R.round), 0), aside = Math.max(Math.abs(left) - (R.half - R.round), 0)
  if (Math.hypot(along, aside) > R.round) return null
  return { high: whole(high), fore: whole(fore), left: whole(left), rest: whole(DECK.high + CAP.lid - DECK.slope * fore), word: lettered(fore, left) }
}

// ---- THE LID THROWN OFF IN THE BURST: where it is on a frame, and how near a point of the room is to it ----
// The lid is a slab: `half` its length and its width from its middle, its four corners rounded by `round`, `thick` through. On the hull it
// lies over the plate, its long side along the hull's length: `at` is the middle of its underside at rest (ahead of the hull's middle, to
// its left, over the floor), tilted down toward the nose with the deck by `slope`. It is hinged along its long side on the hull's right.
// From the frame it bursts on the figure throws it, by the seconds since: the hinge goes `back` pixels a second along the deck and `up`
// off the deck, pulled down again by `pull` a second each second, while the slab turns `nods` radians a second about the line across it
// through the hinge's middle (its fore end dipping, its hind end rising) and then `rolls` radians a second about the hinge's line (its free
// side rising first); it is seen for `seen` frames after the burst. (The figure's own numbers for its flight, in pixels; the test holds
// this law to the figure's slab.) It rides the hull while it flies: where the burst slams the hull down, the lid goes down with it.
const THROWN = { half: [94.6, 34.85], round: 30.64, thick: 3.83, at: [10.25, 0, 132.26], slope: 0.1305, back: 99.58, up: 574.5, pull: 651.1, rolls: 7, nods: 4.5, seen: 77 } as const
// The way back from the room to the hull's measures at rest on a frame: the hull is moved whole, so four of its points give it.
function rested(c: Beats, n: number): (x: number, y: number, z: number) => V3 {
  const o = evenHull(c, n, 0, 0, 0), cols = ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as const).map((e) => { const p = evenHull(c, n, e[0], e[1], e[2]); return [p[0] - o[0], p[1] - o[1], p[2] - o[2]] as V3 })
  const [p, q, r] = cols as [V3, V3, V3]
  const cross = (i: V3, j: V3): V3 => [i[1] * j[2] - i[2] * j[1], i[2] * j[0] - i[0] * j[2], i[0] * j[1] - i[1] * j[0]], dot = (i: V3, j: V3): number => i[0] * j[0] + i[1] * j[1] + i[2] * j[2]
  const all = dot(p, cross(q, r))
  return (x, y, z) => { const d: V3 = [x - o[0], y - o[1], z - o[2]]; return [dot(d, cross(q, r)) / all, dot(p, cross(d, r)) / all, dot(p, cross(q, d)) / all] }
}
export interface Thrown {
  // page pixels and height over the floor: the middle of the hinge's line, the middle of the slab, and the eight corners of the box the slab
  // fills (its underside's four, then its top's four, each round: fore right, fore left, hind left, hind right as it lay on the hull)
  hinge: V3
  middle: V3
  corners: readonly V3[]
  // the point of the slab nearest a point of the room (a page place and a height), and how far that is from it (nought: the point is in the slab)
  near(x: number, y: number, z: number): { at: V3; far: number }
}
// THE THROWN LID ON A FRAME: from the frame of the burst (on which it still lies on the hull) to the last frame it is seen on. Null before
// and after, and wherever the lid's own switch is off.
export function evenThrown(c: Beats, n: number): Thrown | null {
  const k = n - c.at(BURSTS.at)
  if (!EVEN.thrown || k < 0 || k > THROWN.seen) return null
  const t = k / FPS, T = THROWN, ca = Math.cos(T.slope), sa = Math.sin(T.slope), cr = Math.cos(T.rolls * t), sr = Math.sin(T.rolls * t), cy = Math.cos(T.nods * t), sy = Math.sin(T.nods * t)
  // the deck's own three ways in the hull's measures: along it toward the nose, across it to the hull's left, and off it
  const along: V3 = [ca, 0, -sa], off: V3 = [sa, 0, ca], flown = -T.back * t, risen = T.up * t - (T.pull * t * t) / 2
  const hinge: V3 = [T.at[0] + along[0] * flown + off[0] * risen, T.at[1] - T.half[1], T.at[2] + along[2] * flown + off[2] * risen]
  // a point of the slab by its own measures (along its length, across it from its middle, up through it) to the hull's measures and back
  const out = (u: number, v: number, w: number): V3 => {
    const d = v + T.half[1], x = u * cy + w * sy, z = -u * sy + w * cy, y = d * cr - z * sr, h = d * sr + z * cr
    return [hinge[0] + along[0] * x + off[0] * h, hinge[1] + y, hinge[2] + along[2] * x + off[2] * h]
  }
  const room = (p: V3): V3 => { const q = evenHull(c, n, p[0], p[1], p[2]); return [whole(q[0]), whole(q[1]), whole(q[2])] }
  const back = rested(c, n)
  return {
    hinge: room(hinge),
    middle: room(out(0, 0, T.thick / 2)),
    corners: [0, T.thick].flatMap((w) => ([[1, -1], [1, 1], [-1, 1], [-1, -1]] as const).map(([i, j]) => room(out(i * T.half[0], j * T.half[1], w)))),
    near: (px, py, pz) => {
      const r = back(px, py, pz), e: V3 = [r[0] - hinge[0], r[1] - hinge[1], r[2] - hinge[2]]
      const x = e[0] * along[0] + e[2] * along[2], h = e[0] * off[0] + e[2] * off[2], d = e[1] * cr + h * sr, z = -e[1] * sr + h * cr
      const u = x * cy - z * sy, w = x * sy + z * cy, v = d - T.half[1]
      // the nearest point of a slab with round corners: the nearest of its straight core, then out toward the point by the round at most
      const iu = Math.min(Math.max(u, T.round - T.half[0]), T.half[0] - T.round), iv = Math.min(Math.max(v, T.round - T.half[1]), T.half[1] - T.round)
      const gap = Math.hypot(u - iu, v - iv), share = gap > T.round ? T.round / gap : 1
      const nu = iu + (u - iu) * share, nv = iv + (v - iv) * share, nw = Math.min(Math.max(w, 0), T.thick)
      return { at: room(out(nu, nv, nw)), far: whole(Math.hypot(u - nu, v - nv, w - nw)) }
    }
  }
}

// ---- THE HELM: is a point of the room inside it, and how far under its skin ----
// The helm is a shell of two mirrored halves, rigid with the hull, the same in section all along its length; its length runs ahead and a
// little down. `at` is the rear end of the line the halves stand on (ahead of the hull's middle, over the floor, at rest) and `slope` the
// angle its length dips below level; `long` its length. The section, across that length: `outer` is the skin of one half, a row of corners
// [aside of the middle line, up from that line] from the foot of the side wall over the shoulder to the ridge on the middle line; `inner` is
// the hollow under the roof, from the foot of the inner wall up to the middle line; the hollow runs through from end to end and is open at
// both. The shell stands `skin` out of that outline on its length and its two ends reach as far past it, chamfered. The crown's blades and
// the lamps on its face are not of it. (All read off the posed figure; the test holds the law to the figure's own shell.)
const HELM = {
  at: [95.7, 122.6], slope: 0.1305, long: 65.1, skin: 2.3,
  outer: [[57.5, 0], [65.1, 36.4], [54.4, 71.6], [30.6, 94.6], [0, 102.3]],
  inner: [[38.3, 0], [38.3, 36.4], [26.8, 57.1], [0, 64.7]]
} as const
// How far a point of a section lies inside a row of corners that turns to the left as it goes: the least of its distances inside the edges.
const within = (row: readonly (readonly [number, number])[], a: number, w: number): number => {
  let least = Infinity
  for (let i = 0; i + 1 < row.length; i++) {
    const [ax, ay] = row[i]!, [bx, by] = row[i + 1]!, long = Math.hypot(bx - ax, by - ay)
    least = Math.min(least, ((bx - ax) * (w - ay) - (by - ay) * (a - ax)) / long)
  }
  return least
}
// The same of a point given in the hull's measures at rest: how far under the skin (below nought: outside it), and whether in the shell.
function helmAt(fore: number, left: number, up: number): { deep: number; shell: boolean } {
  const c = Math.cos(HELM.slope), s = Math.sin(HELM.slope), a = Math.abs(left)
  const u = (fore - HELM.at[0]) * c - (up - HELM.at[1]) * s, w = (fore - HELM.at[0]) * s + (up - HELM.at[1]) * c
  const roof = within(HELM.outer, a, w), ends = Math.min(u, HELM.long - u)
  // under the roof and the side wall; behind the front face and ahead of the rear one; inside the chamfer between them; over its foot
  const deep = w < -HELM.skin ? -1 : Math.min(roof + HELM.skin, ends + HELM.skin, (roof + ends + HELM.skin) / Math.SQRT2)
  return { deep, shell: within(HELM.inner, a, w) <= HELM.skin }
}
// IS A PLACE OF THE ROOM UNDER THE HELM'S SKIN ON A FRAME, AND HOW DEEP: a page place and a height over the floor are asked. Null: the place
// is outside the helm (or under its foot, in the hull). Else `deep` is how far the place lies under the skin: its least distance to the
// roof, to a side wall, or to the plane of the front or the rear end (not to the hollow's own faces, and not to the foot); `shell` says
// whether it is in the steel of the shell or in the hollow under the roof; `fore`, `left` and `rest` name the place in the hull's measures
// at rest. The helm's halves stand shut on all but the frames on which the slamming foot is off the floor or pinned up on a body; there the
// figure parts them a little about their feet (the ridge opens along the middle line) and `shut` is false: the answer is then of the shut
// helm, and is not held to the figure.
export function evenHelm(c: Beats, n: number, x: number, y: number, z: number): { deep: number; shell: boolean; shut: boolean; fore: number; left: number; rest: number } | null {
  // the hull is moved whole, so its law is linear in the three measures of a point: four of its points give the way back from the room
  const o = evenHull(c, n, 0, 0, 0), cols = ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as const).map((e) => { const p = evenHull(c, n, e[0], e[1], e[2]); return [p[0] - o[0], p[1] - o[1], p[2] - o[2]] as V3 })
  const [p, q, r] = cols as [V3, V3, V3], d: V3 = [x - o[0], y - o[1], z - o[2]]
  const cross = (i: V3, j: V3): V3 => [i[1] * j[2] - i[2] * j[1], i[2] * j[0] - i[0] * j[2], i[0] * j[1] - i[1] * j[0]], dot = (i: V3, j: V3): number => i[0] * j[0] + i[1] * j[1] + i[2] * j[2]
  const all = dot(p, cross(q, r)), fore = dot(d, cross(q, r)) / all, left = dot(p, cross(d, r)) / all, rest = dot(p, cross(q, d)) / all
  const said = helmAt(fore, left, rest)
  if (said.deep < 0) return null
  return { deep: whole(said.deep), shell: said.shell, shut: heavedBy(evenBody(c, n).old) === 0, fore: whole(fore), left: whole(left), rest: whole(rest) }
}

// Where the plate sits on the leg it stands on, and, once it is off, where it sat: it rides the skid with the planted leg.
export function evenPlate(c: Beats, n: number): V3 {
  const b = evenBody(c, n), on = pointOf({ x: b.x + b.shove.x, y: b.y + b.shove.y, heading: b.heading }, PLATE.on[0], PLATE.on[1], PLATE.on[2])
  return [on.x, on.y, on.z]
}

// The stance the kit's figure is posed with on a frame.
export function evenStance(c: Beats, n: number, him?: { x: number; y: number } | null): Stance {
  const b = evenBody(c, n), tips = b.tip[0] !== 0 || b.tip[1] !== 0
  // the kit flies the shed plate from the leg to its place before it moves the body by the skid's `shove`, so the plate would be carried along
  // with the skid and step back as the skid passes into the body's place: its place is handed less the shove, and it flies to where it lies
  const flown = b.shove.x !== 0 || b.shove.y !== 0 ? { x: PLATE.to.x - b.shove.x, y: PLATE.to.y - b.shove.y, z: PLATE.to.z } : PLATE.to
  return {
    x: b.x, y: b.y, heading: b.heading,
    ...(b.walked > 0 ? { walked: b.walked } : {}),
    ...(b.old !== null ? { old: b.old, calm: b.calm } : b.lean > 0 ? { old: OLD.recoil(1 - b.lean / 2), ...(b.calm > 0 ? { calm: b.calm } : {}) } : {}),
    ...(b.turret > 0 ? { turret: b.turret } : {}),
    ...(b.shove.x !== 0 || b.shove.y !== 0 ? { shove: b.shove } : {}),
    ...(him ? { him: { x: him.x, y: him.y } } : {}),
    // what it has lost is said here, not read by the kit off a frame of the other cut; the look's own time runs on from the first keyed frame
    state: { frame: (c.today(c.at(ENTRY.from))?.frame ?? c.at(ENTRY.from)) + Math.min(Math.max(n, c.at(ENTRY.from)), c.at(ENTRY.until)) - c.at(ENTRY.from), shed: b.shed === null ? null : { since: b.shed, to: flown }, carriage: b.carriage, shut: false, bare: 0 },
    ...(b.form?.stage ? { stage: b.form.stage } : {}),
    states: { glass: 1, eye: b.eye, lamps: b.lamps, sag: b.sag, ...(tips ? { tip: b.tip } : {}), ...(b.form ? { guard: false, core: b.form.core, white: b.form.white, bores: b.form.bores, ...(b.form.burst >= 0 ? { burst: b.form.burst, ...(EVEN.thrown ? {} : { lidFlies: false }) } : {}) } : {}) }
  }
}

// THE SKIDS, for whoever lays dust: the frames a skid runs over, and where each foot stands when it starts and when it has stopped (page pixels;
// 0 left fore, 1 right fore, 2 left hind, 3 right hind). The test holds them to the posed figure.
// `air`: the feet that are off the floor through it and scrape nothing. A foot that leaves the floor before the skid is over says the frame
// it leaves on (`until`), and `to` is where it leaves.
// The last is not a blow's: in its burst the legs go over to their standing places with three feet on the floor, and those three are dragged
// (`DRAGS`: for each foot where it stands on the beat and where it has stopped, or leaves the floor, so many frames after; from the body's
// place on the beat, page pixels; read off the posed figure).
const DRAGS = { at: BURSTS.at, frames: 4, air: [0], feet: [[-173.1, 179.8, -159.2, 146.7, 4], [-216.5, -142.6, -213.6, -161.9, 4], [195, 192.2, 161.2, 179.6, 4], [180.8, -193.5, 199.3, -181.3, 2]] } as const
// With the turn under the kick on (on trial), the feet do not scrape from the kick on: the turning hull lifts each to a new foothold first, and
// all four scrape together only from `after` frames after the kick to the skid's end; that is the skid it says then (`feet`: each from the
// body's place on those frames; read off the posed figure). The footholds it finds before are said with the footfalls (`falls`, as there):
// those of the turn, the four of its stagger back and the four forward, turned; none after them, for turned it stands on those footholds to
// the frame before the beat its first rocket comes down on.
const TURNED = {
  after: 8, feet: [[-208, 88.6], [-114.1, -199.1], [116.1, 233.8], [264.5, -112.5]],
  falls: [
    ['30.2+', 4, 0, -98, 178], ['30.2+', 4, 1, -51, -162], ['30.2+', 5, 2, 237, 277], ['30.2+', 6, 0, -75, 127], ['30.2+', 7, 3, 407, -70], ['30.2+', 8, 1, 34, -158],
    ['30.3', 9, 1, 88, -158], ['30.3', 10, 0, -7, 130], ['30.3', 10, 3, 466, -72], ['30.3', 12, 2, 317, 274],
    ['30.3', 19, 0, -57, 130], ['30.3', 19, 2, 268, 274], ['30.3', 20, 1, 38, -158], ['30.3', 20, 3, 417, -72]
  ]
} as const
export interface Skid { at: string; from: number; until: number; by: { x: number; y: number }; air: readonly number[]; feet: readonly { from: { x: number; y: number }; to: { x: number; y: number }; until?: number }[] }
export function evenSkids(c: Beats): Skid[] {
  const burst = c.at(DRAGS.at), a = evenBody(c, burst), z = evenBody(c, burst + DRAGS.frames)
  return [
    ...SKIDS.map((s) => {
      const turned = EVEN.spun && s.at === SPUN.at, from = c.at(s.at) + (turned ? TURNED.after : 0), until = s.to ? c.at(s.to) : from + s.frames!, b = evenBody(c, from), z = evenBody(c, until)
      const a = turned ? { x: b.x + b.shove.x, y: b.y + b.shove.y } : b, by = { x: z.x - a.x, y: z.y - a.y }
      return { at: s.at, from, until, by, air: s.air ?? [], feet: (turned ? TURNED.feet : s.feet).map(([dx, dy]) => ({ from: { x: a.x + dx, y: a.y + dy }, to: { x: z.x + dx, y: z.y + dy } })) }
    }),
    {
      at: DRAGS.at, from: burst, until: burst + DRAGS.frames, by: { x: whole(z.x - a.x), y: whole(z.y - a.y) }, air: DRAGS.air,
      feet: DRAGS.feet.map(([x0, y0, x1, y1, frames]) => ({ from: { x: whole(a.x + x0), y: whole(a.y + y0) }, to: { x: whole(a.x + x1), y: whole(a.y + y1) }, ...(frames < DRAGS.frames ? { until: burst + frames } : {}) }))
    }
  ]
}

// THE FOOTFALLS of the struck body, for whoever raises dust under them: the frame a lifted foot is down again (so many frames after its beat),
// which foot, and where, from the place the body comes in on (pixels back along its line, pixels to its left). Read off the posed figure; the
// test holds them to it. The reel's swaying forefoot and the hind foot across from it; the same two stamping down after its first buck, the
// other two after its second, and the first two again, pawing; the two footfalls of the step under the second fist; the four of the stagger
// under the third; the two feet thrown out ahead as it falls level and the forefoot that comes down with the hull, and the same two as it
// steps back.
const FALLS: readonly (readonly [at: string, after: number, foot: number, back: number, aside: number])[] = [
  ['29.1', 24, 0, -119, 134], ['29.1', 24, 3, 256, -207], ['29.2', 10, 0, -119, 134], ['29.2', 10, 3, 256, -207],
  ['29.2+', 8, 1, -173, -148], ['29.2+', 8, 2, 201, 193], ['29.3', 7, 0, -119, 134], ['29.3', 7, 3, 256, -207],
  ['29.4', 2, 0, -119, 184], ['29.4', 2, 3, 256, -157], ['29.4', 7, 1, -173, -108], ['29.4', 7, 2, 201, 233],
  ['29.4+', 2, 0, -119, 224], ['29.4+', 2, 3, 256, -118], ['29.4+', 5, 1, -173, -68], ['29.4+', 5, 2, 201, 273],
  ['29.4+', 11, 1, -173, -116], ['29.4+', 11, 2, 201, 225], ['29.4+', 14, 0, -119, 175], ['29.4+', 14, 3, 256, -166],
  [FALLS_LEVEL.at, 13, 0, -168, 176], [FALLS_LEVEL.at, 13, 3, 207, -166], [FALLS_LEVEL.at, 14, 1, -167, -109], [FALLS_LEVEL.at, 35, 0, -118, 176], [FALLS_LEVEL.at, 35, 3, 257, -166],
  ['30.3', 6, 1, -5, -109], ['30.3', 6, 2, 369, 232], ['30.3', 10, 0, 42, 176], ['30.3', 10, 3, 417, -166],
  ['30.3', 20, 0, -6, 176], ['30.3', 20, 3, 368, -166], ['30.3', 24, 1, -55, -109], ['30.3', 24, 2, 320, 232]
]
// THE FOOTFALLS OF ITS WALK: what the body's count of its way (`walked`) has come to when a lifted foot is down again, which foot, and where,
// from the place the walk starts on (page pixels). Read off the posed figure; the test holds them to it. A footfall is on the first frame the
// count is that far.
const TREADS: readonly (readonly [along: number, foot: number, x: number, y: number])[] = [
  [17.75, 0, -208, 192], [17.75, 3, 167, -150], [33.5, 1, -207, -101], [33.5, 2, 168, 241], [49, 0, -207, 231], [49, 3, 168, -110],
  [62.75, 1, -206, -60], [62.75, 2, 169, 282], [78.5, 0, -206, 272], [78.5, 3, 169, -69], [100.25, 1, -253, -20], [100.25, 2, 121, 322],
  [113.75, 0, -247, 264], [113.75, 3, 127, -78], [129.25, 1, -295, -22], [129.25, 2, 80, 320], [144.25, 0, -288, 264], [144.25, 3, 87, -78],
  [159, 1, -335, -22], [159, 2, 40, 320], [175.5, 0, -327, 264], [175.5, 3, 47, -78],
  [206.25, 1, -370, -20], [206.25, 2, 5, 322], [212.75, 0, -368, 264], [212.75, 3, 7, -78], [237, 1, -415, -26], [237, 2, -40, 315],
  [241.5, 0, -359, 312], [241.5, 3, 15, -29]
]
// THE FOOTFALLS FROM ITS BURST ON, the same way: the two feet its legs lift as they find their footing in the burst; a pair under each
// shot, a foothold back each time, turn about; the left forefoot and the right hind foot on each stamp as it paws; and those two again a
// foothold forward on its last leg.
const LATER: readonly (readonly [at: string, after: number, foot: number, back: number, aside: number])[] = [
  ['36.1', 7, 0, -159, 294], ['36.1', 7, 3, 216, -47],
  ['36.3', -34, 1, -165, 9], ['36.3', -34, 2, 210, 351], ['36.3', -22, 0, -118, 294], ['36.3', -22, 3, 257, -47],
  ['36.3', -10, 1, -125, 9], ['36.3', -10, 2, 250, 351], ['36.3', 2, 0, -78, 294], ['36.3', 2, 3, 297, -47],
  ['36.4+', -29, 1, -85, 9], ['36.4+', -29, 2, 290, 351], ['37.1', -31, 0, -38, 294], ['37.1', -31, 3, 337, -47],
  ['36.4+', 0, 0, -39, 344], ['36.4+', 0, 3, 336, 3], ['37.1', 0, 0, -39, 294], ['37.1', 0, 3, 336, -48], ['37.1+', 0, 0, -39, 344], ['37.1+', 0, 3, 336, 3],
  ['37.2', 0, 0, -39, 294], ['37.2', 0, 3, 336, -48], ['37.2+', 0, 0, -39, 344], ['37.2+', 0, 3, 336, 3],
  ['37.3', -1, 0, -87, 294], ['37.3', -1, 3, 287, -47]
]
export interface Footfall { frame: number; foot: number; on: { x: number; y: number } }
export function evenFootfalls(c: Beats): Footfall[] {
  const bx = -Math.cos(ENTRY.heading), by = -Math.sin(ENTRY.heading), lx = Math.sin(ENTRY.heading), ly = -Math.cos(ENTRY.heading)
  const off = fired(c)[1] + BAY.shuts - WALK.early, there = c.at(WALK.to), sets = EVEN.spun ? SPUN.sets : 0, begun = evenBody(c, off), start = { x: begun.x - lx * sets, y: begun.y - ly * sets }
  // with the turn under the kick on, the footholds of the turn stand in place of those after the long skid
  const struck = EVEN.spun ? [...FALLS.filter(([at]) => at !== SKIDS[1]!.to), ...TURNED.falls] : FALLS
  let frame = off
  const said = ([at, after, foot, back, aside]: readonly [string, number, number, number, number]): Footfall => ({ frame: c.at(at) + after, foot, on: { x: whole(ENTRY.x + bx * back + lx * aside), y: whole(ENTRY.y + by * back + ly * aside) } })
  return [
    ...struck.map(said),
    ...TREADS.map(([along, foot, x, y]) => { while (frame < there && evenBody(c, frame).walked < along) frame++; return { frame, foot, on: { x: whole(start.x + x), y: whole(start.y + y) } } }),
    ...LATER.map(said)
  ]
}
// THE FRAMES THE EYE GUTTERS ON after the kick, for whoever throws sparks off it: the frame, and the eye's place on it (page pixels, height).
export function evenGutters(c: Beats): { frame: number; x: number; y: number; z: number }[] {
  const kick = c.at(EYE.flares), keys = EYE.gutters
  return keys.filter(([, level], i) => i > 0 && i < keys.length - 1 && level < keys[i - 1]![1] && level < keys[i + 1]![1])
    .map(([after]) => { const frame = kick + after, p = evenHull(c, frame, EVEN_POINTS.eye[0], EVEN_POINTS.eye[1], EVEN_POINTS.eye[2]); return { frame, x: whole(p[0]), y: whole(p[1]), z: whole(p[2]) } })
}

// ---- ITS OWN BLOWS: what strikes, where and when ----
// THE ROCKETS: each leaves the bay's mouth on `leaves`, from where the hull has the mouth on that frame, and comes down on `to` on `lands`
// (page pixels and height); `hole` says it strikes the floor (the thirteen) and not him (the last).
export interface Rocket { leaves: number; lands: number; from: Spot; to: Spot; high: number; hole: boolean }
export function evenRockets(c: Beats): Rocket[] {
  const [fires] = fired(c)
  const one = (i: number, lands: number, to: Spot, hole: boolean): Rocket => { const leaves = fires + VOLLEY.apart * i, from = pointOf(evenBody(c, leaves), BAY.mouth[0], BAY.mouth[1], BAY.mouth[2]); return { leaves, lands, from, to, high: VOLLEY.high[0] + VOLLEY.high[1] * (lands - leaves) ** 2, hole } }
  return [
    ...VOLLEY.lands.map(([at, after, x, y], i) => one(i, c.at(at) + after, { x, y, z: 0 }, true)),
    one(VOLLEY.lands.length, c.at(VOLLEY.last.lands), { x: VOLLEY.last.to[0], y: VOLLEY.last.to[1], z: VOLLEY.last.to[2] }, false)
  ]
}
// A rocket on its way: the kit's rocket (its body, nose and tail by the kit's own numbers) on a flight as long as this one's; the kit's own
// flight is one fixed length, so the kit is asked for the burst alone.
function flies(n: number, r: Rocket, out: Flame[]): void {
  const span = r.lands - r.leaves, u = (n - r.leaves) / span
  if (u > 0 && u < 1) {
    const p = (back: number): Spot => arc(r.from, r.to, r.high, Math.max(0, u - (back * ROCKET.flight) / span))
    for (const [a, b, wide, k] of ROCKET.tail) out.push({ kind: 'bar', from: p(b), to: p(a), wide, colour: HOT, k })
    out.push({ kind: 'bar', from: p(ROCKET.body), to: p(0), wide: ROCKET.wide, colour: ROCKET.dark, k: 1 }, { kind: 'puff', at: p(0), r: ROCKET.nose, colour: HOT, k: 1, add: true })
    if (r.lands - n <= VOLLEY.glow) out.push({ kind: 'glow', at: p(0), colour: HOT, power: 0.6, reach: 500 })
  }
  if (n < r.lands) return
  // the kit's burst on this frame, all of it but its light; and the light of the kit's burst, run through in fewer frames
  const lit = (f: Flame): boolean => f.kind === 'glow' || (f.kind === 'puff' && f.add === true), all: Flame[] = [], quick: Flame[] = []
  rocket(n, r.to, r.to, r.lands, 0, all, r.hole ? undefined : r.lands)
  for (const f of all) if (!lit(f)) out.push(f)
  if (n - r.lands >= VOLLEY.dies) return
  rocket(r.lands + ((n - r.lands) * ROCKET.blast) / VOLLEY.dies, r.to, r.to, r.lands, 0, quick, r.lands)
  for (const f of quick) if (lit(f)) out.push(r.hole || f.kind !== 'puff' ? f : { ...f, at: r.to })
}
// What burns on a frame: the rockets, and the bay's own light on the hull while they leave; and, with the plate that bursts off the leg, the
// kit's own burst where it sat (from the frame after the blast) and the glint that rides it to where it comes to lie.
export function evenFire(c: Beats, n: number): Flame[] {
  const out: Flame[] = [], [fires, spent] = fired(c)
  if (n < fires || n >= c.at(ENTRY.turns)) return out
  const all = evenRockets(c)
  if (n <= spent) out.push({ kind: 'glow', at: pointOf(evenBody(c, n), BAY.mouth[0], BAY.mouth[1], BAY.mouth[2]), colour: HOT, power: 0.5, reach: 260 })
  for (const r of all) flies(n, r, out)
  const blast = c.at(PLATE.at)
  if (n > blast && n <= blast + SHED.flight + SHED.frames) {
    const sat = evenPlate(c, blast), from = { x: sat[0], y: sat[1], z: sat[2] }
    sparks(n, blast + 1, from, out)
    glint(n, blast, from, PLATE.to, out)
  }
  return out
}
// THE SLAM FOOT, by its law: where it is on a frame (page pixels and height over the floor), from the frame the walk ends. The test holds it
// to the posed figure. Whoever is struck by it takes his place from it.
export function evenSole(c: Beats, n: number): V3 | null {
  const b = evenBody(c, n)
  if (b.old === null) return null
  const top = OLD.slam(0), hit = HIT.lifted(0), lerp = (a: readonly number[], z: readonly number[], u: number): number[] => a.map((v, i) => v + (z[i]! - v) * unit(u))
  const moved = b.old <= top ? lerp(SOLE.down, SOLE.top, ease((b.old - OLD.rear(0)) / (OLD.rear(1) - OLD.rear(0)))) : lerp(SOLE.top, SOLE.down, unit((b.old - top) / (hit - top)) ** 2)
  const p = lerp(moved, SOLE.walked, b.calm), on = pointOf({ x: b.x + b.shove.x, y: b.y + b.shove.y, heading: b.heading }, p[0]!, p[1]!, p[2]!)
  return [on.x, on.y, on.z]
}
// WHERE THE FOOT COMES DOWN ON THE FLOOR, for whoever breaks the floor under it: the beat, the frame it is down on, and the sole's middle there.
export function evenStamps(c: Beats): { at: string; frame: number; on: V3 }[] {
  const frame = c.at(STAMP.at)
  return [{ at: STAMP.at, frame, on: evenSole(c, frame)! }]
}
// THE CANNON'S BARREL, by its law, from the frame it stands upright to the frame it is torn off on (null before and after): page pixels and
// height over the floor, the hull's skid, tip and sink in it. `pivot` and `mouth` are the two ends of its middle line, `reach` pixels
// apart; `over` is how far over level it points, radians (in the hull's own measures); `at(d)` is the point of its middle line `d` pixels
// from the pivot and `under(d)` the point of its underside there. The test holds it to the posed figure.
export interface Barrel { pivot: V3; mouth: V3; over: number; reach: number; at(d: number): V3; under(d: number): V3 }
export function evenBarrel(c: Beats, n: number): Barrel | null {
  const b = evenBody(c, n)
  if (!b.carriage || b.turret < BARREL.upright) return null
  const [fore, up, reach] = pivoted(b.turret), over = raised(b.turret), cos = Math.cos(over), sin = Math.sin(over)
  const on = (ahead: number, high: number): V3 => { const t = tipped([ahead, 0, high], b.tip, b.sag), p = pointOf({ x: b.x + b.shove.x, y: b.y + b.shove.y, heading: b.heading }, t[0], t[1], t[2]); return [p.x, p.y, p.z] }
  const at = (d: number): V3 => on(fore + d * cos, up + d * sin)
  return { pivot: at(0), mouth: at(reach), over, reach, at, under: (d) => { const r = thick(d, reach); return on(fore + d * cos + r * sin, up + d * sin - r * cos) } }
}
// The place along the barrel that takes him and that he holds to the stop (pixels from the pivot), and how far over level it stops (radians).
export const EVEN_RIDES = { along: STOPS.along, stops: STOPS.over } as const
// The frame the cannon is torn off on (it is on its seat on that frame, its pivot at `pivot`) and the first frame it is gone from the hull.
export function evenTorn(c: Beats): { at: string; frame: number; gone: number; pivot: V3 } {
  const frame = c.at(CANNON.tears)
  return { at: CANNON.tears, frame, gone: frame + 1, pivot: evenBarrel(c, frame)!.pivot }
}
// Its blows that land on him: the beat, what lands, and where (page pixels and height) on that frame.
export const EVEN_STRIKES: readonly { at: string; with: 'rocket' | 'sole' | 'barrel' }[] = [{ at: VOLLEY.last.lands, with: 'rocket' }, { at: SLAM.lands, with: 'sole' }, { at: CANNON.strikes, with: 'barrel' }]
export function evenStrikes(c: Beats): { at: string; frame: number; with: 'rocket' | 'sole' | 'barrel'; on: V3 }[] {
  return EVEN_STRIKES.map((s) => {
    const frame = c.at(s.at), last = VOLLEY.last.to
    return { ...s, frame, on: s.with === 'rocket' ? [last[0], last[1], last[2]] : s.with === 'sole' ? evenSole(c, frame)! : evenBarrel(c, frame)!.under(STOPS.along) }
  })
}

// THE SIX HEAVY SHOTS, for whoever draws them: places and frames only. Each leaves a bore's mouth (where the hull has it on that frame) and
// comes down on its place of the floor `flight` frames later; `onHim`: whether the other fighter stands on that place then. `at(n)` on a
// frame of its flight (the frame it leaves to the frame it lands, both in): where it is (page pixels, height), how far it has `come` from
// the mouth in a straight line, its `heading` over the page (radians: the angle of its way over the floor, by page y against page x), its
// `climb` (how much it rises for each pixel it goes over the floor: under nought when it falls; a plain number on every frame), the
// `share` of its flight's frames that is behind it (nought on the frame it leaves, one on the frame it lands) and its `speed` (pixels a
// frame through the room, the rise or fall counted in). Null on any other frame.
export interface Shot {
  leaves: number
  lands: number
  bore: number
  from: Spot
  to: Spot
  onHim: boolean
  at(n: number): { x: number; y: number; z: number; come: number; heading: number; climb: number; share: number; speed: number } | null
}
export function evenShots(c: Beats): Shot[] {
  const leaves = shot(c)
  return SHOTS.lands.map(([, , x, y], i) => {
    const bore = SHOTS.bores[i]!, start = leaves[i]!, side = (bore - 1) * SHOTS.mouth[1], way = SHOTS.ways[i] ?? null
    const m = evenHull(c, start, SHOTS.mouth[0], side, SHOTS.mouth[2])
    const toward = (p: V3): [number, number] => { const far = Math.hypot(p[0] - m[0], p[1] - m[1]); return [(p[0] - m[0]) / far, (p[1] - m[1]) / far] }
    // over the floor: `long`, the length of its way, and `over(w)`: where it is and which way it goes when it has gone `w` of it
    let long: number, top: number, over: (w: number) => [number, number, number, number]
    if (way === null) {
      const d = toward([x, y, 0])
      long = Math.hypot(x - m[0], y - m[1]); top = 0
      over = (w) => [m[0] + w * d[0], m[1] + w * d[1], d[0], d[1]]
    } else {
      // `d`: the way the bore points; `e`: across it, toward the side the place lies on; the bend's middle lies out along the bore and a
      // radius to that side, and the bend ends where the straight line to the place leaves it
      const [out, round] = way, d = toward(evenHull(c, start, SHOTS.mouth[0] + 100, side, SHOTS.mouth[2])), l = toward(evenHull(c, start, SHOTS.mouth[0], side + 100, SHOTS.mouth[2]))
      const turn = (x - m[0]) * l[0] + (y - m[1]) * l[1] < 0 ? -1 : 1, e = [turn * l[0], turn * l[1]] as const
      const cx = m[0] + out * d[0] + round * e[0], cy = m[1] + out * d[1] + round * e[1]
      const wd = (x - cx) * d[0] + (y - cy) * d[1], we = (x - cx) * e[0] + (y - cy) * e[1], far = Math.hypot(wd, we)
      const bend = (Math.atan2(we, wd) + Math.asin(round / far) + 2 * Math.PI) % (2 * Math.PI), last = Math.sqrt(far * far - round * round)
      long = out + round * bend + last; top = Math.max(SHOTS.high[0], SHOTS.high[1] * long)
      over = (w) => {
        const t = Math.min(Math.max((w - out) / round, 0), bend), hx = Math.cos(t) * d[0] + Math.sin(t) * e[0], hy = Math.cos(t) * d[1] + Math.sin(t) * e[1]
        const off = w <= out ? w - out : Math.max(w - out - round * bend, 0)
        return [cx + round * (Math.sin(t) * d[0] - Math.cos(t) * e[0]) + off * hx, cy + round * (Math.sin(t) * d[1] - Math.cos(t) * e[1]) + off * hy, hx, hy]
      }
    }
    return {
      leaves: start, lands: start + SHOTS.flight, bore, from: { x: whole(m[0]), y: whole(m[1]), z: whole(m[2]) }, to: { x, y, z: 0 }, onHim: SHOTS.meets[i]!,
      at: (n) => {
        if (n < start || n > start + SHOTS.flight) return null
        // `p`: the share of its way over the floor that is behind it, `pace`: how fast that grows by the frame (one pace from mouth to place;
        // the one with no way of its own, its first frame apart); over the floor: straight down from the mouth's height, and the arc on top
        const t = n - start, u = t / SHOTS.flight, rest = (long - SHOTS.first) / (SHOTS.flight - 1)
        const p = way !== null ? u : (t <= 1 ? SHOTS.first * t : SHOTS.first + rest * (t - 1)) / long, pace = way !== null ? 1 / SHOTS.flight : (t < 1 ? SHOTS.first : rest) / long
        const [px, py, hx, hy] = over(long * p), pz = m[2] * (1 - p) + 4 * top * p * (1 - p), rise = -m[2] + 4 * top * (1 - 2 * p)
        return {
          x: whole(px), y: whole(py), z: whole(pz), come: whole(Math.hypot(px - m[0], py - m[1], pz - m[2])), heading: whole(Math.atan2(hy, hx)),
          climb: whole(rise / long), share: whole(u), speed: whole(Math.hypot(long, rise) * pace)
        }
      }
    }
  })
}

// ---- FOR THE THIN CELLS ----
export interface EvenMachine {
  // The frames it is keyed on: from `from` to before `until`.
  from: number
  until: number
  stand(n: number): Stand
  pose(n: number, m: Machine, light?: (e: Emitter) => void): void
  fire(n: number): readonly Flame[]
  // What a cell's draw is: it pushes the two shapes of the one body of the new count, bound to this pose and this fire. `parts` are that body's.
  draw: Draw
  parts: Record<string, PartMaker>
  spot: Where
  hull(n: number, fore: number, left: number, up: number): V3
  skids: readonly Skid[]
  footfalls: readonly Footfall[]
  gutters: readonly { frame: number; x: number; y: number; z: number }[]
  rockets: readonly Rocket[]
  sole(n: number): V3 | null
  stamps: readonly { at: string; frame: number; on: V3 }[]
  barrel(n: number): Barrel | null
  torn: { at: string; frame: number; gone: number; pivot: V3 }
  shots: readonly Shot[]
  thrown(n: number): Thrown | null
}
// The machine of these bars for a cell: null while the switch is off. `gaze` is where its eye and turret look (the caller's; unset, straight ahead).
export function machineEven(c: Beats, gaze?: (n: number) => { x: number; y: number } | null): EvenMachine | null {
  if (!EVEN.on) return null
  const stand = (n: number): Stand => { const b = evenBody(c, n); return { x: b.x + b.shove.x, y: b.y + b.shove.y, heading: b.heading } }
  // The kit reads the body's time and what it has lost by a frame of the 55-bar cut: the frame there on the same place of the music.
  const kit = (n: number): number => c.today(n)?.frame ?? n
  const pose = (n: number, m: Machine, light?: (e: Emitter) => void): void => act(kit(n), m, evenStance(c, n, gaze?.(n)), light)
  const fire = (n: number): readonly Flame[] => evenFire(c, n)
  return {
    from: c.at(ENTRY.from),
    until: c.at(ENTRY.until),
    stand,
    pose,
    fire,
    draw: bound53(pose, fire),
    parts,
    spot: (a): Spot => { const s = stand(a.n); return { x: s.x, y: s.y, z: HULL.z } },
    hull: (n, fore, left, up) => evenHull(c, n, fore, left, up),
    skids: evenSkids(c),
    footfalls: evenFootfalls(c),
    gutters: evenGutters(c),
    rockets: evenRockets(c),
    sole: (n) => evenSole(c, n),
    stamps: evenStamps(c),
    barrel: (n) => evenBarrel(c, n),
    torn: evenTorn(c),
    shots: evenShots(c),
    thrown: (n) => evenThrown(c, n)
  }
}
