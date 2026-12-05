// THE HERO UNDER THE SECOND CLOCK (the cut of 53 bars), from 21.1 on. Kept by the fight helper. BLOCKING of bars 29 to 34.
// One function of the frame for the thin cells of the new sequences: `heroEvenAt` (his pose and place), `drawHeroEven` (the same handed to his
// body) and `spotHeroEven` (where he is, for the lens, the beams and the machine's aim). Frames are scene frames of the cut of 53 bars; places
// are written as bar and beat of that cut and asked of its clock (../clock/plan53). Nothing is kept from frame to frame.
//
// BARS 21 TO 28 (the lines and the power-up) are the 55-bar cut's bars 17 to 24, carried whole up to his leap of 28.4+: a frame there is asked
// of the old keys (./fight-hero-keys.ts) on the same place of the music, and nothing of them is changed.
// THE STIRS of bars 24 to 26 are a trial behind a switch (below): off, nothing of the carried bars is touched.
// BARS 29 AND 30 are new keys, laid with the same tools (./fight-moves.ts) on the second clock: the flying uppercut under the leaned chin on
// 29.1; he goes on up and shuts both hands on a fitting of the helm's brow, is thrown out from it twice as the hull heaves, lets go in the
// second throw and comes down on its face; three fists on the leaned helm on 29.3+, 29.4 and 29.4+, each from further back; he jumps back
// off the third to the floor, runs back, turns in a skid, coils and flies into the kick in the eye on 30.2+; he lands on 30.3, slides back,
// is up on guard, keeps his place, and backs away when the first rocket has left on 30.4+. The thirteen frames of his leap after 28.4+ are new too, since the chin he flies
// at stands further off than the carried bars had it.
// BARS 31 AND 32 are new keys too, laid to the table of the twelve rockets that fall on the room (the machine's kit's, read below): he gives
// ground as they leave, runs from the bar line in a bend down the page, and the third bursts beside him and throws him back, over once in
// the air; he comes down, slides, and is up fourteen frames after it; he runs on up the page past the near end of the fallen top of pillar 1
// and round its far side, rearing from each burst of the room; the eleventh comes down before him and the twelfth beside him, and it throws
// him high, over twice, onto the fallen top, where he slides to its edge. He gets up, looks up, sees the thirteenth, and over the last eight
// frames brings both forearms up and across before his point and
// springs back; it bursts on them on 31.4+ and he is gone backward, fastest on the first frame and slower on every frame after, into pillar 0
// on 32.1, which all but stops him; he slides down its face, tumbles round it and rolls clear to the left as its top comes down, lies a few frames,
// gets up and gives ground to his crouch of 32.3; on 32.4 he darts low at the machine, and on 32.4+ the falling sole drives him down onto his
// knees, both hands flat under it; on the next frame he is flat under it, his hands against the sole, pinned to the bar line of 33.
// BARS 33 AND 34 are new keys too: pinned, his arms shaking, to 33.2+, where his arms go straight, the foot is thrown up and he comes up onto a
// knee; on 33.3 he turns both open palms across, down the page, at the thigh plate of the planted left foreleg, and the one blast is on the plate
// on 33.4; he gets to his feet as the raised foot stamps. On 34.1 he crouches and runs in at the hull; he leaves the floor sixteen frames before
// 34.2+, still climbing when the falling barrel takes him on the chest and carries him forward and down in three frames onto the helm's crest,
// where both his shoes bite and it stops dead; on 34.3 he heaves and the pivot tears; from the frame after the loose piece is in his hands
// (`evenCannon`), he turns once with it and lets go on 34.3+, and it flies at the right glass. He hops back down onto the deck and ends on the
// bar line of 35 in the stand the next bars begin on.
//
// WHO AIMS AT WHOM, as ever: whoever strikes aims at the other; the struck one reads nobody. In bars 29 and 30 every blow is his and his place
// is found from a point of the machine (`evenHull`, below): the machine's own function where its keeper's kit file is in the tree, and where it
// is not, a STAND-IN set to the figures its keeper measured on its own body. The rocket of 31.4+ is aimed at a fixed place of the room, and his
// forearms are on that place on that frame (`EVEN_TAKEN`). THE SLAM of 32.4+ is the one blow he takes whose places are read from the striker:
// where the sole meets him and where he lies under it come from the foot (`evenSole`, below, found the same way as the hull). The blast of
// 33.4 is aimed at a place of the page its keeper measured (the thigh plate). THE BARREL of 34.2+ is read from the striker too (`evenBarrel`,
// found the same way): his chest is on one place along its underside from the contact to the stop.
import * as THREE from 'three'
import { ARM, makeArms } from '../../../cursor/act/arms'
import { OUTLINE, UNIT } from '../../../cursor/contract'
import { POSES, STAND, jawOf, mixPose, reachOf, shoulderOf, type StandPose } from '../../../cursor/stand/rig'
import type { DrawList } from '../../../stage/types'
import type { At } from '../contract'
import { at, today } from '../clock/plan53'
import { drawHero } from './fight-hero-draw'
import { WAKE, heroAt, type Contact, type HeroState } from './fight-hero-keys'
import { BODY, machineHull, machineStand } from './fight-machine'
import { LENGTH, MOVES, SCALE, UP, lay, limbOf, onPage, points, sample, type Ease, type Hull, type Key, type Laid, type Limb, type Move, type V3, type When } from './fight-moves'

const fo = (w: When): number => (typeof w === 'string' ? at(w) : at(w[0]) + w[1])
const unit = (v: number): number => Math.min(1, Math.max(0, v))

// ---- THE STAND-IN MACHINE of bars 29 and 30 (the machine's keeper's function replaces it; the figures are that keeper's, MEASURED on its body) ----
// Up to his leap of 28.4+ it is where the carried bars have it. From the leap on it is LEANED BACK, nose up, feet planted (its chin at (734,538),
// 179 up, on the bar line). The uppercut drives it one foothold, 40 pixels in eight frames, still leaned. It does not right itself: it reels through
// beats 2 and 3, creeping forward under 2.5 pixels a frame, and each of the three fists knocks the leaned body back again (30, 24 and 17 pixels, most
// of it on the frame after contact) with no foothold moved. Over 30.1 to 30.2 it comes down level with a side step of 32 pixels down the page, to
// y 567. The kick of 30.2+ drives it 120 pixels, level, to (860,567), dead on the tenth frame.
const LEAP = at('28.4+') // the last frame the carried bars answer for him: from the next one his leap is aimed at the leaned chin
const STOOD = { x: 700, y: 535 } as const // the middle of its feet's stand as it comes over the bar line
const DRIVEN = [20.9, 10.7, 5.1, 1.8, 0.9, 0.4, 0.15, 0.05] as const // the foothold of 29.1, pixels on each frame after contact (40 in all)
const FISTS = [['29.3+', 30], ['29.4', 24], ['29.4+', 17]] as const // each fist and how far it knocks the leaned body back
const BUCKS = [['29.2', 0.22], ['29.2+', 0.3]] as const // the two heaves while he holds on: when, and how much further back it leans at the most
const BUCK = [0.4, 0.8, 1, 0.85, 0.6, 0.35, 0.15] as const // the share of a heave on its frame and the six after
const bucked = (frame: number): number => sum(BUCKS.map(([name, most]) => most * (BUCK[frame - at(name)] ?? 0)))
const KNOCK = [0.7, 0.22, 0.08] as const // the share of a knock on each of the three frames after contact
const SIDE = 32 // the side step down the page as it comes level
const SLAM_STAND = { x: 660, y: 704 } as const // where it stands for the slam of bar 32: it walks there from 31.2 to 32.1
const KICKED = [32.5, 26.0, 20.3, 15.4, 11.3, 7.8, 4.2, 2.0, 0.5] as const // the skid of 30.2+, pixels on each frame after contact (120 in all)
// The lean, by a point's height: how far back, down the page and up a point of the hull stands when the body is leaned as on the bar line.
const leaned = (up: number): V3 => [159 + ((up - 150) * 37) / 80, 3 + ((up - 150) * 2) / 80, 29 + ((up - 150) * 5) / 80]
const taken = (steps: readonly number[], frames: number): number => steps.reduce((sum, v, i) => sum + v * unit(frames - i), 0)
// The reel: pixels the leaned body stands back from where the foothold left it (forward is less).
function reel(frame: number): number {
  let from = at('29.1') + DRIVEN.length, x = 0
  for (const [name, back] of FISTS) {
    const c = at(name)
    if (frame <= c) return x - back * unit((frame - from) / (c - from))
    x += -back + back * taken(KNOCK, frame - c)
    if (frame < c + KNOCK.length) return x
    from = c + KNOCK.length
  }
  return x
}
// The carried frame on the same place of the music (the bars both cuts play), or the frame of the bar line for a frame after it.
const carried = (frame: number): number => (today(Math.min(frame, at('29.1'))) ?? today(at('29.1'))!).frame
// How far it has come down level: 0 leaned, 1 level, eased over 30.1 to 30.2.
const levelled = (frame: number): number => { const t = unit((frame - at('30.1')) / (at('30.2') - at('30.1'))); return t * t * (3 - 2 * t) }
// How far it has walked to the slam's stand: 0 before 31.2, 1 from 32.1, eased.
const walked = (frame: number): number => { const t = unit((frame - at('31.2')) / (at('32.1') - at('31.2'))); return t * t * (3 - 2 * t) }
const sum = (steps: readonly number[]): number => steps.reduce((a, v) => a + v, 0)
type P2 = readonly [number, number]
// A place on a line through several places, by the share of its whole length gone.
const onLine = (pts: readonly P2[], share: number): P2 => {
  const legs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i]![0], p[1] - pts[i]![1]))
  let d = Math.min(1, Math.max(0, share)) * sum(legs)
  for (let i = 0; i < legs.length; i++) {
    if (d <= legs[i]! || i === legs.length - 1) { const u = legs[i]! ? d / legs[i]! : 0; return [pts[i]![0] + (pts[i + 1]![0] - pts[i]![0]) * u, pts[i]![1] + (pts[i + 1]![1] - pts[i]![1]) * u] }
    d -= legs[i]!
  }
  return pts[pts.length - 1]!
}
/** STAND-IN: the middle of its feet on the page at a frame of bars 21 to 34. It faces page-left. After the kick it walks to the slam's stand
 *  (31.2 to 32.1), and the blast of 33.4 drives it one foothold back, as the uppercut did. */
export function evenStand(frame: number): { x: number; y: number } {
  if (frame <= LEAP) { const s = machineStand(carried(frame)); return { x: s.x, y: s.y } }
  const x = STOOD.x + taken(DRIVEN, frame - at('29.1')) + taken(KICKED, frame - at('30.2+')), y = STOOD.y + SIDE * levelled(frame), w = walked(frame)
  return { x: x + (SLAM_STAND.x - (STOOD.x + sum(DRIVEN) + sum(KICKED))) * w + taken(DRIVEN, frame - at('33.4')), y: y + (SLAM_STAND.y - (STOOD.y + SIDE)) * w }
}
/** STAND-IN: a point of its hull by its own measures (pixels ahead along the nose, to its left, up from the floor) on the page at a frame. */
export const evenStandIn: Hull = (frame, fwd, left, up) => {
  if (frame <= LEAP) return machineHull(carried(frame), fwd, left, up)
  const s = evenStand(frame), lean = (1 - levelled(frame)) * (1 + bucked(frame)), by = leaned(up)
  return [s.x - fwd + lean * (by[0] + reel(frame)), s.y + left + lean * by[1], up + lean * by[2]]
}
// THE MACHINE'S OWN FUNCTION for these bars is its keeper's kit file, found by its place as his body is found below: where that file is in the tree
// (a join), every point he aims at is asked of it, with the second clock handed in; where it is not (this line alone), the stand-in answers.
interface Clock { at(name: string): number; today(frame: number): { frame: number } | null }
interface Barrel { pivot: V3; mouth: V3; under?: (d: number) => V3 }
interface MachineKit {
  evenHull?: (clock: Clock, frame: number, fwd: number, left: number, up: number) => V3 | null
  evenSole?: (clock: Clock, frame: number) => V3 | null
  evenBarrel?: (clock: Clock, frame: number) => Barrel | null
  evenPlate?: (clock: Clock, frame: number) => V3 | null
  evenDeck?: (clock: Clock, frame: number, x: number, y: number) => { high: number } | null
  evenLid?: (clock: Clock, frame: number, x: number, y: number) => { high: number; word?: boolean } | null
  evenHelm?: (clock: Clock, frame: number, x: number, y: number, z: number) => { deep: number } | null
  evenRockets?: (clock: Clock) => { lands: number; to: { x: number; y: number }; hole: boolean }[] | null
  EVEN_RIDES?: { along?: number }
}
const KIT_FILE = Object.values(import.meta.glob<MachineKit>('./machine-even.ts', { eager: true }))[0]
// A name is looked for before it is read: a file in that place that lacks one is taken as not having it.
const kitHas = <K extends 'evenHull' | 'evenSole' | 'evenBarrel' | 'evenPlate' | 'evenRockets' | 'evenDeck' | 'evenLid' | 'evenHelm'>(name: K): MachineKit[K] | undefined => (KIT_FILE && Object.keys(KIT_FILE).includes(name) && typeof KIT_FILE[name] === 'function' ? KIT_FILE[name] : undefined)
const MACHINE_KIT = { evenHull: kitHas('evenHull'), evenSole: kitHas('evenSole'), evenBarrel: kitHas('evenBarrel'), evenPlate: kitHas('evenPlate'), evenRockets: kitHas('evenRockets'), evenDeck: kitHas('evenDeck'), evenLid: kitHas('evenLid'), evenHelm: kitHas('evenHelm') }
// The place along the barrel that rides his chest, where that file names one.
const KIT_ALONG: number | undefined = KIT_FILE && Object.keys(KIT_FILE).includes('EVEN_RIDES') && typeof KIT_FILE.EVEN_RIDES?.along === 'number' ? KIT_FILE.EVEN_RIDES.along : undefined
const whole3 = (p: V3 | null | undefined): p is V3 => !!p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Number.isFinite(p[2])
/** Whether the points he aims at come from the machine's own kit (true) or from the stand-in of this file (false). */
export const EVEN_OWN_HULL: boolean = typeof MACHINE_KIT.evenHull === 'function'
/** A point of the machine's hull by its own measures (pixels ahead along the nose, to its left, up from the floor) on the page at a frame.
 *  Where the machine's own function gives no place for a frame (bars it is not keyed for yet), the stand-in answers. */
export const evenHull: Hull = (frame, fwd, left, up) => {
  if (frame <= LEAP || !MACHINE_KIT.evenHull) return evenStandIn(frame, fwd, left, up)
  let own: V3 | null = null
  try { own = MACHINE_KIT.evenHull({ at, today }, frame, fwd, left, up) } catch { own = null }
  return whole3(own) ? own : evenStandIn(frame, fwd, left, up)
}
const on = (when: When, b: readonly [number, number, number]): V3 => evenHull(fo(when), b[0], b[1], b[2])

// ---- THE MACHINE'S FOOT of bar 32 (the same way: its own function where its kit file is in the tree, a stand-in set to its measures where not) ----
// The middle of the sole of its right forefoot: it waits up over the floor, comes down in one frame onto his back in the air on 32.4+, and on the
// frame after it is down on his hands, 16 pixels left and 21 down the page of where it met him, 36 up. It rests there, bearing down, to the
// heave of 33.2+, which throws it back up the line it fell on, a frame to where it met him and a frame to where it waited; it hangs raised
// there and comes down a foothold back on the stamp of 33.4+.
const SOLE = { waits: [478.9, 516.1, 117.8], meets: [470.1, 527.4, 89], lands: [453.7, 548.3, 36], stamps: [484, 561, 0] } as const
const THROWN = [89, 117.8, 132, 141, 146, 149, 150] as const // its height on each frame after the heave, pixels: thrown up and hung there
const STAMP = 4 // the frames it takes to come down on the stamp
/** STAND-IN: the middle of the sole of its right forefoot on the page (x, y, pixels over the floor) at a frame of bars 32 and 33. */
export function evenSoleStandIn(frame: number): V3 {
  const h = at('33.2+')
  if (frame > h) {
    const t = unit((frame - (at('33.4+') - STAMP)) / STAMP), up = THROWN[Math.min(frame - h, THROWN.length) - 1]!, hung = frame - h < 2 ? SOLE.meets : SOLE.waits
    return [hung[0] + (SOLE.stamps[0] - hung[0]) * t, hung[1] + (SOLE.stamps[1] - hung[1]) * t, up * (1 - t)]
  }
  const c = at('32.4+'), a = frame <= c ? SOLE.waits : SOLE.meets, b = frame <= c ? SOLE.meets : SOLE.lands, t = unit(frame <= c ? frame - (c - 1) : frame - c)
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
}
/** Whether the sole's places come from the machine's own kit (true) or from the stand-in of this file (false). */
export const EVEN_OWN_SOLE: boolean = typeof MACHINE_KIT.evenSole === 'function'
/** The middle of the sole of the machine's right forefoot on the page (x, y, pixels over the floor) at a frame of bars 32 and 33. */
export const evenSole = (frame: number): V3 => {
  let own: V3 | null = null
  try { own = MACHINE_KIT.evenSole?.({ at, today }, frame) ?? null } catch { own = null }
  return whole3(own) ? own : evenSoleStandIn(frame)
}

// ---- THE MACHINE'S CANNON of bar 34 (the same way again) ----
// It comes up upright behind the deck on 34.1, falls forward along the hull's middle line, at one pace from the frame before 34.2+, and stops dead three
// frames after it, short of level; on 34.3 the pivot tears. Its line on a frame is two places: the pivot and the mouth.
const PIVOT = [-180, 0, 190] as const // the pivot by the hull's measures: behind the hull's middle, on its middle line, up from the floor
const BARREL = { long: 490, half: 10.4 } as const // the mouth's distance from the pivot, and half the thin tube's thickness where he meets it
const MEETS = KIT_ALONG ?? 324.1 // the place along the barrel, pixels from the pivot, whose underside is on his chest from the contact to the stop
const FALL = [82.6, 78.1, 67.2, 55.1, 43.0, 30.9] as const // STAND-IN: degrees over level on the six frames from three before the contact; then the stop
/** Where his shoes bite: the helm's crest by the hull's measures. His pose stands on this place; his chest is 3 pixels behind it. */
export const EVEN_CREST = [133, 0, 222] as const
const CHEST = 62 // how high his chest is over his shoes when braced, pixels (measured on the pose)
// The stand-in's stop: the angle at which the underside at MEETS rests his chest's height over the crest.
const STOP = ((): number => {
  let lo = 0, hi = 60
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2, a = (mid * Math.PI) / 180; if (PIVOT[2] + MEETS * Math.sin(a) - BARREL.half * Math.cos(a) > EVEN_CREST[2] + CHEST) hi = mid; else lo = mid }
  return (lo + hi) / 2
})()
const fallen = (frame: number): number => { const j = frame - (at('34.2+') - 3); return j <= 0 ? FALL[0] : j < FALL.length ? FALL[j]! : STOP }
const standInBarrel = (frame: number): Barrel => {
  const a = (fallen(frame) * Math.PI) / 180
  return { pivot: evenHull(frame, PIVOT[0], PIVOT[1], PIVOT[2]), mouth: evenHull(frame, PIVOT[0] + BARREL.long * Math.cos(a), PIVOT[1], PIVOT[2] + BARREL.long * Math.sin(a)) }
}
/** STAND-IN: the barrel's line (its pivot and its mouth on the page, x, y, pixels over the floor) at a frame from 34.1 to 34.3; null outside. */
export const evenBarrelStandIn = (frame: number): Barrel | null => (frame < at('34.1') || frame > at('34.3') ? null : standInBarrel(frame))
/** Whether the barrel's line comes from the machine's own kit (true) or from the stand-in of this file (false). */
export const EVEN_OWN_BARREL: boolean = typeof MACHINE_KIT.evenBarrel === 'function'
/** The barrel's line at a frame from 34.1 to 34.3 (its pivot and its mouth on the page); null outside. */
export const evenBarrel = (frame: number): Barrel | null => {
  let own: Barrel | null = null
  try { own = MACHINE_KIT.evenBarrel?.({ at, today }, frame) ?? null } catch { own = null }
  return own && whole3(own.pivot) && whole3(own.mouth) ? own : evenBarrelStandIn(frame)
}
// The underside of the barrel at a place along it (pixels from the pivot) on a frame: the barrel's own answer where it gives one; else reckoned on
// the hull's middle line, half the tube below its line.
function barrelPoint(frame: number, d: number): V3 {
  const b = evenBarrel(frame) ?? standInBarrel(frame)
  if (b.under) { let own: V3 | null = null; try { own = b.under(d) } catch { own = null } if (whole3(own)) return own }
  const base = evenHull(frame, PIVOT[0], PIVOT[1], PIVOT[2]), fore = evenHull(frame, PIVOT[0] + 100, PIVOT[1], PIVOT[2])
  const l = Math.hypot(fore[0] - base[0], fore[1] - base[1]) || 1, hx = (fore[0] - base[0]) / l, hy = (fore[1] - base[1]) / l
  const a = Math.atan2(b.mouth[2] - b.pivot[2], (b.mouth[0] - b.pivot[0]) * hx + (b.mouth[1] - b.pivot[1]) * hy), run = d * Math.cos(a) + BARREL.half * Math.sin(a)
  return [b.pivot[0] + hx * run, b.pivot[1] + hy * run, b.pivot[2] + d * Math.sin(a) - BARREL.half * Math.cos(a)]
}
/** The place of the barrel's underside that is on his chest on 34.2+, followed by frame (x, y, pixels over the floor): the striking point. */
export const evenBarrelOn = (frame: number): V3 => barrelPoint(frame, MEETS)

// ---- HIS POSES that the kit's moves do not have (each inside his length, 0.88 to 1.08, at his one size) ----
// The legs of a blow thrown in the air: they trail.
const HANG: Partial<StandPose> = { feet: [[-20, 10], [4, 2]], pitch: [0.7, 0.3] }

// How far past the chin and how high over the uppercut's place he tops out; how far back from the kick's place he coils; how far he slides after it.
const RUN_UP = 220, SLIDES = 48, RUNS_BACK = 165 // the least he runs back from where his slide off the third fist ends, pixels
/** The hold on the helm's brow, by the hull's measures: a fitting both his hands shut on. */
export const EVEN_BROW = [140, 0, 258] as const
// How his body lies from his hands while he holds, in radians (0 hangs straight down, more negative swings his shoes out to page-left and up),
// at places of the clock; eased from one to the next.
const SWINGS: readonly (readonly [When, number])[] = [
  [['29.1', 12], -1.86], [['29.1', 17], -2.4], [['29.1', 23], -1.68], [['29.2', -3], -1.85], [['29.2', 1], -1.62], [['29.2', 6], -2.45], [['29.2', 11], -1.62],
  [['29.2+', -1], -1.8], [['29.2+', 1], -1.62], [['29.2+', 2], -1.74], [['29.2+', 3], -1.9], [['29.2+', 4], -2.15], [['29.2+', 5], -2.72], [['29.2+', 6], -3.0]
]
// His rise from the uppercut to the hold, slower from key to key: frames after the fist, where his middle is by the hull's measures
// (ahead, up), and how he lies.
const CLIMBS = [[5, 206, 123, -0.73], [8, 215, 185, -1.27], [10, 212, 212, -1.6]] as const
/** The first and the last frame his hands are on the hold: he lets go one frame before the second throw is at its furthest. */
export const EVEN_HOLDS = { from: fo(SWINGS[0]![0]), to: fo(SWINGS[SWINGS.length - 1]![0]) - 1 } as const
// His flight from the hold to the first wind-up: each frame's share of the one before along the page, how high the line bulges, how far he
// turns on past where he let go, and the angle he ends at (his shoes under him).
const LET_GO = { falls: 0.9, rises: 22, turns: 1.2, ends: -0.28 } as const
const CLINGS = { hip: [0, 27], hands: [[-5, 80, 5], [5, 80, 8]], grip: [1, 1], stretch: 1.04, strain: 1, taut: 1 } as const satisfies Partial<StandPose>
// THE ARC (a trial): the frames he rises after he lets go, how steeply he leaves the hold and how steeply he comes down on the last frame
// (degrees from level), how soon the rise flattens (1: evenly; less: later), how late his steps gather from the top on (1: evenly; more:
// later), and the frames over which he shuts into the wind-up's shape from the top on.
const ARC = { rises: 7, up: 50, flattens: 0.6, gathers: 1.2, down: 105, shuts: 8 } as const
const LUNGES = [16, 40, 62] as const // how far back of each fist's place he draws before it, pixels: more each time
// THE FISTS FROM FURTHER BACK (a trial), for the second fist and for the third: how far back of the fist's place he draws before it, the share
// of his way back that each of its six frames takes and the share of his way in that each of its six frames takes; how far he has turned
// from the fist before into the wind-up on each keyed frame of the way back, and from the wind-up into the fist on each of the way in.
// The draw-backs are fitted to the arc's trial with the machine's own helm: there each fist is a third longer than the one before and a pixel
// more; a change of the arc's first fist moves that.
const FAR_BACK = { back: [116.1, 159.7], out: [[18, 21, 22, 22, 21, 18], [34.4, 38.5, 40.6, 40.6, 38.5, 34.3]], inn: [[20.5, 22, 23, 24.5, 25.5, 27], [25, 28, 31, 33.5, 35.8, 38]],
  winds: [0.15, 0.35, 0.55, 0.75, 0.9], throws: [0.05, 0.1, 0.2, 0.35, 0.6] } as const
// His jump back off the third fist: how far back and down the page of the fist's place he comes to rest, how far back and up of it the line
// bends, the frames he is in the air, how far he slides on his shoes after, and each frame's share of the one before.
const LEAPS_OFF = { back: 170, side: 20, out: [110, 10], flies: 9, slides: 34, falls: 0.83 } as const
// Giving ground after the kick, a step at a time. Each row: frames after 30.3; where his rear shoe and his front shoe are on the floor, page
// pixels along the page from where his slide ended, and how high each is lifted (kit units); how far down the page; hip, lean, his two hands.
// A shoe that is not lifted keeps its place from one row to the next, so the floor never slides under it. The last four rows are the two
// quicker steps as the rockets leave, and end where his run begins.
const STEPS = [
  [12, -33, 0, 27, 0, 0, 2, 22, -0.3, 8, 34, 26, 40], [16, -39, 5, 27, 0, 0, 0, 25, -0.04, 16, 46, 30, 52], [20, -43, 0, 27, 0, 0, -3, 26, 0.14, 20, 56, 36, 62],
  [24, -43, 0, 22, 4, 0, -4, 25, 0.22, 12, 44, 28, 50], [28, -43, 0, 17, 0, 0, 0, 23, -0.1, 6, 44, 24, 56], [32, -43, 0, 17, 0, 0, 2, 21, -0.28, 12, 54, 30, 64],
  [36, -48, 5, 17, 0, 0, 0, 24, 0, 18, 40, 34, 48], [40, -53, 0, 17, 0, 0, -3, 25, 0.14, 8, 50, 26, 60], [44, -53, 0, 17, 0, 0, 1, 22, -0.16, 14, 36, 30, 44],
  [46, -53, 0, 7, 5, 2, -2, 24, 0.02, 8, 42, 26, 52], [49, -53, 0, -3, 0, 4, -4, 25, 0.3, 2, 40, 22, 58], [52, -58, 5, -3, 0, 6, -4, 25, 0.36, -4, 38, 20, 66], [55, -63, 0, -3, 0, 8, -4, 25, 0.24, 4, 42, 24, 54]
] as const
const STEPS_UNDER: readonly [number, number] = [-22, 18] // where the guard has his two shoes, from his place (kit units)

const contacts: Contact[] = []
const hit = (name: string, kind: Contact['kind'], p: V3): void => { contacts.push({ at: name, frame: at(name), kind, x: p[0], y: p[1], z: p[2] }) }
// Which limb lands on which place: for the print of the seven frames about a contact.
const blows: { at: string; limb: Limb; point: readonly [number, number, number] }[] = []
// The blows HE TAKES and what he breaks with his body: the place on the page, the height, and what it is.
type Striker = 'rocket' | 'pillar' | 'sole' | 'barrel'
const struck: { at: string; frame: number; by: Striker; x: number; y: number; z: number }[] = []
const took = (name: string, by: Striker, p: readonly number[]): void => { struck.push({ at: name, frame: at(name), by, x: p[0]!, y: p[1]!, z: p[2]! }) }
// The one blast of his palms: the frame it leaves them, the frame it lands and where.
const shots: { leaves: number; lands: number; to: V3 }[] = []

// A key of a turn in the air: his middle is put on a place, in a shape.
const mid = (k: Laid, when: When, move: Move | StandPose, to: V3, dir: 1 | -1, o: Partial<StandPose>, turns: number): void => { const f = k.feetFor(move, dir, 'middle', to, o); k.put(when, move, f[0], f[1], f[2], dir, 'line', o, turns) }
// How far under its own floor line the lowest point of a shape's rim lies, pixels (0 where none does): read with the shape stood upright.
const sunk = (p: StandPose): number => Math.max(0, -Math.min(...rimOf({ ...p, x: 0, y: 0, ground: 0, rise: 1, tip: UP, scale: SCALE }, 7).map((v) => v[2])))
// The shape with its hips raised by that much: his hands and shoes stay where the shape has them, and none of his rim is under what he is on.
const raised = (p: StandPose): StandPose => { const d = sunk(p) / SCALE; return d > 0 ? { ...p, hip: [p.hip[0], p.hip[1] + d] } : p }
const shaped = (move: Move, o: Partial<StandPose> = {}): StandPose => raised({ ...MOVES[move], ...o })
// The shape with nothing of him under its own floor line: a hand or a shoe that would be under it is set on it, and his hips are then raised until his rim is clear.
const cleared = (p: StandPose): StandPose => raised({ ...p,
  hands: [[p.hands[0][0], Math.max(0, p.hands[0][1]), p.hands[0][2]], [p.hands[1][0], Math.max(0, p.hands[1][1]), p.hands[1][2]]],
  feet: [[p.feet[0][0], Math.max(0, p.feet[0][1])], [p.feet[1][0], Math.max(0, p.feet[1][1])]] })
// Where a shape's middle is from the middle of its feet: across the page, down the page, up.
const middleOf = (p: StandPose): V3 => points({ ...p, x: 0, y: 0, ground: 0, tip: UP * p.rise, scale: SCALE }).middle

// HIS ARMS ARE NOT STRETCHED: the longest arm on the stand kit's own pose sheet, shoulder to wrist in his own measures, is the most any arm of
// his is long here. A pose with a longer arm has that hand drawn in along the arm until it is that long; nothing else of the pose is changed.
export const EVEN_ARM_MOST: number = Math.max(...Object.values(POSES).flatMap((p) => reachOf(p)))
// AN ARM THAT ENDS IN AN OPEN HAND, where the hand is free (it holds and presses nothing): the kit's sheet shows no such arm longer, shoulder to
// wrist, than its spent pose has it, so a free open hand further out is drawn in along the arm to that length. And where such an arm reaches
// past the far side of his body the kit's hose swings out round his body's edge and over his face, which makes the hose about 21 longer than
// the reach. A TRIAL behind a switch (`pulled`, the last argument of `heroEvenAt`; off unless asked): on, the slack is pulled out of such a
// hose, the more the longer the reach, so the hose with its hand is never longer than the kit's longest; off, the hose hangs as the kit
// hangs it. The hands are drawn in either way. A hand over half closed is no open hand, and a wound-up fist (six tenths closed) is not
// touched; the rule comes in between the two.
export const EVEN_OPEN_MOST: number = Math.max(...Object.values(POSES).filter((p) => p.arms >= 1 && !jawOf(p)).flatMap((p) => reachOf(p).filter((_, i) => p.grip[i]! < 0.5)))
const PULLED = { from: 26, over: 20 } as const // the reach from which a hose that crosses his body is pulled, and over how much more reach it is pulled straight
function freeHands(p: StandPose, pulled: boolean): StandPose {
  if (jawOf(p)) return p
  const s0 = shoulderOf(p, 0), s1 = shoulderOf(p, 1), ax = s1[0] - s0[0], ay = s1[1] - s0[1], al = Math.hypot(ax, ay) || 1
  let taut = p.taut ?? 0
  const hands = ([0, 1] as const).map((i): V3 => {
    const h = p.hands[i], s = i ? s1 : s0, open = unit((0.6 - p.grip[i]) * 10), d = Math.hypot(h[0] - s[0], h[1] - s[1], h[2] - s[2])
    const most = EVEN_ARM_MOST + (EVEN_OPEN_MOST - EVEN_ARM_MOST) * open, k = d > most ? (most - 0.01) / d : 1
    const to: V3 = [s[0] + (h[0] - s[0]) * k, s[1] + (h[1] - s[1]) * k, s[2] + (h[2] - s[2]) * k]
    // how far the hand is past its own shoulder toward the other one, as the kit's arm shapes reckon an arm that crosses his body
    const past = (i ? -1 : 1) * ((to[0] - s[0]) * ax + (to[1] - s[1]) * ay) / al
    if (pulled) taut = Math.max(taut, open * unit((past - 6) / 10) * unit((d * k - PULLED.from) / PULLED.over))
    return k < 1 ? to : [h[0], h[1], h[2]]
  })
  return { ...p, hands: [hands[0]!, hands[1]!], taut }
}
function kitArms(p: StandPose, free = false, pulled = false): StandPose {
  let q = free ? freeHands(p, pulled) : p
  for (let pass = 0; pass < 8; pass++) {
    const r = reachOf(q)
    if (r[0] <= EVEN_ARM_MOST && r[1] <= EVEN_ARM_MOST) return q
    const j = jawOf(q)
    const drawn = ([0, 1] as const).map((i): V3 => {
      const h = q.hands[i]
      if (r[i] <= EVEN_ARM_MOST) return [h[0], h[1], h[2]]
      const s = shoulderOf(q, i), w = j ? j.wrists[i] : h, by = 1 - (EVEN_ARM_MOST - 0.01) / r[i]
      return [h[0] + (s[0] - w[0]) * by, h[1] + (s[1] - w[1]) * by, h[2] + (s[2] - w[2]) * by]
    })
    q = { ...q, hands: [drawn[0]!, drawn[1]!] }
  }
  return q
}
// THE CAPPED PULL (a second TRIAL, behind a switch of its own: `capped`, the fifth argument of `heroEvenAt`; off unless asked, and read only
// where `pulled` is off). The kit draws both hoses with the one pull, so the pull above, which takes the slack out of the hose that crosses
// his body, draws the hose of his other arm short with it. Capped, that pull is taken only as far as his other arm bears: on the frame both
// hoses are measured as the kit's arm shapes draw them, and the pull is the most, up to the full one, at which no hose that ends in an open
// hand is shorter than the shortest hose on the kit's pose sheet, and none that is shorter than that with no pull is shorter still. It is
// found by halving between no pull and the full one. His hands, body and place are the same; nothing is kept from frame to frame. Off, none
// of this is read.
// The two hoses of a pose, each along its middle line from the shoulder to the wrist, as the kit's arm shapes draw them: fed as the standing
// figure feeds them (the shoulders taken in his plane, the film's fist on). Null where the kit has no arm maker.
function hosesOf(p: StandPose): [number, number] | null {
  if (!makeArms) return null
  const arms = makeArms(), q = p as StandPose & { each?: [number, number] }
  const from = ([0, 1] as const).map((i) => new THREE.Vector3(...shoulderOf(p, i))) as [THREE.Vector3, THREE.Vector3]
  const to = ([0, 1] as const).map((i) => new THREE.Vector3(...p.hands[i])) as [THREE.Vector3, THREE.Vector3]
  const jaw = jawOf(p)
  arms.turned = [null, null]
  if (jaw) for (const i of [0, 1] as const) { to[i].set(...jaw.wrists[i]); arms.turned[i] = { along: jaw.along[i], back: jaw.back[i], share: jaw.share, claw: jaw.claw, hold: jaw.hold } }
  for (const i of [0, 1] as const) to[i].lerpVectors(from[i], to[i], Math.min(1.12, p.arms * Math.max(0.03, q.each?.[i] ?? 1)))
  const ax = from[1].x - from[0].x, ay = from[1].y - from[0].y, al = Math.hypot(ax, ay) || 1
  Object.assign(arms, { axis: [ax / al, ay / al], inward: [null, null], grown: p.arms, each: q.each ?? null, bulk: 1 + (STAND.bulk - 1) * Math.min(1, p.legs), glove: (1 + (STAND.glove - 1) * Math.min(1, p.legs)) * (p.glove ?? 1), behind: p.behind ?? 0, slim: p.slim ?? 1, cup: p.cup ?? null, bend: p.bend ?? null, clench: Math.min(1, p.legs), fist: 1, taut: p.taut ?? 0, over: 0 })
  arms.apply(from, to, { grip: [p.grip[0], p.grip[1]], strain: p.strain } as Parameters<typeof arms.apply>[2])
  const pos = (arms.root.children[0] as THREE.Mesh).geometry.getAttribute('position').array, rings = ARM.along + 2, round = ARM.round + 1
  const hoses = ([0, 1] as const).map((i) => {
    let hose = 0, last: THREE.Vector3 | null = null
    for (let r = 0; r <= ARM.along; r++) {
      const c = new THREE.Vector3()
      for (let j = 0; j < round; j++) { const a = (i * rings * round + r * round + j) * 3; c.x += pos[a]!; c.y += pos[a + 1]!; c.z += pos[a + 2]! }
      c.multiplyScalar(1 / round)
      if (last) hose += c.distanceTo(last)
      last = c
    }
    return hose
  })
  arms.dispose()
  return [hoses[0]!, hoses[1]!]
}
// The shortest hose on the kit's pose sheet, drawn the same way.
const hoseLeast = (): number => Math.min(...Object.values(POSES).filter((p) => p.arms >= 1).flatMap((p) => hosesOf(p) ?? []))
const CAPPED = { halves: 12 } as const // how many times the pull is halved between no pull and the full one
// The pose `off` (no pull) with as much of the pull `full` as his other arm bears.
function cappedPull(off: StandPose, full: number): StandPose {
  const none = off.taut ?? 0, slack = full > none && !jawOf(off) ? hosesOf(off) : null
  if (!slack) return off
  const least = hoseLeast()
  const bears = (taut: number): boolean => { const h = hosesOf({ ...off, taut })!; return ([0, 1] as const).every((i) => off.grip[i] >= 0.5 || h[i] >= Math.min(least, slack[i]) - 1e-6) }
  if (bears(full)) return { ...off, taut: full }
  let lo = none, hi = full
  for (let k = 0; k < CAPPED.halves; k++) { const mid = (lo + hi) / 2; if (bears(mid)) lo = mid; else hi = mid }
  return { ...off, taut: lo }
}
// Where his raised fist meets the helm on 29.1, by the hull's measures: low on the helm's front end, on its skin, on the middle line. (The
// point of the same name in the stand-in's table lies inside the helm where the machine's kit reads it.)
const CHIN = [164, 0, 128] as const
// Where his three fists of 29.3+, 29.4 and 29.4+ meet the helm, by the hull's measures: beside the eye, on the middle line, less than two
// under the skin of its front end as the machine's kit reads it. (The stand-in's point of that name lies 18 further in.)
const FACE = [172, 0, 200] as const
function bars29and30(k: Laid, arc = false, fists = false): readonly [number, number] {
  // AS CARRIED up to 28.4+: the crouch of 28.3, held. From the next frame he is gone from it, low, left to right, at the leaned chin.
  const wake = points(heroAt(carried(LEAP))!.pose).feet
  k.put('28.3', 'crouch', wake[0], wake[1], 0, 1, 'smooth')
  k.hold('28.4+')
  // 29.1 the flying uppercut lands under the leaned chin.
  const chin = on('29.1', CHIN), u = k.feetFor('upper', 1, 'top', chin)
  // One line, gathering speed over seven frames and then even to the fist: no frame of the leap is slower than the one before it by half.
  const way = (t: number, high: number): [number, number, number] => [wake[0] + (u[0] - wake[0]) * t, wake[1] + (u[1] - wake[1]) * t, u[2] * high]
  // (his first frame off the carried crouch is a shift of four pixels toward the machine, so that his middle never goes back as the leap begins)
  k.put(['28.4+', 1], 'crouch', wake[0] + 4, wake[1], 0, 1, 'line')
  k.put(['28.4+', 7], 'upWind', ...way(0.344, 0.3), 1, 'in', { lean: -0.9 })
  k.put(['29.1', -2], 'upWind', ...way(0.836, 0.8), 1, 'line', { lean: -0.9 })
  k.strike('29.1', 'upper', u[0], u[1], u[2], 1, 2)
  hit('29.1', 'punch', chin)
  blows.push({ at: '29.1', limb: 'top', point: CHIN })
  // He goes on up behind his fist and shuts both hands on a fitting of the helm's brow. From there to the frame he lets go his hands are on
  // it and he goes where the helm goes: his body lies along the helm's face, is carried out by his own rise, and twice more is thrown out
  // from his hands as the hull heaves under him and falls back against the face, further the second time. At the top of the second he lets
  // go and comes down with the right fist drawn back in full view: the first fist lands out of that fall. A key a frame while he holds.
  const first = k.feetFor('airR', 1, 'fist', on('29.3+', FACE))
  const swung = (f: number): number => {
    let i = 0
    while (i + 2 < SWINGS.length && fo(SWINGS[i + 1]![0]) <= f) i++
    const a = SWINGS[i]!, b = SWINGS[i + 1]!, t = unit((f - fo(a[0])) / (fo(b[0]) - fo(a[0])))
    return a[1] + (b[1] - a[1]) * t * t * (3 - 2 * t)
  }
  // The whole figure turned about his hands by an angle: hip, shoes and the body's own lean together, so nothing of him changes length.
  const turned = (a: number): Partial<StandPose> => {
    const ca = Math.cos(a), sa = Math.sin(a), out = unit((a - 0.9) / 1.4), top = CLINGS.hands[0][1]
    const to = (x: number, y: number): [number, number] => [x * ca + (y - top) * sa, top - x * sa + (y - top) * ca]
    return { ...CLINGS, lean: -a, hip: to(CLINGS.hip[0], CLINGS.hip[1]), feet: [to(-10 - 8 * out, 2 + 6 * out), to(8 + 6 * out, 0)], pitch: [0.5 + a, 0.3 + a] }
  }
  k.ride(EVEN_BROW)
  // He rises in front of the helm's face and over its brow, not through it.
  for (const [j, ahead, up, lies] of CLIMBS) {
    const pose = turned(-lies), g = k.feetFor('lift', 1, 'middle', [0, 0, 0], pose), to = on(['29.1', j], [ahead, -10, up]), brow = on(['29.1', j], EVEN_BROW)
    k.put(['29.1', j], 'lift', to[0] - brow[0] + g[0], to[1] - brow[1] + g[1], to[2] - brow[2] + g[2], 1, 'line', pose)
  }
  for (let f = EVEN_HOLDS.from; f <= EVEN_HOLDS.to; f++) {
    const pose = turned(-swung(f)), g = k.feetFor('lift', 1, 'hands', [0, 0, 0], pose)
    k.put(['29.1', f - fo('29.1')], 'lift', g[0], g[1], g[2], 1, 'line', pose)
  }
  k.ride(null)
  // Let go in the middle of the second throw, he flies on the way he was going: up and out, slower on every frame, turning his shoes down
  // under him, and is at the place of the first wind-up six frames before the fist. His middle is put on that line, a key a frame.
  const lets = EVEN_HOLDS.to, winds = fo(['29.3+', -6]), a0 = -swung(lets), p0 = turned(a0)
  const gh = k.feetFor('lift', 1, 'hands', [0, 0, 0], p0), gm = k.feetFor('lift', 1, 'middle', [0, 0, 0], p0), brow = evenHull(lets, EVEN_BROW[0], EVEN_BROW[1], EVEN_BROW[2])
  const from: V3 = [brow[0] + gh[0] - gm[0], brow[1] + gh[1] - gm[1], brow[2] + gh[2] - gm[2]], wm = k.feetFor('windR', 1, 'middle', [0, 0, 0], HANG)
  const till: V3 = [first[0] - LUNGES[0] - wm[0], first[1] - wm[1], first[2] - wm[2]]
  if (arc) {
    // THE TRIAL (`arc`): his middle is put on an arc with one top, a key a frame, from the frame after he lets go to the frame before the first
    // fist lands, in the upright plane through the place he lets go and the place that fist has him. He rises `ARC.rises` frames, each step
    // shorter than the one before and less steep, the first as long as his middle's step on the frame he lets go; from the top each step is
    // longer and steeper down than the one before. The step at the top and the last step are found so that the arc ends where the fist has his middle.
    // He turns as in the fall it stands in for, and from the top on he shuts into the wind-up's shape. The wind-up's own key is not laid.
    const lands = fo('29.3+'), span = lands - lets, blow = kitArms(MOVES.airR)
    const bf = k.feetFor(blow, 1, 'fist', on('29.3+', FACE)), bm = k.feetFor(blow, 1, 'middle', [0, 0, 0])
    const end: V3 = [bf[0] - bm[0], bf[1] - bm[1], bf[2] - bm[2]]
    const out = Math.hypot(end[0] - from[0], end[1] - from[1]), fell = end[2] - from[2], ex = (end[0] - from[0]) / out, ey = (end[1] - from[1]) / out
    // (his middle on the frame before he lets go, found as `from` is, and so the length of his last step on the hold)
    const p1 = turned(-swung(lets - 1)), h1 = k.feetFor('lift', 1, 'hands', [0, 0, 0], p1), g1 = k.feetFor('lift', 1, 'middle', [0, 0, 0], p1), brow1 = evenHull(lets - 1, EVEN_BROW[0], EVEN_BROW[1], EVEN_BROW[2])
    const first = Math.hypot(from[0] - (brow1[0] + h1[0] - g1[0]), from[1] - (brow1[1] + h1[1] - g1[1]), from[2] - (brow1[2] + h1[2] - g1[2]))
    // (the arc in its plane: how far out and how far up his middle is on each frame after the let-go, for a step at the top and a last step)
    const drawn = (top: number, last: number): P2[] => {
      const pts: P2[] = [[0, 0]]
      for (let j = 1; j <= span; j++) {
        const rising = j <= ARC.rises, u = rising ? (j - 1) / (ARC.rises - 1) : (j - ARC.rises) / (span - ARC.rises)
        const step = rising ? first * (top / first) ** u : top + (last - top) * u ** ARC.gathers
        const steep = ((rising ? ARC.up * (1 - (j - 0.5) / ARC.rises) ** ARC.flattens : -ARC.down * ((j - ARC.rises - 0.5) / (span - ARC.rises))) * Math.PI) / 180
        pts.push([pts[j - 1]![0] + step * Math.cos(steep), pts[j - 1]![1] + step * Math.sin(steep)])
      }
      return pts
    }
    let top = 10, last = 20
    for (let i = 0; i < 60; i++) {
      const p = drawn(top, last)[span]!, f0 = p[0] - out, f1 = p[1] - fell, d = 1e-5
      if (Math.abs(f0) < 1e-9 && Math.abs(f1) < 1e-9) break
      const a = drawn(top + d, last)[span]!, b = drawn(top, last + d)[span]!
      const j11 = (a[0] - p[0]) / d, j21 = (a[1] - p[1]) / d, j12 = (b[0] - p[0]) / d, j22 = (b[1] - p[1]) / d, det = j11 * j22 - j12 * j21
      top += Math.max(-3, Math.min(3, (-f0 * j22 + f1 * j12) / det))
      last += Math.max(-5, Math.min(5, (-j11 * f1 + j21 * f0) / det))
    }
    const line = drawn(top, last), wound: StandPose = { ...MOVES.windR, ...HANG }
    for (let f = lets + 1; f < lands; f++) {
      const t = Math.min(1, (f - lets) / (winds - lets)), e = unit((f - lets) / (winds - 3 - lets))
      const a = a0 + (LET_GO.ends - a0) * e * e * (3 - 2 * e) + LET_GO.turns * Math.sin(Math.PI * t) * (1 - t) ** 2
      const v = unit((f - lets - ARC.rises) / ARC.shuts), shut = v * v * (3 - 2 * v), lifted: StandPose = { ...MOVES.lift, ...turned(a) }, p = line[f - lets]!
      mid(k, ['29.1', f - fo('29.1')], shut <= 0 ? lifted : shut >= 1 ? wound : mixPose(lifted, wound, shut), [from[0] + ex * p[0], from[1] + ey * p[0], from[2] + p[1]], 1, {}, 0)
    }
  } else for (let f = lets + 1; f <= winds - 3; f++) {
    const t = (f - lets) / (winds - lets), far = (1 - LET_GO.falls ** (f - lets)) / (1 - LET_GO.falls ** (winds - lets)), e = unit((f - lets) / (winds - 3 - lets)), drop = t * t * (3 - 2 * t)
    const a = a0 + (LET_GO.ends - a0) * e * e * (3 - 2 * e) + LET_GO.turns * Math.sin(Math.PI * t) * (1 - t) ** 2
    mid(k, ['29.1', f - fo('29.1')], 'lift', [from[0] + (till[0] - from[0]) * far, from[1] + (till[1] - from[1]) * far, from[2] + (till[2] - from[2]) * drop + LET_GO.rises * Math.sin(Math.PI * t) * (1 - t)], 1, turned(a), 0)
  }
  // 29.3+, 29.4, 29.4+: right, left, right on the leaned helm beside the eye, in the air; the body reels forward between them. Each time he
  // draws further back and comes in further and faster than the time before. The third is not held: he is gone from it on the next frame.
  // `inner`: where the third fist would put his feet if it were thrown at the stand-in's own point: his landing is reckoned from there, so
  // the frames from the landing on are what they were.
  let last = first, inner = first, before: StandPose = MOVES.airR
  for (const [i, [name, wind, blow]] of ([['29.3+', 'windR', 'airR'], ['29.4', 'windL', 'airL'], ['29.4+', 'windR', 'airR']] as const).entries()) {
    // the fist's arm at the kit's length: he is that much nearer the helm, the fist on the same place
    const face = on(name, FACE), thrown = kitArms(MOVES[blow]), f = k.feetFor(thrown, 1, 'fist', face)
    if (i === 2) inner = k.feetFor(thrown, 1, 'fist', on(name, BODY.face))
    if (fists && i > 0) {
      // THE TRIAL (`fists`): the second and the third fist come from further back. His middle goes on one straight line from where the fist
      // before has it to where the wind-up has it, and on one straight line from there to where this fist has it, a key a frame: six frames
      // back, six frames in, each step of the way in longer than the one before.
      const wound: StandPose = { ...MOVES[wind], ...HANG }, back = FAR_BACK.back[i - 1]!, out = FAR_BACK.out[i - 1]!, inn = FAR_BACK.inn[i - 1]!
      const lp = k.feetFor(before, 1, 'middle', [0, 0, 0]), lw = k.feetFor(wound, 1, 'middle', [0, 0, 0]), lc = k.feetFor(thrown, 1, 'middle', [0, 0, 0])
      const mp: V3 = [last[0] - lp[0], last[1] - lp[1], last[2] - lp[2]], mw: V3 = [f[0] - back - lw[0], f[1] - lw[1], f[2] - lw[2]], mc: V3 = [f[0] - lc[0], f[1] - lc[1], f[2] - lc[2]]
      const along = (a: V3, b: V3, g: number): V3 => [a[0] + (b[0] - a[0]) * g, a[1] + (b[1] - a[1]) * g, a[2] + (b[2] - a[2]) * g]
      let gone = 0
      FAR_BACK.winds.forEach((turn, j) => { gone += out[j]! / sum(out); mid(k, [name, -11 + j], mixPose(before, wound, turn), along(mp, mw, gone), 1, {}, 0) })
      k.put([name, -6], wind, f[0] - back, f[1], f[2], 1, 'line', HANG)
      gone = 0
      FAR_BACK.throws.forEach((turn, j) => { gone += inn[j]! / sum(inn); mid(k, [name, -5 + j], mixPose(wound, thrown, turn), along(mw, mc, gone), 1, {}, 0) })
    } else if (!arc || i > 0) k.put([name, -6], wind, f[0] - LUNGES[i]!, f[1], f[2], 1, name === '29.3+' ? 'line' : 'smooth', HANG)
    k.strike(name, thrown, f[0], f[1], f[2], 1, i < 2 ? 2 : 0)
    hit(name, 'punch', face)
    blows.push({ at: name, limb: 'fist', point: FACE })
    last = f
    before = thrown
  }
  // Out of the third fist he drops to the floor, on it on 30.1, and runs back from the machine; he turns on the floor in a skid, sinks, coils on
  // 30.2 and springs: one even flight, low to high, the right leg drawn back five frames before the shoe is in the eye.
  const eye = on('30.2+', BODY.eye), kk = k.feetFor('kick', 1, 'shoe', eye)
  const down: readonly [number, number] = [inner[0] - LEAPS_OFF.back, inner[1] + LEAPS_OFF.side], coil: readonly [number, number] = [Math.min(kk[0] - RUN_UP, down[0] - RUNS_BACK), kk[1]]
  // He jumps back off the helm from the third fist: his arm shoves him off it on the frame after contact, backward and a little up, then down
  // to the floor, where he slides back on his shoes; the first frame is the longest and every one after it shorter. His middle is put on a
  // bent line to the floor and a straight one along it, a key a frame.
  const middleOf = (move: Move, x: number, y: number, lift: number): V3 => points(lay(still, (q) => q.put('30.1', move, x, y, lift, 1, 'line'), at)[0]!.p).middle
  const m0 = middleOf('airR', last[0], last[1], last[2]), m2 = middleOf('skid', down[0] + LEAPS_OFF.slides, down[1], 0), m3 = middleOf('skid', down[0], down[1], 0)
  const m1: V3 = [m0[0] - LEAPS_OFF.out[0], m0[1], m0[2] + LEAPS_OFF.out[1]], frames = fo('30.1') - fo('29.4+'), air = LEAPS_OFF.flies
  const parts = Array.from({ length: frames }, (_, j) => LEAPS_OFF.falls ** j), flown = sum(parts.slice(0, air)), slid = sum(parts.slice(air))
  let gone = 0
  parts.forEach((part, j) => {
    gone += part
    const t = unit(gone / flown), a = (1 - t) ** 2, b = 2 * t * (1 - t), c = t * t, u = unit((gone - flown) / slid)
    if (j > 0 && j % 2 === 1 && j < frames - 1) return // a key on the first frame, then every second one, so one picture turns into the next
    const move: Move = j < 1 ? 'airR' : j < air - 1 ? 'tuck' : 'skid', lean = j < 1 ? -0.35 : j < air - 1 ? [0.1, 0.3, 0.1][j / 2 - 1]! : -0.42
    const to: V3 = j < air ? [a * m0[0] + b * m1[0] + c * m2[0], a * m0[1] + b * m1[1] + c * m2[1], a * m0[2] + b * m1[2] + c * m2[2]] : [m2[0] + (m3[0] - m2[0]) * u, m2[1] + (m3[1] - m2[1]) * u, m3[2]]
    mid(k, ['29.4+', j + 1], move, to, 1, { lean }, 0)
  })
  ;[5, 10, 15].forEach((j, i) => k.put(['30.1', j], i % 2 ? 'runB' : 'runA', down[0] + (coil[0] - down[0]) * (j / 19), down[1] + (coil[1] - down[1]) * (j / 19), 0, -1, 'line'))
  k.put(['30.1', 19], 'skid', coil[0] - 6, coil[1], 0, 1, 'line')
  k.put(['30.2', -6], 'crouch', coil[0], coil[1], 0, 1, 'smooth')
  k.put('30.2', shaped('crouch', { hip: [4, 14], lean: -0.7, stretch: 0.92 }), coil[0] + 4, coil[1], 0, 1, 'smooth')
  const flight = fo('30.2+') - fo('30.2')
  const over = (j: number, high: number): [number, number, number] => [coil[0] + 4 + (kk[0] - coil[0] - 4) * (j / flight), coil[1] + (kk[1] - coil[1]) * (j / flight), kk[2] * high]
  k.put(['30.2', 4], 'fly', ...over(4, 0.45), 1, 'line', { lean: -1.1 })
  k.put(['30.2+', -5], 'kickWind', ...over(flight - 5, 0.88), 1, 'line')
  // 30.2+ his right shoe goes into the eye, level, on the line the side step left it on.
  k.strike('30.2+', 'kick', kk[0], kk[1], kk[2], 1, 2)
  hit('30.2+', 'kick', eye)
  blows.push({ at: '30.2+', limb: 'shoe', point: BODY.eye })
  // 30.3 he comes down before it in a skid and slides back along the floor; he is up on guard four frames after the slide, sets himself, and
  // as the hatch opens on 30.4 he starts back from it. His run begins from this place (the next bars).
  const lands: readonly [number, number] = [kk[0] - 50, kk[1]], stops: readonly [number, number] = [lands[0] - SLIDES, lands[1]]
  k.put('30.3', 'skid', lands[0], lands[1], 0, 1, 'in')
  k.put(['30.3', 5], 'skid', stops[0], stops[1], 0, 1, 'out')
  // He is on guard again eight frames after he landed and from there gives ground a step at a time: a shoe lifts, goes back and bites while the
  // other keeps its place; his weight goes over with it, he lifts and lowers his fists, looks up at the open hatch. A new picture every fourth
  // frame, never still; the last two steps are quicker and go a little down the page, to where his run begins.
  k.put(['30.3', 8], 'guard', stops[0], stops[1], 0, 1, 'smooth')
  let ends: readonly [number, number] = stops
  for (const [j, rear, rearUp, front, frontUp, down, hx, hy, lean, ax, ay, bx, by] of STEPS) {
    const x = (rear + front) / 2 - (STEPS_UNDER[0] + STEPS_UNDER[1]) * SCALE / 2
    ends = [stops[0] + x, stops[1] + down]
    k.put(['30.3', j], 'guard', ends[0], ends[1], 0, 1, 'smooth', { hip: [hx, hy], lean, hands: [[ax, ay, 8], [bx, by, 10]], feet: [[(rear - x) / SCALE, rearUp], [(front - x) / SCALE, frontUp]], pitch: [rearUp ? 0.4 : 0, frontUp ? 0.4 : 0] })
  }
  return ends
}

// ---- THE ROOM of bars 31 and 32, as the second clock's rows have it (page pixels) ----
const BURST: V3 = [483, 308, 115] // where the thirteenth rocket bursts on 31.4+: his crossed forearms are there on that frame, he just off the top's face
// The fallen top of pillar 1 at rest lies rolled over: a ridge runs along it, the broad side of its upper face falls gently from the ridge toward
// the top of the page and the steep side sharply down the page. Where the ridge starts on the floor and the way it runs, how long the face is,
// how high the ridge is, and for each side how far it reaches from the ridge and how much it falls for each pixel across.
const TOP = { from: [435.9, 300.6], runs: [0.905, 0.425], long: 86, ridge: 65.2, broad: [50.6, 0.468], steep: [23.8, 2.13] } as const
/** How high the upper face of pillar 1's fallen top lies over a place of the floor (page pixels); null where the place is not under that face. */
export const evenTopFace = (x: number, y: number): number | null => {
  const dx = x - TOP.from[0], dy = y - TOP.from[1], along = TOP.runs[0] * dx + TOP.runs[1] * dy, across = TOP.runs[1] * dx - TOP.runs[0] * dy
  if (along < 0 || along > TOP.long || across > TOP.broad[0] || across < -TOP.steep[0]) return null
  return across >= 0 ? TOP.ridge - TOP.broad[1] * across : TOP.ridge + TOP.steep[1] * across
}
// A shape set over that face, the middle of its feet at a place and `lift` high (left out: on the face there). A hand or a shoe the shape has on
// the ground is on the face under it (past the face's edge: level with the middle of his feet), none is in the face, and his hips are raised
// until no point of his body's rim is in it either.
const onTop = (p: StandPose, x: number, y: number, lift?: number): { set: StandPose; high: number } => {
  const high = lift ?? evenTopFace(x, y) ?? 0
  const under = (fx: number, fz: number): number => ((evenTopFace(x + SCALE * fx, y + SCALE * fz) ?? high) - high) / SCALE
  const laid = (own: number, face: number): number => (lift === undefined && own <= 1 ? face : Math.max(own, face))
  const limbs: StandPose = { ...p,
    feet: [[p.feet[0][0], laid(p.feet[0][1], under(p.feet[0][0], 0))], [p.feet[1][0], laid(p.feet[1][1], under(p.feet[1][0], 0))]],
    hands: [[p.hands[0][0], laid(p.hands[0][1], under(p.hands[0][0], p.hands[0][2])), p.hands[0][2]], [p.hands[1][0], laid(p.hands[1][1], under(p.hands[1][0], p.hands[1][2])), p.hands[1][2]]] }
  const sinks = Math.max(0, ...rimOf({ ...limbs, hip: [limbs.hip[0], limbs.hip[1] + high / SCALE], x, y, ground: 0, rise: 1, tip: UP, scale: SCALE }, 7).map((v) => (evenTopFace(v[0], v[1]) ?? -Infinity) - v[2]))
  return { set: sinks > 0 ? { ...limbs, hip: [limbs.hip[0], limbs.hip[1] + sinks / SCALE] } : limbs, high }
}
const SPRING = 12 // how far he springs back off it before the rocket is on him
// His shoes where he stands on it, near its end: the hind one nearer under him than a stand on the floor has it, so that both are on the face.
const PERCHED: StandPose['feet'] = [[-10, 0], [16, 0]]
const PILLAR = { x: 185, y: 372, waist: 64, half: 28 } as const // pillar 0: its middle, how high his middle is as he meets it, half its width
const MEETS_AT = -0.12 // how far forward he is bent as his back meets the pillar, radians: the low corner of his back is then furthest on
// Both forearms up and across before his point, toward the rocket, his head down behind them, knees deep: on the fallen top, and with his
// shoes drawn up as he springs back off it.
const BRACED: Partial<StandPose> = { hip: [-4, 12], lean: -0.45, hands: [[26, 47, 2], [18, 40, 12]], stretch: 0.94, strain: 1 }
const SPRUNG: Partial<StandPose> = { ...BRACED, feet: [[-16, 10], [8, 8]], pitch: [0.5, 0.3] }
// Driven down under the falling sole: on his knees, bowed, both hands flat under it over his back.
const UNDER_AHEAD = 22 // how far before his hips his hands are thrust under the sole, pose units
const UNDER = (high: number): Partial<StandPose> => ({ hip: [-3, 21], lean: -1.3, hands: [[2 + UNDER_AHEAD, high, 0], [14 + UNDER_AHEAD, high, 2]], stretch: 0.92, strain: 1, tremble: 1 })

// ---- THE TWELVE THAT FALL ON THE ROOM in bar 31: the frame each lands (counted from 31.1) and its place on the page ----
// The table is the machine's kit's. Where that file is in the tree (a join) it is read; where it is not (this line alone), or where it does not
// carry twelve holes with the three near him on the frames his run is laid to (give or take `SLACK`), the stand-in below answers.
export interface Fall { lands: number; x: number; y: number }
const FALLS = [[0, 1465, 563], [10, 1782, 740], [14, 408, 674], [20, 82, 987], [25, 77, 203], [30, 1831, 82], [35, 1838, 237], [40, 1318, 197], [45, 1269, 716], [50, 1121, 474], [55, 593, 228], [57, 521, 211]] as const
const NEAR = { knock: [408, 674], heels: [593, 228], throws: [521, 211] } as const // the three that fall by him
const SLACK = 4
/** STAND-IN: the twelve landings in the order they fall. */
export function evenFallsStandIn(): Fall[] { const b = at('31.1'); return FALLS.map(([j, x, y]) => ({ lands: b + j, x, y })) }
const nearest = (all: readonly Fall[], p: readonly [number, number]): Fall => all.reduce((a, b) => (Math.hypot(b.x - p[0], b.y - p[1]) < Math.hypot(a.x - p[0], a.y - p[1]) ? b : a))
const ownFalls = (): Fall[] | null => {
  if (!MACHINE_KIT.evenRockets) return null
  let own: { lands: number; to: { x: number; y: number }; hole: boolean }[] | null = null
  try { own = MACHINE_KIT.evenRockets({ at, today }) } catch { own = null }
  if (!Array.isArray(own)) return null
  const holes = own.filter((r) => r && r.hole && r.to && Number.isFinite(r.lands) && Number.isFinite(r.to.x) && Number.isFinite(r.to.y)).map((r) => ({ lands: r.lands, x: r.to.x, y: r.to.y }))
  const stand = evenFallsStandIn()
  const fits = holes.length === stand.length && Object.values(NEAR).every((p) => { const its = nearest(holes, p); return Math.hypot(its.x - p[0], its.y - p[1]) < 1 && Math.abs(its.lands - nearest(stand, p).lands) <= SLACK })
  return fits ? holes.sort((a, b) => a.lands - b.lands) : null
}
/** Whether the table of the twelve is the machine's kit's own (true) or the stand-in of this file (false). */
export const EVEN_OWN_TABLE: boolean = ownFalls() !== null
/** The twelve landings his run is laid to, in the order they fall. */
export const evenFalls = (): Fall[] => ownFalls() ?? evenFallsStandIn()
// How the third throws him: which way (away from its place, a unit on the page), how near he is on the frame before and on its own frame, how
// far his middle goes on each frame after and how far it has come down, and the shapes he goes through as he turns over backward (the last
// two a whole turn on).
const KNOCKED = { away: [-0.45, -0.893], before: 20, on: 60, high: 14, up: 14,
  flies: [[1, 24, 10, 'onBack', 0], [4, 72, 22, 'handstand', 0], [5, 84, 14, 'feetUp', 1], [7, 103, -16, 'floorCoil', 1]],
  slides: [[8, 110, 'floorCoil'], [10, 121, 'floorCoil'], [12, 128, 'down']] } as const
const SLIDE_CLEAR = 0.3 // how much higher his hips ride through that slide than the shapes alone would have them, pixels
// The bend of his run to the third: places from where he stood last.
const BOLTS = [[-40, 12], [-52, 45], [-28, 72]] as const
// The places his run to the twelfth goes by: past the near end of the fallen top, round its far side, far enough off it that no point of
// him is over the place it lies on.
const RUNS_BY: readonly P2[] = [[362, 405], [366, 322], [394, 256], [458, 226]]
const STRIDES = [2, 7, 12, 17, 22, 26] as const // the frames after he is up on which a stride of that run is keyed
// Between two strides: his legs passing, his body reared back, an arm thrown up before his point.
const REARS: StandPose = { ...mixPose(MOVES.runA, MOVES.runB, 0.5), lean: -0.12, hands: [[30, 56, 8], [-22, 34, 4]] }
// THE LEAP (a trial): the stride of that run he takes off on (counted from 0) and the frames he is in the air; how far along the fallen top's
// ridge he crosses it, how far off its steep edge his shoes leave the floor and how far off its broad edge they come down, how high the leap
// lifts him at the middle, his lean on each frame in the air, the place his run-up goes by and the place his run goes by after it.
const LEAPT = { stride: 3, air: 6, along: 45.8, clear: [15.2, 15.4], high: 78, leans: [-0.15, -0.15, -0.8, -0.8, -0.55], by: [380, 425], on: [530, 246] } as const
// How he comes down from it: upright, both shoes under him, his rear hand kept by his side (clear of the top's edge behind him).
const LEAPT_DOWN: Partial<StandPose> = { lean: -0.2, hands: [[24, 46, 8], [-10, 38, 4]], feet: [[-12, 0], [14, 0]], pitch: [0, 0] }
// THE LOOK BACK (of the leap's trial), by its length in frames: the first and the last frame after he is up on which he is turned to look
// behind him (the three frames after the run's second stride; from the frame after its first to the frame before its third), and his lean then.
const LOOKS = { 3: [STRIDES[1] + 1, STRIDES[1] + 3], 9: [STRIDES[0] + 1, STRIDES[2] - 1] } as const
const LOOKS_LEAN = -0.1
// How the twelfth throws him: how far beyond its place he is on the frame before and on its own frame, how high his shoes are on its own frame and how far his
// middle is over that frame's on each frame after, where on the fallen top he comes down, and how far along he is on each frame.
const THROWN_ON = { away: [-0.375, 0.927], before: 20, on: 40, high: 50, down: 16, lands: 90, stops: 103, slides: 4, reach: 52,
  flies: [[1, 3, 26, 'onBack', 0], [3, 10, 64, 'handstand', 0], [4, 14, 78, 'feetUp', 1], [6, 22, 90, 'floorCoil', 1], [10, 37, 70, 'onBack', 1], [12, 43, 46, 'handstand', 1], [13, 45.5, 32, 'feetUp', 2], [15, 50, 2, 'floorCoil', 2]] } as const
// Out of the rocket's burst to the pillar, back first: his pace on the first frame and on the last (the pillar's face stops him), pixels a
// frame; between them it falls toward the least pace he keeps in the air, the rest of the way's length shared out so that every frame is slower
// than the one before by `falls`.
const FLUNG = { first: 33.1, last: 6, least: 15.05, falls: 0.75, leans: -0.3 } as const
// Flung back first: his arms and legs stream behind him, toward where he came from.
const FLOWN: Partial<StandPose> = { hip: [0, 30], hands: [[42, 46, 4], [46, 30, 4]], grip: [0, 0], feet: [[30, 14], [36, 30]], pitch: [0.6, 0.6] }
// Off the face of pillar 0 and round it, turning over backward twice: the frame after 32.1, how high his shoes are, the shape, the whole turns put on.
const ROLLS: readonly (readonly [number, number, Move, number])[] = [[3, 40, 'onBack', 0], [6, 14, 'handstand', 0], [9, 0, 'feetUp', 1], [12, 0, 'floorCoil', 1],
  [15, 0, 'ball', 1], [18, 6, 'onBack', 1], [21, 5, 'handstand', 1], [23, 0, 'feetUp', 2], [25, 0, 'floorCoil', 2]]
// The line his middle takes on the page from the pillar's face to where he lies: down the page along that face, round the pillar's corner and
// on to the left, never over the pillar's square. Its bends: two by how far they lie from his place at the face, one by its place on the page.
// His pace on the line falls from the first share to the last.
const ROLLS_ROUND = { down: [8, 40], corner: [-25, 56], on: [150, 436] } as const, ROLL_PACE = [7, 1.5] as const, ROLLS_FOR = 28
// While he slides down the face his turning waits: how much of the roll's turning is done by each of its first frames (in frames of the roll
// as it was laid), and the frame of the roll by which the turning has caught up.
const ROLL_WAITS = [0.12, 0.24, 0.36] as const, ROLL_CAUGHT = 8
// The frame of the roll from which his plane is laid down and the frame on which it is the floor's own, the frame from which his arms and legs
// spread, and the quickest any frame of the roll is, pixels.
const ROLL_LAYS = 12, ROLL_FLAT = 26, SPREADS_FROM = 25, ROLL_QUICKEST = 14.5
// Flat on his back in the floor's own plane, spread: as the first cut lays him.
const SPREAD: Partial<StandPose> = { rise: 0, hands: [[-38, 42, 4], [-38, -22, 4]], feet: [[30, 30], [32, -12]] }
const LIES = [116, 437] as const, CROUCHES = [112, 470] as const // where he comes to rest, and where he crouches on 32.3
// The heave: sat up on his back in his upright plane, both hands and one shoe up at the sole.
const press = (hand: number, shoe: number, mid: number, deep: number, shake = 1): Partial<StandPose> => ({ hands: [[mid - 7, hand, deep], [mid + 7, hand - 2, deep]], feet: [[24, shoe], [40, 4]], strain: 1, tremble: shake })
// His dart: each frame's step is this share of the one before, the first the longest.
const DART_FALLS = 0.85
const DART_ENDS = 0.79 // the share of the way to the sole's middle he has come on the last frame before it meets him
const DART_REARS = [-1.1, -0.85, -0.6] as const // how he rears on the last frames of the dart: his lean, radians
const PIN_LOW = 36 // the height his hands are set to where the heave is laid, pixels: the sole's on the frame it lands

// UNDER THE LANDED SOLE he lies in the floor's own plane, flat on his back, his point toward the machine: upright he would stand on his edge,
// higher than the sole rests. Both palms are up against the sole, over his chest, at the height it rests at on the frame, so they go down and
// come up with it; his arms shake under it, one way and the other, and his free leg is drawn up and shoved out along the floor.
const KICKS = [-36, -30, -24, -24, -30, -36] as const // how far behind his hips the free shoe is on each frame of its round, pose units
const PALMS = 20 // how far before his hips, over his chest, his palms are on the sole, pose units
const pinned = (n: number, still = false): Partial<StandPose> => {
  const high = evenSole(n)[2] / SCALE, way = still ? 0 : n % 4 < 2 ? 0.8 : -0.8, kick = still ? KICKS[0] : KICKS[n % KICKS.length]!
  return { rise: 0, hip: [0, 0], lean: -Math.PI / 2, hands: [[PALMS + way, 7, high], [PALMS + way, -7, high]], grip: [0, 0], feet: [[-34, 11], [kick, -9]], pitch: [0.6, 0.6], stretch: 0.96, strain: 1, tremble: still ? 0.6 : 1 }
}
// Where his pose is laid for his palms to be under a place of the page.
const pinnedAt = (sole: V3): readonly [number, number] => [sole[0] - PALMS * SCALE, sole[1]]

function bars31and32(k: Laid, stood: readonly [number, number], looks?: 0 | 3 | 9): readonly [number, number] {
  const falls = evenFalls(), knock = nearest(falls, NEAR.knock), throws = nearest(falls, NEAR.throws)
  const w = (f: number): When => ['31.1', f - at('31.1')]
  const run = (i: number): Move => (i % 2 ? 'runB' : 'runA')
  // (He has given ground as the rockets left, a step at a time, his eye following them up: the keys of bar 30. `stood` is where the last step ends.)
  // HE RUNS from the bar line: one bend round to his left and down the page, to a place beside where the third comes down. A stride every
  // fourth or fifth frame, the pace even.
  const stands: P2 = [stood[0], stood[1]], began = fo(['30.3', STEPS[STEPS.length - 1]![0]])
  const away = KNOCKED.away, off = (d: number): P2 => [knock.x + away[0] * d, knock.y + away[1] * d]
  const q = off(KNOCKED.before), p0 = off(KNOCKED.on), bolts: readonly P2[] = [stands, ...BOLTS.map(([x, y]): P2 => [stands[0] + x, stands[1] + y]), q]
  ;[knock.lands - 14, knock.lands - 10, knock.lands - 5, knock.lands - 1].forEach((f, i) => { const at2 = onLine(bolts, (f - began) / (knock.lands - 1 - began)); k.put(w(f), run(i), at2[0], at2[1], 0, 1, 'line') })
  // THE KNOCK, on the burst's own frame: he is thrown away from it, off his feet, and goes over backward once in the air, up and then down;
  // he comes down on the floor, slides on along it and is on a knee and a hand where the slide ends.
  k.put(w(knock.lands), 'rag', p0[0], p0[1], KNOCKED.high, 1, 'line', { lean: 0.7 })
  const lost = k.feetFor('rag', 1, 'middle', [0, 0, 0], { lean: 0.7 }), k0: V3 = [p0[0] - lost[0], p0[1] - lost[1], KNOCKED.high - lost[2]]
  const flung0 = (d: number, up: number): V3 => [k0[0] + away[0] * d, k0[1] + away[1] * d, k0[2] + up]
  for (const [j, d, up, move, turns] of KNOCKED.flies) mid(k, w(knock.lands + j), move, flung0(d, up), 1, {}, turns)
  // (between two of the sliding shapes he is still turning, which dips a corner of his back: his hips ride a hair higher through the slide)
  for (const [j, d, move] of KNOCKED.slides) { const lies = shaped(move), low: StandPose = { ...lies, hip: [lies.hip[0], lies.hip[1] + SLIDE_CLEAR / SCALE] }, f = k.feetFor(low, 1, 'middle', flung0(d, -k0[2])); k.put(w(knock.lands + j), low, f[0], f[1], 0, 1, j === KNOCKED.slides[KNOCKED.slides.length - 1]![0] ? 'out' : 'line', {}, 1) }
  k.unwind(-1)
  const ended = KNOCKED.slides[KNOCKED.slides.length - 1]!, rose = k.feetFor(shaped('down'), 1, 'middle', flung0(ended[1], -k0[2])), up0 = knock.lands + KNOCKED.up
  // HE IS UP and runs on, up the page past the near end of the fallen top and round its far side toward the place of the twelfth: a stride
  // on the frame each burst of the room lands, and between two strides he rears from it, an arm thrown up.
  const t = throws.lands
  const beyond = (d: number): P2 => [throws.x + THROWN_ON.away[0] * d, throws.y + THROWN_ON.away[1] * d]
  const b0 = beyond(THROWN_ON.before), b1 = beyond(THROWN_ON.on), runs: readonly P2[] = [[rose[0], rose[1]], ...RUNS_BY, b0]
  const place = (f: number): P2 => onLine(runs, (f - up0) / (t - 1 - up0))
  k.put(w(up0), 'crouch', rose[0], rose[1], 0, 1, 'smooth')
  if (looks !== undefined) {
    // THE TRIAL (`leap`): he runs up to the steep side of the fallen top, takes off on a stride, goes over it in one arc, his knees drawn up,
    // and is down beyond its broad side on a stride, upright; he runs on to the same place before the twelfth. The strides before the take-off
    // and the last one are on the frames the kept run has them. `looks`: on those frames of the run-up every key is turned to face back the way
    // he came, and he is turned on the first and the last of them, each where the run without the look has him on that frame.
    const s = up0 + STRIDES[LEAPT.stride], down = s + LEAPT.air
    const over = (across: number): P2 => [TOP.from[0] + TOP.runs[0] * LEAPT.along + TOP.runs[1] * across, TOP.from[1] + TOP.runs[1] * LEAPT.along - TOP.runs[0] * across]
    const a0 = -(TOP.steep[0] + LEAPT.clear[0]), a1 = TOP.broad[0] + LEAPT.clear[1]
    const up: readonly P2[] = [[rose[0], rose[1]], LEAPT.by, over(a0)], on: readonly P2[] = [over(a1), LEAPT.on, b0]
    const where = (f: number): P2 => (f <= s ? onLine(up, (f - up0) / (s - up0)) : f >= down ? onLine(on, (f - down) / (t - 1 - down)) : over(a0 + ((a1 - a0) * (f - s)) / LEAPT.air))
    const look = looks ? ([up0 + LOOKS[looks][0], up0 + LOOKS[looks][1]] as const) : null, back = (f: number): boolean => look !== null && f >= look[0] && f <= look[1]
    const keyed: [number, Move | StandPose, Partial<StandPose>, P2?][] = []
    let strides = 0
    for (const j of STRIDES) {
      const f = up0 + j
      if (f === s) { keyed.push([f, run(strides++), {}], [down, run(strides++), LEAPT_DOWN], [down + 1, REARS, {}]) }
      else if (f < s || (f > down + 1 && f < t - 1)) { keyed.push([f, run(strides++), {}]); if (f + 2 < (f < s ? s : t - 1)) keyed.push([f + 2, REARS, {}]) }
    }
    const between = (f: number): P2 => {
      const a = Math.max(up0, ...keyed.map((key) => key[0]).filter((g) => g < f)), b = Math.min(...keyed.map((key) => key[0]).filter((g) => g > f)), pa = where(a), pb = where(b), u = (f - a) / (b - a)
      return [pa[0] + (pb[0] - pa[0]) * u, pa[1] + (pb[1] - pa[1]) * u]
    }
    if (look) keyed.push(...look.filter((f) => !keyed.some((key) => key[0] === f)).map((f): [number, StandPose, Partial<StandPose>, P2] => [f, REARS, {}, between(f)]))
    keyed.sort((a, b) => a[0] - b[0])
    let next = 0
    for (let f = up0 + 1; f < t - 1; f++) {
      const key = keyed[next], p = (key && key[0] === f && key[3]) || where(f)
      if (f > s && f < down) { const v = (f - s) / LEAPT.air; k.put(w(f), 'tuck', p[0], p[1], 4 * LEAPT.high * v * (1 - v), 1, 'line', { lean: LEAPT.leans[f - s - 1]! }) }
      else if (key && key[0] === f) { next++; if (back(f)) k.put(w(f), key[1], p[0], p[1], 0, -1, 'line', { ...key[2], lean: LOOKS_LEAN }); else k.put(w(f), key[1], p[0], p[1], 0, 1, 'line', key[2]) }
    }
  } else STRIDES.forEach((j, i) => {
    const a2 = place(up0 + j), b2 = place(up0 + j + 2)
    k.put(w(up0 + j), run(i), a2[0], a2[1], 0, 1, 'line')
    if (up0 + j + 2 < t - 1) k.put(w(up0 + j + 2), REARS, b2[0], b2[1], 0, 1, 'line')
  })
  // The eleventh comes down before him: he rears from it, both arms up, still going.
  k.put(w(t - 1), REARS, b0[0], b0[1], 0, 1, 'line', { lean: 0.12, hands: [[26, 62, 8], [10, 56, 10]] })
  // THE THROW, on the twelfth's own frame: it comes down beside him and he is thrown from it, high, over backward twice in the air, and comes
  // down on the fallen top; he slides across it to its near edge and is on a knee and a hand there.
  k.put(w(t), 'rag', b1[0], b1[1], THROWN_ON.high, 1, 'line', { lean: 0.7 })
  const flew = k.feetFor('rag', 1, 'middle', [0, 0, 0], { lean: 0.7 }), t0: V3 = [b1[0] - flew[0], b1[1] - flew[1], THROWN_ON.high - flew[2]]
  // (his middle goes in one line on the page from where the burst has it to where it is as he comes down)
  const lit = beyond(THROWN_ON.lands), slid = beyond(THROWN_ON.stops), sat = k.feetFor('floorCoil', 1, 'middle', [0, 0, 0]), m1: P2 = [lit[0] - sat[0], lit[1] - sat[1]]
  for (const [j, d, up, move, turns] of THROWN_ON.flies) { const u = d / THROWN_ON.reach; mid(k, w(t + j), move, [t0[0] + (m1[0] - t0[0]) * u, t0[1] + (m1[1] - t0[1]) * u, t0[2] + up], 1, {}, turns) }
  const perch = (when: When, move: Move, x: number, y: number, e: Ease, o: Partial<StandPose> = {}, turns = 0): void => { const on = onTop({ ...MOVES[move], ...o }, x, y); k.put(when, on.set, x, y, on.high, 1, e, {}, turns) }
  perch(w(t + THROWN_ON.down), 'floorCoil', lit[0], lit[1], 'line', {}, 2)
  perch(w(t + THROWN_ON.down + 2), 'floorCoil', lit[0] + (slid[0] - lit[0]) * 0.7, lit[1] + (slid[1] - lit[1]) * 0.7, 'line', {}, 2)
  perch(w(t + THROWN_ON.down + THROWN_ON.slides), 'down', slid[0], slid[1], 'line', { feet: [[-22, 0], [16, 0]] }, 2)
  k.unwind(-2)
  // Where he stands on the top is found from the burst: his forearms are on it once he has sprung back.
  const g = k.feetFor('brace', 1, 'hands', BURST, SPRUNG), top: P2 = [g[0] + SPRING, g[1]], rests = t + THROWN_ON.down + THROWN_ON.slides
  // He gets up, turning to the machine, steps to that place and looks up, his arms down. Eight frames before the thirteenth is on him he
  // starts: both forearms come up and across before his point and he sinks behind them; then he springs back off the top, his shoes drawn up.
  perch(w(rests + 3), 'kneel', slid[0] + (top[0] - slid[0]) * 0.3, slid[1] + (top[1] - slid[1]) * 0.3, 'line', { feet: [[-18, 0], [18, 0]] })
  perch(w(rests + 6), 'crouch', slid[0] + (top[0] - slid[0]) * 0.7, slid[1] + (top[1] - slid[1]) * 0.7, 'line', { feet: [[-16, 0], [22, 0]] })
  perch(w(rests + 9), 'guard', top[0], top[1], 'line', { feet: PERCHED, lean: -0.1, hands: [[-6, 22, 6], [18, 20, 8]] })
  perch(['31.4+', -11], 'guard', top[0], top[1], 'line', { feet: PERCHED, hip: [-3, 27], lean: -0.5, hands: [[-12, 26, 6], [12, 22, 8]] })
  perch(['31.4+', -8], 'guard', top[0], top[1], 'smooth', { feet: PERCHED, lean: 0.06, hands: [[-10, 26, 6], [14, 24, 8]] })
  perch(['31.4+', -2], 'brace', top[0], top[1], 'out', { ...BRACED, feet: PERCHED })
  // 31.4+ it bursts on his forearms. From the frame after he is gone backward, to the left: the first frame the fastest, each one slower.
  k.put('31.4+', onTop({ ...MOVES.brace, ...SPRUNG }, g[0], g[1], g[2]).set, g[0], g[1], g[2], 1, 'line')
  took('31.4+', 'rocket', BURST)
  const zero = k.feetFor('brace', 1, 'middle', [0, 0, 0], SPRUNG), m0: V3 = [g[0] - zero[0], g[1] - zero[1], g[2] - zero[2]]
  // (as he leaves it his streaming legs are kept over its face)
  const flung = (when: When, mid: V3, lean: number, e2: Ease): void => { const o = { ...FLOWN, lean }, f = k.feetFor('rag', 1, 'middle', mid, o); k.put(when, onTop({ ...MOVES.rag, ...o }, f[0], f[1], f[2]).set, f[0], f[1], f[2], 1, e2) }
  // He goes backward, bent a little forward, his back to the pillar: on 32.1 the point of his body's rim that is furthest on, low on his back,
  // is on the face of pillar 0 he comes at, and on no frame before is any of him in the pillar.
  const meets: StandPose = { ...MOVES.rag, ...FLOWN, lean: MEETS_AT, scale: SCALE }, shape = points(meets)
  const leads = [...rimOf(meets, 7), ...shape.hands, shape.feet].reduce((a, b) => (b[0] < a[0] ? b : a))
  const face: V3 = [PILLAR.x + PILLAR.half, PILLAR.y + leads[1] - shape.middle[1], PILLAR.waist + leads[2] - shape.middle[2]]
  const wall: V3 = [face[0] + shape.middle[0] - leads[0], PILLAR.y, PILLAR.waist]
  const flight = fo('32.1') - fo('31.4+'), way = Math.hypot(wall[0] - m0[0], wall[1] - m0[1], wall[2] - m0[2]), air = Math.max(0, flight - 2)
  const spare = Math.max(0, way - FLUNG.first - FLUNG.last - FLUNG.least * air), each = spare / Math.max(1e-9, sum(Array.from({ length: air }, (_, i) => FLUNG.falls ** i)))
  const paces = Array.from({ length: flight }, (_, i) => (i === 0 ? FLUNG.first : i === flight - 1 ? FLUNG.last : FLUNG.least + each * FLUNG.falls ** (i - 1)))
  let done = 0
  paces.forEach((v, i) => { done += v / way; const u = i === flight - 1 ? 1 : done; flung(['31.4+', i + 1], [m0[0] + (wall[0] - m0[0]) * u, m0[1] + (wall[1] - m0[1]) * u, m0[2] + (wall[2] - m0[2]) * u], FLUNG.leans + (MEETS_AT - FLUNG.leans) * Math.min(1, 2 * u), 'line') })
  // 32.1 pillar 0 all but stops him. He does not go through it: he slides down the page along the face he met, his turning held back while he
  // is against it, passes its corner tumbling, comes down to the floor and rolls on to the left, clear of where its top comes down; he comes to
  // rest on his back. No point of him is over the pillar's square on any frame.
  took('32.1', 'pillar', face)
  const lain = k.feetFor('onBack', 1, 'middle', [0, 0, 0]), ends: readonly [number, number] = [LIES[0] - lain[0], LIES[1] - lain[1]]
  const pace = (j: number): number => { let d = 0; for (let i = 1; i <= j; i++) d += ROLL_PACE[0] + ((ROLL_PACE[1] - ROLL_PACE[0]) * (i - 1)) / (ROLLS_FOR - 1); return d }
  const bends: readonly P2[] = [[wall[0], wall[1]], [wall[0] + ROLLS_ROUND.down[0], wall[1] + ROLLS_ROUND.down[1]], [wall[0] + ROLLS_ROUND.corner[0], wall[1] + ROLLS_ROUND.corner[1]], ROLLS_ROUND.on, ends]
  const route: P2[] = [bends[0]!]
  for (let i = 1; i < bends.length - 1; i++) {
    const from = route[route.length - 1]!, by = bends[i]!, next = bends[i + 1]!, to: P2 = i === bends.length - 2 ? next : [(by[0] + next[0]) / 2, (by[1] + next[1]) / 2]
    for (let n = 1; n <= 24; n++) { const u = n / 24, v = 1 - u; route.push([v * v * from[0] + 2 * u * v * by[0] + u * u * to[0], v * v * from[1] + 2 * u * v * by[1] + u * u * to[1]]) }
  }
  const along = (j: number): readonly [number, number] => onLine(route, pace(j) / pace(ROLLS_FOR))
  const turnedBy = (j: number): number => { const n = ROLL_WAITS.length, done = ROLL_WAITS[n - 1]!; return j <= 0 ? 0 : j <= n ? ROLL_WAITS[j - 1]! : j >= ROLL_CAUGHT ? j : done + ((ROLL_CAUGHT - done) * (j - n)) / (ROLL_CAUGHT - n) }
  // The roll's shapes and its turning are laid once on their own, upright, and each frame of the roll is set down from them, his middle on that
  // line. Where a shape would have a point of his body's rim under the floor his hips are raised over his hands; from ROLL_LAYS his plane is
  // laid down, evenly, and once it is the floor's own his arms and legs spread, so that he ends flat on his back, still turning. He is as
  // low on a frame as the shape lets him be, and higher only where the frame before or after would else make that frame quicker than the roll's quickest.
  const turned = lay(still, (q) => {
    const o = { ...FLOWN, lean: MEETS_AT }, f = q.feetFor('rag', 1, 'middle', [0, 0, wall[2]], o)
    q.put('32.1', 'rag', 0, 0, f[2], 1, 'line', o)
    for (const [j, lift, move, turns] of ROLLS) q.put(['32.1', j], move, 0, 0, lift, 1, 'line', {}, turns)
    q.put(['32.1', ROLLS_FOR], 'onBack', 0, 0, 0, 1, 'out', {}, 2)
  }, at)
  const spread: StandPose = { ...MOVES.onBack, ...SPREAD }
  const tips = (j: number): number => (j <= ROLL_LAYS ? 1 : Math.max(0, (ROLL_FLAT - j) / (ROLL_FLAT - ROLL_LAYS)))
  const rolls = Array.from({ length: ROLLS_FOR - 1 }, (_, i) => {
    const j = i + 1, was = sample(turned, fo('32.1') + turnedBy(j), still)!, share = unit((j - SPREADS_FROM) / (ROLLS_FOR - SPREADS_FROM))
    const turns: StandPose = { ...mixPose(was, spread, share), lean: was.lean, rise: tips(j) }, set = tips(j) > 0 ? cleared(turns) : turns, a = (tips(j) * Math.PI) / 2
    const m = middleOf(set), here = along(j), last = along(j - 1)
    return { j, set, a, m, here, propped: sunk({ ...mixPose(was, spread, share), lean: was.lean }) > 0, most: Math.sqrt(Math.max(0, ROLL_QUICKEST ** 2 - Math.hypot(here[0] - last[0], here[1] - last[1]) ** 2)) }
  })
  const high = rolls.map((r) => r.m[2])
  // (off the pillar's face he rises evenly to the first frame on which his point is at the floor under him)
  const tipped = rolls.findIndex((r) => r.propped)
  for (let i = 0; i < tipped; i++) high[i] = Math.max(high[i]!, wall[2] + ((high[tipped]! - wall[2]) * (i + 1)) / (tipped + 1))
  rolls.forEach((r, i) => { high[i] = Math.max(high[i]!, (i ? high[i - 1]! : wall[2]) - r.most) })
  for (let i = rolls.length - 1; i > 0; i--) high[i - 1] = Math.max(high[i - 1]!, high[i]! - rolls[i]!.most)
  rolls.forEach((r, i) => {
    const lift = r.a > 0 ? (high[i]! - r.m[2]) / Math.sin(r.a) : 0
    k.put(['32.1', r.j], r.set, r.here[0] - r.m[0], r.here[1] - r.m[1] + lift * Math.cos(r.a), lift, 1, 'line')
  })
  const abed = k.feetFor(spread, 1, 'middle', [ends[0], ends[1], 0])
  k.put(['32.1', ROLLS_FOR], spread, abed[0], abed[1], 0, 1, 'line', {}, 2)
  k.unwind(-2)
  // He lies six frames, pushes up onto a knee and a hand, stands, and gives ground down the page, a step at a time, to his crouch. As he comes
  // up off his back his plane comes up with him, and his hips are raised on each frame as in the roll.
  k.hold(['32.1', 34])
  const knee = shaped('down'), kneels = middleOf(knee)
  for (let i = 1; i <= 3; i++) {
    const e = i / 4, half = cleared(mixPose(spread, knee, e)), m = middleOf(half)
    k.put(['32.1', 34 + i], half, ends[0] + (LIES[0] + 2 + kneels[0] - ends[0]) * e - m[0], ends[1] + (LIES[1] + kneels[1] - ends[1]) * e - m[1], 0, 1, 'line')
  }
  k.put(['32.1', 38], knee, LIES[0] + 2, LIES[1], 0, 1, 'line')
  const rise = (fo('32.2+') - fo('32.1') - 38) / 2
  k.put(['32.2+', -Math.round(rise)], 'kneel', LIES[0] + 2, LIES[1], 0, 1, 'smooth')
  k.put('32.2+', 'guard', LIES[0] + 2, LIES[1], 0, 1, 'smooth')
  const back = fo('32.3') - fo('32.2+'), up: readonly [number, number] = CROUCHES
  k.put(['32.2+', Math.round(back / 3)], 'guard', LIES[0] + 1 + (up[0] - LIES[0]) * 0.36, LIES[1] + (up[1] - LIES[1]) * 0.36, 0, 1, 'smooth', { hip: [-5, 24], lean: 0.1, hands: [[10, 44, 8], [28, 54, 10]] })
  k.put(['32.2+', Math.round((2 * back) / 3)], 'guard', LIES[0] + (up[0] - LIES[0]) * 0.72, LIES[1] + (up[1] - LIES[1]) * 0.72, 0, 1, 'smooth', { hip: [2, 25], lean: -0.2 })
  // 32.3 THE WIND-UP: he is down in a crouch on the beat, sinks back on his heels, rocks forward, sinks again and coils, never still, to 32.4.
  const met = evenSole(at('32.4+'))
  const winds = fo('32.4') - fo('32.3')
  k.put('32.3', 'crouch', up[0], up[1], 0, 1, 'smooth')
  k.put(['32.3', Math.round(winds * 0.25)], 'crouch', up[0] - 9, up[1], 0, 1, 'smooth', { hip: [-10, 12], lean: -0.05, stretch: 0.9 })
  k.put(['32.3', Math.round(winds * 0.5)], 'crouch', up[0] + 2, up[1], 0, 1, 'smooth', { hip: [3, 17], lean: -0.5, hands: [[-10, 26, 6], [12, 30, 8]] })
  k.put(['32.3', Math.round(winds * 0.75)], 'crouch', up[0] - 10, up[1], 0, 1, 'smooth', { hip: [-12, 11], lean: 0.02, stretch: 0.9, hands: [[-30, 18, 6], [-14, 20, 8]] })
  const coiled = shaped('crouch', { hip: [4, 14], lean: -0.7, stretch: 0.92 }), c = k.feetFor(coiled, 1, 'middle', [0, 0, 0]), sprung: V3 = [up[0] + 4 - c[0], up[1] - c[1], -c[2]]
  k.put('32.4', coiled, up[0] + 4, up[1], 0, 1, 'smooth')
  // 32.4 THE DART: he leaves the floor on the frame after the beat and goes in one line at the machine, fastest off the floor and slower on
  // every frame as he comes up under the sole.
  const dart = fo('32.4+') - fo('32.4')
  // He stops short of the sole's middle, the high front of him clear of the falling sole, and rears before it over the last frames, one fist
  // already under it: nothing of him is in the foot before it meets his hands.
  const leapt = (j: number, lean: number, legs: StandPose['feet'] | null): void => {
    const u = ((1 - DART_FALLS ** j) / (1 - DART_FALLS ** (dart - 1))) * DART_ENDS, o: Partial<StandPose> = legs ? { lean, feet: legs } : { lean }
    const g = k.feetFor('fly', 1, 'middle', [sprung[0] + (met[0] - sprung[0]) * u, sprung[1] + (met[1] - sprung[1]) * u, sprung[2] + (met[2] - sprung[2]) * Math.min(1, 3 * u)], o)
    k.put(['32.4', j], 'fly', g[0], g[1], g[2], 1, 'line', o)
  }
  for (let j = 1; j < dart; j++) { const left = dart - 1 - j; leapt(j, j < 4 ? -1.1 : left < DART_REARS.length ? DART_REARS[DART_REARS.length - 1 - left]! : -1.3, left < DART_REARS.length ? [[-44, 20 - 4 * (DART_REARS.length - left)], [-30, 30 - 7 * (DART_REARS.length - left)]] : null) }
  // 32.4+ THE SLAM: on its own frame the falling sole drives him down onto his knees, bowed under it, both hands flat under the sole's middle.
  const bowed = UNDER(met[2] / SCALE), r = k.feetFor('kneel', 1, 'hands', met, bowed)
  k.put('32.4+', 'kneel', r[0], r[1], 0, 1, 'line', bowed)
  took('32.4+', 'sole', met)
  // On the frame after he is flat on the floor under the landed sole, in the floor's own plane, on his back, his point still toward the
  // machine: his palms are up over his chest, where the sole's middle is, at its height, his point and his shoes out either side of it. Pinned
  // so to the bar line of 33: he does not get out; after three frames his arms shake and his free leg is drawn up and shoved out again, and on
  // every frame his palms are at the height the sole rests at on that frame.
  const first = at('32.4+') + 1, down = evenSole(first), flat = pinnedAt(down)
  for (let n = first; n <= at('33.1'); n++) k.put(['32.4+', n - at('32.4+')], 'onBack', flat[0], flat[1], 0, 1, 'line', pinned(n, n < first + 3))
  // Where the heave of 33.2+ is laid: on his back in his upright plane again, sat up where he lay, his hands under the sole's place.
  const heaves = k.feetFor('pressUp', -1, 'hands', [down[0], down[1], Math.max(PIN_LOW, down[2])], press(PIN_LOW / SCALE + 1, PIN_LOW / SCALE - 6, 0, -3, 0.6)), p = [heaves[0] - HEAVES_BACK, heaves[1]] as const
  return [p[0], p[1]]
}

// ---- THE PLACES of bars 33 and 34 ----
const HEAVES_BACK = 15 // how far back from under the sole's flat place he sits up to heave, pixels
const HEAVES_UP = 22 // how high his hips are as he heaves, pose units: all of him is over the floor
const REACH = 93 // how high his hands go from his back with his arms straight, pixels
const SHOVE = 42 // how far across the floor his hands follow the sole from where they held it, pixels
const THIGH: V3 = [551.9, 812, 162.2] // STAND-IN: the middle of the thigh plate of the planted left foreleg before the blast: its keeper's figure, RECKONED by it
const SHOT = 6 // the frames the ball flies from his palms to the plate
// HIS PALMS of 33.3 and 33.4 hold light and no thing, so his arms are the kit's free arms there: how far out of his plane, down the page of
// his middle, the middle between them is when he has drawn them back to his chest (page pixels); the share of their way out that they keep
// when the ball's kick has set him back; and how much of the hose's slack is pulled out, on those frames and on the tightest of the draw-back.
const LIGHT = { chest: 35, gives: 0.855, pull: 0.5, tight: 0.58 } as const
// On his knees, both open palms turned across, out of his plane, down the page.
const ACROSS: Partial<StandPose> = { hip: [-3, 14], lean: -0.12, hands: [[6, 33, 58], [20, 27, 60]], grip: [0, 0], strain: 0.8, taut: LIGHT.pull }
// How far out of his plane the middle between a shape's two hands is, page pixels.
const palmsOut = (hands: StandPose['hands']): number => ((hands[0][2] + hands[1][2]) / 2) * SCALE
// A kneeling shape with its two open hands drawn in along their arms: each no further from its shoulder than the kit's reach for an open hand;
// with `out`, both further in by one share, until the middle between them is that far out of his plane.
const palmsIn = (o: Partial<StandPose>, out?: number): Partial<StandPose> => {
  const p: StandPose = { ...MOVES.kneel, ...o }
  const arms = ([0, 1] as const).map((i) => { const from = shoulderOf(p, i), h = p.hands[i]; return { from, h, most: Math.min(1, (EVEN_OPEN_MOST - 0.01) / Math.hypot(h[0] - from[0], h[1] - from[1], h[2] - from[2])) } })
  const drawn = (share: number): StandPose['hands'] => { const [a, b] = arms.map(({ from, h, most }): V3 => [from[0] + (h[0] - from[0]) * most * share, from[1] + (h[1] - from[1]) * most * share, from[2] + (h[2] - from[2]) * most * share]); return [a!, b!] }
  let share = 1
  if (out !== undefined && palmsOut(drawn(1)) > out) {
    let near = 0
    for (let pass = 0; pass < 50; pass++) { const m = (near + share) / 2; if (palmsOut(drawn(m)) > out) share = m; else near = m }
  }
  return { ...o, hands: drawn(share) }
}
// On the crest: his shoes closer than the catch has them, both on the crest's length (it carries a shoe from 100 to 175 ahead of the hull's middle).
const BITES: Partial<StandPose> = { feet: [[-24, 0], [14, 0]] }
const GRIP = 36 // how far before his feet he holds the middle of the loose piece, pixels
const HELD: Partial<StandPose> = { ...BITES, hands: [[19, 64, 8], [27, 58, 10]] }
const CATCHES = 2 // the frames after the tear on which both his fists are on the loose piece
const TURNS_FROM = 4 // the frames after the tear on which his turn with the piece begins
const GLASS_ON = 1 // the frames after 34.4 on which the piece's middle is at the right glass: the first frame the room shows the pane broken
const GLASS: V3 = [1592, 550, 100] // the right glass's middle on the floor, and how high the piece goes through it: under the pane's top, which the room's body shows about 151 up
const TUMBLE = 0.55 // the piece's turn end over end in flight, radians a frame
const RISES = 16, PACE = [35, 18] as const // the frames of his rise to the barrel, and its pace on the first and the last of them (shares of the way)
// Places on the floor round the planted hull, by the hull's own measures on the frame of the stamp (ahead of its middle, to its left): where he
// stands clear of the stamping foot; where the stamp has thrown him on its own frame and where his reeling ends; where he coils on the bar
// line, before the nose; and the way he runs from there, round the outside of the left forefoot and before pillar 3, to the free floor between
// the left legs, where he leaves the floor.
const CLEAR = [282, -108] as const, SHOVED = [294.6, -80.8] as const, REELS = [300.5, -68] as const
// A TRIAL behind a switch (the last argument of `heroEvenAt`; off unless asked, and off he reels back on his shoes as above): the stamp throws
// him off the floor and over the crater that lies down the page of him. Where he comes down beyond its far rim (the hull's measures, as
// above), the frames he is in the air, how high his feet's place rides at the top, and his shape on five frames of it: frames after the
// stamp, hip, lean, his two hands, his two shoes with their lift, and their pitch.
const THROWN_OVER = { lands: [269, 70], flies: 11, high: 60 } as const
const OVER = [
  [0, -2, 28, 0.22, -10, 50, 14, 56, -22, 0, 18, 0, 0, 0], [2, -2, 29, 0.4, -26, 58, 6, 66, -18, 6, 16, 10, 0.4, 0.5], [5, 0, 24, -0.2, -14, 40, 22, 44, -12, 12, 10, 10, 0.6, 0.4],
  [8, 2, 25, -0.4, -28, 38, 26, 34, -24, 6, 20, 2, 0.3, 0], [11, -6, 17, -0.42, -34, 30, 22, 10, -34, 0, 28, 0, 0, 0]
] as const
const BRACES = 3 // the frames before the stamp he is already clear of the foot, set on his feet and waiting for it
const ROUND: readonly P2[] = [[265, 96], [245, 216], [200, 286], [90, 286], [20, 220]]
const SINKS = 4 // the frames he sinks on the bar line before he runs
const DECK = [88, 0, 126] as const // where he comes down behind the crest, by the hull's measures: the top of the clear lid, 5.8 over the plate of the deck
// Coming down on the deck: his shoes and hands kept behind the helm's rear wall, which stands 100 ahead of the hull's middle (its keeper's figure).
// On the deck he has the strip between the letters on the plate and the helm's rear wall, 44 long: his shoes stand side by side in it, his knees
// bow toward the letters and stop short of them, his hands stay over his knees, and he sinks only a little when he lands
const NARROW: [[number, number], [number, number]] = [[-0.5, 0], [1.5, 0]]
const SLOPES: [number, number] = [-0.14, -0.14] // the lid falls toward the nose: his toes are lifted to lie along it
const DROPS: Partial<StandPose> = { feet: [[-1, 10], [5, 8]], hands: [[4, 24, 6], [10, 30, 6]], lean: -0.45 }
const LANDS: Partial<StandPose> = { feet: NARROW, pitch: SLOPES, hands: [[3, 30, 8], [13, 28, 10]], hip: [-1, 24], lean: -0.2, stretch: 0.94 }
const SINKS_IN: Partial<StandPose> = { ...LANDS, hip: [-2, 21], lean: -0.34, stretch: 0.9 }
const GUARDS: Partial<StandPose> = { feet: NARROW, pitch: SLOPES, hands: [[4, 44, 8], [14, 50, 10]], hip: [-1, 27] }
// The stand the next bars begin on, on the deck: he ends on it.
/** How high the deck stands over a page place on a frame, by the machine's own kit; null where that kit is not in the tree or has no deck there. */
export const evenDeckOn = (frame: number, x: number, y: number): number | null => { let own: { high: number } | null = null; try { own = MACHINE_KIT.evenDeck?.({ at, today }, frame, x, y) ?? null } catch { own = null } return own && Number.isFinite(own.high) ? own.high : null }
/** The top of the clear lid over a place of the page by the machine's own kit, and whether that place is over the letters on the plate; null where the kit has no lid there. */
export const evenLidOn = (frame: number, x: number, y: number): { high: number; word: boolean } | null => { let own: { high: number; word?: boolean } | null = null; try { own = MACHINE_KIT.evenLid?.({ at, today }, frame, x, y) ?? null } catch { own = null } return own && Number.isFinite(own.high) ? { high: own.high, word: own.word === true } : null }
/** Whether the machine's own kit tells how far a place lies inside its helm. */
export const EVEN_OWN_HELM: boolean = typeof MACHINE_KIT.evenHelm === 'function'
/** How far inside the helm's skin a place (page x, page depth, height) lies on a frame, by the machine's own kit; null where it is outside the helm or the kit has no helm. */
export const evenHelmOn = (frame: number, x: number, y: number, z: number): number | null => { let own: { deep: number } | null = null; try { own = MACHINE_KIT.evenHelm?.({ at, today }, frame, x, y, z) ?? null } catch { own = null } return own && Number.isFinite(own.deep) ? own.deep : null }
// The plate's middle on a frame: the machine's own answer where its kit gives one.
const plateOn = (frame: number): V3 => { let own: V3 | null = null; try { own = MACHINE_KIT.evenPlate?.({ at, today }, frame) ?? null } catch { own = null } return whole3(own) ? own : THIGH }
// Where the middle of his feet must be for his CHEST to be on a place: the kit's limbs have no chest, so it is reckoned from his middle.
const still: Hull = () => [0, 0, 0]
const chestFeet = (k: Laid, move: Move, dir: 1 | -1, target: V3, o: Partial<StandPose>): V3 => {
  const pts = points(lay(still, (q) => q.put('34.1', move, 0, 0, 0, dir, 'line', o), at)[0]!.p), f = k.feetFor(move, dir, 'middle', target, o)
  return [f[0] - (pts.chest[0] - pts.middle[0]), f[1] - (pts.chest[1] - pts.middle[1]), f[2] - (pts.chest[2] - pts.middle[2])]
}

function bars33and34(k: Laid, p: readonly [number, number]): void {
  // 33.1 to 33.2+: the foot bears down and he does not get out; his palms ride the sole down and up, his arms shake under it, his free leg scrabbles.
  const a = at('33.2+')
  const lain = pinnedAt(evenSole(at('32.4+') + 1))
  for (let n = at('33.1') + 1; n <= a; n++) k.put(['33.1', n - at('33.1')], 'onBack', lain[0], lain[1], 0, 1, 'line', pinned(n))
  // 33.2+ THE HEAVE: his arms go straight under the sole as it is thrown up, three frames, as far as they reach. His hands stay on the sole
  // sideways too while it is within reach, so the push is seen to send it off him: the pose's two sideways measures are solved for its place.
  const handsOf = (o: Partial<StandPose>): V3 => { const f = k.feetFor('pressUp', -1, 'hands', [0, 0, 0], o); return [p[0] - f[0], p[1] - f[1], -f[2]] }
  for (let j = 1; j <= 3; j++) {
    const sole = evenSole(a + j), hand = Math.min(REACH, Math.max(PIN_LOW, sole[2])) / SCALE, o = (mid: number, deep: number): Partial<StandPose> => ({ ...press(hand + 1, hand - 6, mid, deep, 0.3), hip: [0, HEAVES_UP], stretch: 0.98 + 0.02 * j, taut: 1 })
    const b = handsOf(o(0, -3)), m = handsOf(o(1, -3)), d = handsOf(o(0, -2)), mx = m[0] - b[0], my = m[1] - b[1], dx = d[0] - b[0], dy = d[1] - b[1], det = mx * dy - my * dx
    const far = Math.hypot(sole[0] - b[0], sole[1] - b[1]), share = far > SHOVE ? SHOVE / far : 1, wx = (sole[0] - b[0]) * share, wy = (sole[1] - b[1]) * share
    const mid = Math.abs(det) < 1e-9 ? 0 : (wx * dy - wy * dx) / det, deep = Math.abs(det) < 1e-9 ? 0 : (mx * wy - my * wx) / det
    k.put(['33.2+', j], 'pressUp', p[0], p[1], 0, -1, 'line', o(mid, -3 + deep))
  }
  // He comes up under the rising foot onto a knee, in one move, both arms still up; he is there six frames after his arms let it go.
  const low = evenSole(a), kn = k.feetFor('kneel', 1, 'middle', [low[0] + 8, low[1] + 4, 0])
  k.put(['33.2+', 9], 'kneel', kn[0], kn[1], 0, 1, 'out', { hands: [[-6, 52, 4], [12, 56, 6]], grip: [0, 0], lean: -0.05, strain: 1 })
  k.hold('33.3')
  // 33.3 HIS WIND-UP: from the beat he turns both open palms across, down the page, at the thigh plate of the planted left foreleg, and draws
  // them back to his chest, further on every frame, the light growing between them.
  const plate = plateOn(at('33.4'))
  // On the turn his palms are out at his arms' full reach; from there they come back by even steps, a key every third frame, to his chest.
  // The turn is quickest on its first frame and slows into the reach: his way there is short, and he has knelt still since he came up.
  const turns = palmsIn(ACROSS), widest = palmsOut(turns.hands!), back = (j: number): number => widest + ((LIGHT.chest - widest) * (j - 7)) / (fo(['33.4', -SHOT - 3]) - fo(['33.3', 7]))
  k.put(['33.3', 7], 'kneel', kn[0], kn[1], 0, 1, 'out', turns)
  // He rocks over his knees as he draws them back: forward and up again twice, so that his point is never still while the light grows.
  k.put(['33.3', 10], 'kneel', kn[0], kn[1], 0, 1, 'line', palmsIn({ ...ACROSS, hands: [[5, 32.5, 53.5], [19, 26.5, 55.5]], lean: -0.36 }, back(10)))
  k.put(['33.3', 13], 'kneel', kn[0], kn[1], 0, 1, 'line', palmsIn({ ...ACROSS, hands: [[4, 32, 49], [18, 26, 51]], lean: -0.02 }, back(13)))
  k.put(['33.3', 16], 'kneel', kn[0], kn[1], 0, 1, 'line', palmsIn({ ...ACROSS, hands: [[3, 31.5, 44.5], [17, 25.5, 46.5]], lean: -0.34 }, back(16)))
  k.put(['33.4', -SHOT - 3], 'kneel', kn[0], kn[1], 0, 1, 'line', palmsIn({ ...ACROSS, hip: [-3, 13], hands: [[2, 31, 40], [16, 25, 42]], lean: 0.02, taut: LIGHT.tight }, LIGHT.chest))
  // The ball leaves his palms: his arms go out behind it as far as they reach. 33.4 it is on the plate.
  const leaves = palmsIn({ ...ACROSS, hands: [[8, 34, 65], [22, 28, 67]], lean: -0.2, strain: 1 })
  k.put(['33.4', -SHOT], 'kneel', kn[0], kn[1], 0, 1, 'line', leaves)
  shots.push({ leaves: at('33.4') - SHOT, lands: at('33.4'), to: plate })
  hit('33.4', 'blast', plate)
  // Its kick sets him back up the page, his arms giving. The raised foot comes down where he knelt: he is up and out from under it and stands
  // clear, braced, for the last frames before it lands, sinking a little. On the frame it stamps, the floor throws him: still on his feet, reared
  // back, his shoes scraping, many times the pace he had the frame before; he reels on, shorter on every frame, into a skid.
  const from: readonly [number, number] = [kn[0], kn[1] - 6], planted = at('33.4+')
  const floor = (q: readonly [number, number]): P2 => { const v = evenHull(planted, q[0], q[1], 0); return [v[0], v[1]] }
  const clear = floor(CLEAR), shoved = floor(SHOVED), reels = floor(REELS), way = ROUND.map(floor), coils = way[0]!
  k.put(['33.4', 3], 'kneel', from[0], from[1], 0, 1, 'out', palmsIn({ ...ACROSS, hands: [[6, 34, 54], [20, 28, 56]], lean: -0.04 }, palmsOut(leaves.hands!) * LIGHT.gives))
  k.put(['33.4', 6], 'crouch', from[0] + (clear[0] - from[0]) * 0.2, from[1] + (clear[1] - from[1]) * 0.2, 0, 1, 'line', { lean: 0.1, hands: [[-8, 40, 6], [16, 44, 8]] })
  k.put(['33.4+', -BRACES - 3], 'runA', from[0] + (clear[0] - from[0]) * 0.6, from[1] + (clear[1] - from[1]) * 0.6, 0, 1, 'line')
  k.put(['33.4+', -BRACES], 'guard', clear[0], clear[1], 0, 1, 'out')
  k.put(['33.4+', -1], 'guard', clear[0], clear[1], 0, 1, 'line', { hip: [MOVES.guard.hip[0], MOVES.guard.hip[1] - 3], lean: -0.12 })
  k.put('33.4+', 'guard', shoved[0], shoved[1], 0, 1, 'line', { hip: [MOVES.guard.hip[0] - 2, MOVES.guard.hip[1] + 2], lean: 0.22, hands: [[-10, 50, 6], [14, 56, 8]] })
  k.put(['33.4+', 3], 'skid', reels[0], reels[1], 0, 1, 'out')
  // He turns and runs down the page before the nose. 34.1 he is down in a crouch on the beat, there, facing the hull; he sinks and runs on,
  // round the outside of the left forefoot and before pillar 3, to the free floor between the left legs.
  const gets = planted + 3, beat = at('34.1'), legs = beat - gets
  for (const [j, move] of [[4, 'runB'], [8, 'runA']] as const) k.put(['33.4+', 3 + j], move, reels[0] + (coils[0] - reels[0]) * (j / legs), reels[1] + (coils[1] - reels[1]) * (j / legs), 0, 1, 'line')
  k.put('34.1', 'crouch', coils[0], coils[1], 0, 1, 'line', { lean: -0.5 })
  // He leaves the floor RISES frames before the barrel and rises in one line over the flank and the rail to the place over the deck where
  // the barrel comes down, fastest off the floor and slower on every frame, so that it finds him still climbing: its underside on his chest on 34.2+.
  const c = at('34.2+'), meets = evenBarrelOn(c), f0 = chestFeet(k, 'catchBoth', 1, meets, HANG)
  const off = way[way.length - 1]!, strides = c - RISES - beat - SINKS
  k.put(['34.1', SINKS], 'crouch', coils[0] - 4, coils[1], 0, 1, 'smooth', { hip: [-6, 13], lean: -0.15, stretch: 0.9 })
  for (let j = 5; j < strides - 1; j += 5) { const q = onLine(way, j / strides); k.put(['34.1', SINKS + j], (j / 5) % 2 ? 'runA' : 'runB', q[0], q[1], 0, 1, 'line') }
  k.put(['34.2+', -RISES], 'crouch', off[0], off[1], 0, 1, 'line', { hip: [0, 23], lean: -0.6 })
  const pace = (i: number): number => PACE[0] - ((PACE[0] - PACE[1]) * (i - 1)) / (RISES - 1), all = sum(Array.from({ length: RISES }, (_, i) => pace(i + 1)))
  let gone = 0
  for (let i = 1; i < RISES; i++) {
    gone += pace(i) / all
    k.put(['34.2+', i - RISES], i < RISES - 4 ? 'guard' : 'catchBoth', off[0] + (f0[0] - off[0]) * gone, off[1] + (f0[1] - off[1]) * gone, f0[2] * gone, 1, 'line', { ...HANG, lean: -0.6 + 0.4 * gone })
  }
  // 34.2+ THE BARREL takes him in the air, its underside on his chest; he goes with that place of it, forward and down, for three frames.
  k.put('34.2+', 'catchBoth', f0[0], f0[1], f0[2], 1, 'line', HANG)
  took('34.2+', 'barrel', meets)
  for (const j of [1, 2]) { const f = chestFeet(k, 'catchBoth', 1, evenBarrelOn(c + j), HANG); k.put(['34.2+', j], 'catchBoth', f[0], f[1], f[2], 1, 'line', HANG) }
  // Both his shoes bite the helm's crest and it stops dead: from here he stands on the hull and goes where it goes, his arms locked round the barrel.
  k.ride(EVEN_CREST)
  k.put(['34.2+', 3], 'catchBoth', 0, 0, 0, 1, 'line', { ...BITES, stretch: 0.94, tremble: 1 })
  k.put(['34.2+', 6], 'catchBoth', 0, 0, 0, 1, 'out', { ...BITES, tremble: 0.6 })
  k.hold(['34.3', -7])
  // He sinks under it, his back bowed; 34.3 his legs drive straight and he heaves: the pivot tears.
  k.put(['34.3', -2], 'catchBoth', 0, 0, 0, 1, 'smooth', { ...BITES, hip: [4, 14], lean: -0.45, hands: [[38, 30, 10], [44, 22, 12]], stretch: 0.9 })
  k.put('34.3', 'heave', 0, 0, 0, 1, 'in', BITES)
  hit('34.3', 'block', evenHull(at('34.3'), PIVOT[0], PIVOT[1], PIVOT[2]))
  // From the frame after, the loose piece is in his fists, held at its middle before his chest. He turns once with it, seen as his figure
  // turning to the other side and back, and on 34.3+ both arms are thrown out after it as it leaves them.
  // The piece keeps the place over the crest it was torn at; where the hull shifts under him after the tear his hands go to the piece.
  const torn = on(['34.3', 1], EVEN_CREST)
  const grips = (f: number, dir: 1 | -1): Partial<StandPose> => {
    const now = evenHull(f, EVEN_CREST[0], EVEN_CREST[1], EVEN_CREST[2]), dx = (dir * (torn[0] - now[0])) / SCALE, dz = (torn[2] - now[2]) / SCALE
    return { ...HELD, hands: [[HELD.hands![0][0] + dx, HELD.hands![0][1] + dz, HELD.hands![0][2]], [HELD.hands![1][0] + dx, HELD.hands![1][1] + dz, HELD.hands![1][2]]] }
  }
  const half = Math.round((at('34.3+') - at('34.3') - TURNS_FROM) / 2)
  k.put(['34.3', CATCHES], 'catchBoth', 0, 0, 0, 1, 'out', grips(fo(['34.3', CATCHES]), 1))
  k.put(['34.3', TURNS_FROM], 'catchBoth', 0, 0, 0, 1, 'line', grips(fo(['34.3', TURNS_FROM]), 1))
  k.put(['34.3', TURNS_FROM + half], 'catchBoth', 0, 0, 0, -1, 'line', grips(fo(['34.3', TURNS_FROM + half]), -1))
  k.put(['34.3+', -1], 'catchBoth', 0, 0, 0, 1, 'line', grips(fo(['34.3+', -1]), 1))
  k.put('34.3+', 'both', 0, 0, 0, 1, 'line', BITES)
  k.held(2)
  // His arms come down after it and he looks after it, on guard by the frame it is through the glass. Then he hops back off the crest, drawn up
  // small in the air, over the helm's rear wall, comes straight down on the deck behind it, sinks a little, and stands up into a narrow guard, fists before his chest, on the bar line of 35.
  k.put(['34.3+', 9], 'hang', 0, 0, 0, 1, 'smooth', BITES)
  k.put(['34.4', 4], 'guard', 0, 0, 0, 1, 'smooth', BITES)
  const above = (when: When): V3 => { const n = fo(when), a = evenHull(n, EVEN_CREST[0], EVEN_CREST[1], EVEN_CREST[2]), b = evenHull(n, DECK[0], DECK[1], DECK[2]); return [a[0] - b[0], a[1] - b[1], a[2] - b[2]] }
  k.ride(DECK)
  const squat = above(['34.4', 6]), hop = above(['34.4', 11])
  k.put(['34.4', 6], 'crouch', squat[0], squat[1], squat[2], 1, 'smooth', BITES)
  k.put(['34.4', 11], 'tuck', 0, 0, hop[2] + 24, 1, 'out', DROPS)
  k.put(['34.4', 17], 'crouch', 0, 0, 0, 1, 'in', LANDS)
  k.put(['34.4', 21], 'crouch', 0, 0, 0, 1, 'out', SINKS_IN)
  k.put('35.1', 'guard', 0, 0, 0, 1, 'smooth', GUARDS)
}

// Up to the bar line of 33 his open hands are free; from it on they are at work, on the sole, on the plate and on the piece, and keep their places.
const FREE_TO = at('33.1')
const LAID: readonly Key[] = lay(evenHull, (k) => bars33and34(k, bars31and32(k, bars29and30(k))), at)
const KEYS: readonly Key[] = LAID.map((key) => ({ ...key, p: kitArms(key.p, key.f < FREE_TO) }))
// The same keys with the slack pulled out of a free arm's hose where it crosses his body (the trial's switch on).
const PULLED_KEYS: readonly Key[] = LAID.map((key) => ({ ...key, p: kitArms(key.p, key.f < FREE_TO, true) }))
// The trial's keys, from the stamp's frame to the beat of 34.1: the stamp's own key, then from the frame after he is in the air, thrown up and
// down the page in one arc over the crater of the third rocket, both shoes off the floor, slower on every frame to the top of it; reared back,
// then drawn up, then reaching down with his shoes. He comes down beyond the crater's far rim in a skid and is down in the same crouch on the beat.
const OVER_KEYS: readonly Key[] = lay(evenHull, (k) => {
  const planted = at('33.4+'), floor = (q: readonly [number, number]): P2 => { const v = evenHull(planted, q[0], q[1], 0); return [v[0], v[1]] }
  const shoved = floor(SHOVED), lands = floor(THROWN_OVER.lands), coils = floor(ROUND[0]!)
  k.put('33.4+', 'guard', shoved[0], shoved[1], 0, 1, 'line', { hip: [MOVES.guard.hip[0] - 2, MOVES.guard.hip[1] + 2], lean: 0.22, hands: [[-10, 50, 6], [14, 56, 8]] })
  for (let j = 1; j <= THROWN_OVER.flies; j++) {
    const u = j / THROWN_OVER.flies, i = Math.max(1, OVER.findIndex((r) => r[0] >= j)), a = OVER[i - 1]!, b = OVER[i]!, t = (j - a[0]) / (b[0] - a[0]), m = (c: number): number => a[c]! + (b[c]! - a[c]!) * t
    k.put(['33.4+', j], 'guard', shoved[0] + (lands[0] - shoved[0]) * u, shoved[1] + (lands[1] - shoved[1]) * u, 4 * THROWN_OVER.high * u * (1 - u), 1, 'line',
      { hip: [m(1), m(2)], lean: m(3), hands: [[m(4), m(5), 6], [m(6), m(7), 8]], feet: [[m(8), m(9)], [m(10), m(11)]], pitch: [m(12), m(13)] })
  }
  k.put('34.1', 'crouch', coils[0], coils[1], 0, 1, 'out', { lean: -0.5 })
}, at).map((key) => ({ ...key, p: kitArms(key.p) }))
// A trial's keys are laid by the same code as the kept ones. What that code notes on its way (the contacts, his blows, the blows he takes, the
// shots) is noted once, by the kept lay: a trial's lay leaves those lists as it found them.
const trialLay = (build: (k: Laid) => void): readonly Key[] => {
  const had = [contacts.length, blows.length, struck.length, shots.length] as const
  const keys = lay(evenHull, build, at)
  contacts.length = had[0]; blows.length = had[1]; struck.length = had[2]; shots.length = had[3]
  return keys
}
// The keys of a trial between two frames on which it has the kept keys' own key (both kept), as they are and with the slack pulled out.
const keysBetween = (keys: readonly Key[], from: number, to: number): readonly [readonly Key[], readonly Key[]] => {
  const own = keys.filter((key) => key.f >= from && key.f <= to)
  return [own.map((key) => ({ ...key, p: kitArms(key.p, key.f < FREE_TO) })), own.map((key) => ({ ...key, p: kitArms(key.p, key.f < FREE_TO, true) }))]
}
/** The frames between which the arc's trial is read (neither is changed by it): the last frame he holds the brow and the first fist's beat. */
export const EVEN_ARC = { from: EVEN_HOLDS.to, to: at('29.3+') } as const
const ARC_KEYS = keysBetween(trialLay((k) => { bars29and30(k, true) }), EVEN_ARC.from, EVEN_ARC.to)
/** The frames between which the trial of the fists from further back is read (neither is changed by it): the first fist's beat and the third's. */
export const EVEN_FISTS = { from: at('29.3+'), to: at('29.4+') } as const
const FISTS_KEYS = keysBetween(trialLay((k) => { bars29and30(k, false, true) }), EVEN_FISTS.from, EVEN_FISTS.to)
/** The frames between which the trial of the leap over the fallen top is read (neither is changed by it): the frame he is up after the third
 *  of the twelve has thrown him, and the frame before the twelfth lands. */
export const EVEN_OVER_TOP = { from: nearest(evenFalls(), NEAR.knock).lands + KNOCKED.up, to: nearest(evenFalls(), NEAR.throws).lands - 1 } as const
const leapKeys = (looks: 0 | 3 | 9): ReturnType<typeof keysBetween> => keysBetween(trialLay((k) => { bars31and32(k, bars29and30(k), looks) }), EVEN_OVER_TOP.from, EVEN_OVER_TOP.to)
const LEAP_KEYS = { 0: leapKeys(0), 3: leapKeys(3), 9: leapKeys(9) } as const
/** The trials that are asked for by name, each off unless asked. `arc`: from the frame after he lets go of the brow to the frame before the
 *  first fist lands he goes over an arc with one top; off, he falls to the first wind-up, slower on every frame. `leap`: on his run of bar 31
 *  he leaps over the fallen top; off, he runs round it on the floor. `fists`: the second and the third fist of bar 29 come from further back,
 *  a key a frame; off, each is drawn back as far as the kept keys have it. `looks` (read where `leap` is on): for how many frames of the run-up he
 *  is turned to look behind him, 3 where it is left out, 9, or 0 for none. */
export interface EvenTrials { arc?: boolean; fists?: boolean; leap?: boolean; looks?: 0 | 3 | 9 }
const NO_TRIALS: EvenTrials = {}
// The keys a trial has for a frame: null where no trial that is on covers it.
const triedAt = (n: number, tried: EvenTrials, pulled: boolean): readonly Key[] | null =>
  tried.arc === true && n > EVEN_ARC.from && n < EVEN_ARC.to ? ARC_KEYS[pulled ? 1 : 0]
    : tried.fists === true && n > EVEN_FISTS.from && n < EVEN_FISTS.to ? FISTS_KEYS[pulled ? 1 : 0]
    : tried.leap === true && n > EVEN_OVER_TOP.from && n < EVEN_OVER_TOP.to ? LEAP_KEYS[tried.looks ?? 3][pulled ? 1 : 0] : null
// A frame between two keys: its arms are held to the same length. `thrown`: the trial's keys are read on the frames they cover. `pulled`:
// the keys with the slack pulled out are read, and the frame's own hose is pulled the same way. `capped` (read where `pulled` is off): the
// frame with no pull, drawn as tight as the frame with the pull is, or as near to it as his other arm bears.
// The fourth frame after 33.4 is the first on which his open hands close toward the crouch. The keys let the hose go slack from that frame; it
// is held pulled one frame more, a little tighter than through the wind-up, and let go on the next: on that frame the hose bows no more than
// on the frames before it. A frame within one of it is mixed toward it.
const CLOSING = { f: fo(['33.4', 4]), pull: 0.6 } as const
const closing = (p: StandPose, n: number): StandPose => {
  const d = n - CLOSING.f
  if (Math.abs(d) >= 1) return p
  return { ...p, taut: Math.max(p.taut ?? 0, d <= 0 ? LIGHT.pull + (CLOSING.pull - LIGHT.pull) * (1 + d) : CLOSING.pull * (1 - d)) }
}
const posedAt = (n: number, thrown = false, pulled = false, capped = false, tried: EvenTrials = NO_TRIALS): StandPose | null => {
  if (capped && !pulled) { const off = posedAt(n, thrown, false, false, tried), full = off ? posedAt(n, thrown, true, false, tried) : null; return off && full ? cappedPull(off, full.taut ?? 0) : off }
  const p = sample(triedAt(n, tried, pulled) ?? (thrown && n >= OVER_KEYS[0]!.f && n <= OVER_KEYS[OVER_KEYS.length - 1]!.f ? OVER_KEYS : pulled ? PULLED_KEYS : KEYS), n, evenHull)
  return p ? closing(kitArms(p, n < FREE_TO, pulled), n) : null
}

// ---- THE STIRS of bars 24 to 26 (a TRIAL behind a switch: the second argument of `heroEvenAt`, `stirs` of the cells' argument) ----
// Off (as it is unless asked), every frame of bars 21 to 28 is the carried keys' frame and nothing here is read. On, three stretches of the plain
// arrow lying pinned at his waking place are keyed anew, and the frames between and after them stay the carried keys':
//   THE TAB, 24.1 to 25.1, one move on each notch of the leg: 24.1 his point jerks past the edge's way and ends on it, flat; 24.2 he pulls for the
//   edge, PULL pixels along his point, and slips back all of it; 24.3 his point lifts off the floor (his plane tips up by TIP), shaking; 24.4 it
//   drops flat in three frames and he lies dead still to the bar line.
//   THE LOOK, 25.3 to 26.1: his point turns flat on the floor by LOOK (135 degrees), back toward the spear's point, over one beat, and is held.
//   THE SHAKE, 26.1 to four frames before 26.3: he trembles across his heading, a pixel either way growing to four and three degrees; over its
//   last frames he swings back onto the edge's way, because the grip of 26.3 is built on that heading and is not changed.
// In place of the crawl of the carried bars 24: his middle never goes further than PULL from his waking place, and he does not lift in the look or the shake (the carried knock of 25.1 and its settling to 25.3 stay as they are).
// The first and last frame of each stretch are the carried keys' own frames, so the track is one.
const LOW = 3 // how high the lying arrow floats, as the carried keys have it
const AWAY = Math.PI * 0.62 // the way his point shows toward the edge and the dark, as the carried keys have it
const PULL = 12 // pixels he gains on 24.2 and loses again
const TIP = 0.12 // how far his plane tips up on 24.3 (0 flat, 1 upright): his point about 20 pixels off the floor (RECKONED, not drawn)
const TIP_SHAKE = 0.012 // the shake of that tip, either way: about 2 pixels at his point
const LOOK = Math.PI * 0.75 // the turn of 25.3, by way of the page's top (the shorter way round), until his point shows back toward the spear's point
const BACK = 14 // the frames over which he swings back onto the edge's way before the grip
const STIRS = [{ from: at('24.1'), to: at('25.1') }, { from: at('25.3'), to: at('26.3') - 4 }] as const
// Where the middle of his feet must be for the MIDDLE of the lying arrow to be on a place of the page (the carried keys' own sum).
const lyingAt = (mx: number, my: number, lean: number): [number, number] => {
  const hip = MOVES.lying.hip
  return [mx - (hip[0] - Math.sin(lean) * 12), my + hip[1] + Math.cos(lean) * 12]
}
const STIR_KEYS: readonly (readonly Key[])[] = STIRS.map((span, which) => {
  const border = (f: number, e: Ease): Key => ({ f, p: heroAt(today(f)!.frame)!.pose, e })
  const laid = lay(evenHull, (k) => {
    const lies = (when: When, mx: number, my: number, lean: number, lift = 0, e: Ease = 'smooth'): void => k.put(when, 'lying', ...lyingAt(mx, my, lean), LOW + lift, 1, e, { lean })
    const W = WAKE
    if (which === 0) {
      lies(['24.1', 4], W.x, W.y, AWAY + 0.4, 5, 'out')
      lies(['24.1', 8], W.x, W.y, AWAY, 0, 'in')
      k.hold('24.2')
      lies(['24.2', 6], W.x - Math.sin(AWAY) * PULL, W.y - Math.cos(AWAY) * PULL, AWAY + 0.1, 2, 'out')
      lies(['24.2', 16], W.x, W.y, AWAY - 0.08, 0, 'in')
      lies(['24.2', 21], W.x, W.y, AWAY, 0, 'smooth')
      k.hold('24.3')
      // His point shakes while it is held up: a degree and a half either way, a new picture on each frame.
      for (let j = 8; fo(['24.3', j]) < at('24.4'); j += 2) lies(['24.3', j], W.x, W.y, AWAY + ((j / 2) % 2 ? -0.027 : 0.027), 0, 'line')
      lies(['24.4', 3], W.x, W.y, AWAY, 0, 'in')
      k.hold(['25.1', -1])
    } else {
      // The turn is laid every fourth frame along one eased curve, so that his middle stays on its place while he turns.
      const beat = at('25.4') - at('25.3')
      for (let j = 4; j < beat; j += 4) { const x = j / beat; lies(['25.3', j], W.x, W.y, AWAY - LOOK * x * x * (3 - 2 * x), 0, 'line') }
      lies('25.4', W.x, W.y, AWAY - LOOK, 0, 'line')
      k.hold('26.1')
      const a = at('26.1'), n = span.to - a
      for (let j = 0; j < n; j += 2) {
        const u = j / n, side = (j / 2) % 2 ? -1 : 1
        const x = unit((j - (n - BACK)) / BACK), lean = AWAY - LOOK * (1 - x * x * (3 - 2 * x)) + side * ((0.75 + 2.25 * u) * Math.PI) / 180
        // Across his heading: his point shows along (-sin, -cos) of his lean on the page.
        lies(['26.1', j], W.x - Math.cos(lean) * side * (1 + 3 * u), W.y + Math.sin(lean) * side * (1 + 3 * u), lean, 0, 'line')
      }
    }
  }, at)
  return [border(span.from, 'hold'), ...laid, border(span.to, 'line')]
})
// How far his plane tips up at a frame of the tab: up over eight frames from 24.3, shaking to 24.4, down in three.
function stirTips(n: number): number {
  const a = at('24.3'), b = at('24.4'), shaking = (f: number): number => TIP + TIP_SHAKE * Math.sin((Math.PI / 2) * (f - a - 8))
  if (n <= a || n >= b + 3) return 0
  if (n < a + 8) return TIP * (1 - (1 - (n - a) / 8) ** 2)
  return n < b ? shaking(n) : shaking(b) * (1 - (n - b) / 3)
}
// His state at a frame with the stirs on: the carried keys' state outside the stretches, the stirred pose inside them.
function stirred(n: number, old: HeroState): HeroState {
  const which = STIRS.findIndex((s) => n >= s.from && n <= s.to)
  const pose = which < 0 ? null : sample(STIR_KEYS[which]!, n, evenHull)
  if (!pose) return old
  const up = which === 0 ? stirTips(n) : 0, m = points(pose).middle
  return { ...old, pose, plain: { x: m[0], y: m[1], high: pose.ground + SCALE * MOVES.lying.hip[1] * Math.sin((up * Math.PI) / 2), point: 90 + (pose.lean * 180) / Math.PI, up }, limbs: 0 }
}

/** The first and the one-past-last scene frame (53-bar cut) these keys answer for: from the bar line of 29 to the bar line of 35. His leap into
 *  the bar line, the frames after 28.4+, is theirs too (`EVEN_LEAP`): it is aimed at the leaned chin, so those frames are no longer the carried ones. */
export const EVEN_SPAN = { from: at('29.1'), to: at('35.1') } as const
/** The last frame of bar 28 the carried keys answer for. */
export const EVEN_LEAP = LEAP

/** His pose and place at a scene frame of the 53-bar cut (fractions allowed): bars 21 to 28 from the carried keys up to his leap of 28.4+, the
 *  leap and bars 29 to 34 from the new ones; null outside them. `thrown` (a trial, off unless asked): the stamp of 33.4+ throws him over the
 *  crater; off, he reels back from it on his shoes. Every frame outside 33.4+ to 34.1 is the same either way. `pulled` (a trial, off unless
 *  asked): the slack is pulled out of the hose of a free arm that crosses his body, in bars 31 and 32; his hands, body and place are the same
 *  either way. `capped` (a trial of its own, off unless asked, read where `pulled` is off): that same pull, taken only as far as his other
 *  arm bears; his hands, body and place are the same again. `tried` (the trials asked for by name, see `EvenTrials`; all off unless asked):
 *  every frame outside a trial's own frames is the same either way. */
export function heroEvenAt(n: number, stirs = false, thrown = false, pulled = false, capped = false, tried: EvenTrials = NO_TRIALS): HeroState | null {
  if (n < at('21.1') || n >= EVEN_SPAN.to) return null
  if (n <= LEAP) {
    const t = today(n), old = t ? heroAt(t.frame) : null
    return stirs && old ? stirred(n, old) : old
  }
  const pose = posedAt(n, thrown, pulled, capped, tried)
  return pose ? { pose, plain: null, limbs: 1, crater: true, wear: 3, lowArm: false, spent: false } : null
}

/** Where he is: the middle of his body on the page and how high it is over the floor. */
export function heroEvenSpot(n: number, stirs = false, thrown = false, tried: EvenTrials = NO_TRIALS): { x: number; y: number; z: number } | null {
  const s = heroEvenAt(n, stirs, thrown, false, false, tried)
  if (!s) return null
  const m = points(s.pose).middle
  return { x: m[0], y: m[1], z: m[2] }
}
/** More points on him: middle, chest, head, guard, feet, hands. */
export const heroEvenPoints = (n: number, thrown = false, tried: EvenTrials = NO_TRIALS): ReturnType<typeof points> | null => { const s = heroEvenAt(n, false, thrown, false, false, tried); return s ? points(s.pose) : null }
/** The rim of a pose's body on the page (x, y, pixels over the floor): the corners of the arrow as it is turned and stretched about its
 *  pivot, in the outline's own order, with `between` more points on each side. His arms, legs and shoes are not in it. */
export function rimOf(p: StandPose, between = 0): V3[] {
  const c = Math.cos(p.lean), z = Math.sin(p.lean)
  const placed = (ox: number, oy: number): V3 => { const dx = (ox - STAND.pivot[0]) * UNIT, dy = (STAND.pivot[1] - oy) * UNIT * p.stretch; return onPage(p, p.hip[0] + dx * c - dy * z, p.hip[1] + dx * z + dy * c) }
  return OUTLINE.flatMap((a, i) => { const b = OUTLINE[(i + 1) % OUTLINE.length]!; return Array.from({ length: between + 1 }, (_, j) => { const u = j / (between + 1); return placed(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u) }) })
}
/** The rim of his body on the page at a frame (see `rimOf`); null where he is not. */
export const heroEvenRim = (n: number, between = 0, thrown = false, tried: EvenTrials = NO_TRIALS): V3[] | null => { const s = heroEvenAt(n, false, thrown, false, false, tried); return s ? rimOf(s.pose, between) : null }
/** A limb of his on the page at a frame: the fist or shoe furthest along the blow, the highest hand, and so on (page x, page y, height). */
export const heroEvenLimb = (n: number, limb: Limb, thrown = false, tried: EvenTrials = NO_TRIALS): V3 | null => { const s = heroEvenAt(n, false, thrown, false, false, tried); return s ? limbOf(s.pose, 1, limb) : null }

/** The ball of his palms in flight at a frame: where it is on the page (x, y, pixels over the floor), how far it has come (0 to 1) and the
 *  frame it lands. It leaves the place between his two palms and lands on the thigh plate on 33.4. Empty on every other frame. */
export function heroEvenShots(n: number): { x: number; y: number; z: number; u: number; lands: number }[] {
  const out: { x: number; y: number; z: number; u: number; lands: number }[] = []
  for (const s of shots) {
    if (n < s.leaves || n > s.lands) continue
    const p = posedAt(s.leaves)
    if (!p) continue
    const from = points(p).guard, u = (n - s.leaves) / (s.lands - s.leaves)
    out.push({ x: from[0] + (s.to[0] - from[0]) * u, y: from[1] + (s.to[1] - from[1]) * u, z: from[2] + (s.to[2] - from[2]) * u, u, lands: s.lands })
  }
  return out
}
/** The light between his palms, 0 to 1: it grows from 33.3 to the frame the ball leaves them and is gone three frames after. */
export function heroEvenGlow(n: number): number {
  const from = at('33.3'), leaves = at('33.4') - SHOT
  return n <= from ? 0 : n <= leaves ? (n - from) / (leaves - from) : unit(1 - (n - leaves) / 3)
}

/** THE LOOSE PIECE: the cannon's numbers by frame once it is torn off, for whoever draws it; null up to the frame of the tear (34.3) and from
 *  the bar line of 35. x, y: page pixels of the piece's middle; z: pixels of that middle over the floor; turn: radians, the way the muzzle
 *  points on the page seen from above, 0 toward page right, a quarter turn toward the page's top; tip: radians the muzzle is lifted above
 *  level, running on round the circle as it goes end over end; roll: radians about its own length; lit: 0 to 1, full on the frame after the
 *  tear, half on the next, out from the third.
 *  In his fists (the frame after the tear to 34.3+) its middle is GRIP before his feet at the height of his hands and goes round him once as he
 *  turns; from 34.3+ it flies in one line at the right glass, about three times the pace it had in the turn, end over end, and its middle is
 *  at the glass on the frame the room breaks it. */
export function evenCannon(n: number): { x: number; y: number; z: number; turn: number; tip: number; roll: number; lit: number } | null {
  const tear = at('34.3'), goes = at('34.3+'), from = tear + TURNS_FROM
  if (n <= tear || n >= at('35.1')) return null
  const held = (f: number): V3 => {
    const seat = evenHull(tear + 1, EVEN_CREST[0], EVEN_CREST[1], EVEN_CREST[2]), round = 2 * Math.PI * unit((f - from) / (goes - from))
    return [seat[0] + GRIP * Math.cos(round), seat[1] - GRIP * Math.sin(round), seat[2] + ((HELD.hands![0][1] + HELD.hands![1][1]) / 2) * SCALE]
  }
  const b = evenBarrel(tear), lifted = b ? Math.atan2(b.mouth[2] - b.pivot[2], Math.hypot(b.mouth[0] - b.pivot[0], b.mouth[1] - b.pivot[1])) : 0
  if (n <= goes) {
    const round = 2 * Math.PI * unit((n - from) / (goes - from)), h = held(n)
    return { x: h[0], y: h[1], z: h[2], turn: Math.PI + round, tip: lifted * (1 - unit((n - tear) / (CATCHES + 3))), roll: 0, lit: unit(1 - (n - tear - 1) / 2) }
  }
  // one even pace from his hands, such that its middle is at the glass on the frame the glass breaks and on no frame before
  const h = held(goes), way: V3 = [GLASS[0] - h[0], GLASS[1] - h[1], GLASS[2] - h[2]], l = Math.hypot(way[0], way[1], way[2]), pace = l / (at('34.4') + GLASS_ON - goes), d = pace * (n - goes)
  return { x: h[0] + (way[0] / l) * d, y: h[1] + (way[1] / l) * d, z: h[2] + (way[2] / l) * d, turn: 3 * Math.PI, tip: TUMBLE * (n - goes), roll: 0, lit: 0 }
}

/** Every blow he lands in bars 29 and 30, by its place of the clock (frames of the 53-bar cut): for whoever draws a flash there. */
export const EVEN_CONTACTS: readonly Contact[] = contacts
/** Where and when the thrown piece is at the right glass: the floor point, its height there, and the frame (of the 53-bar cut). For whoever
 *  breaks the pane or frames it: the pane should be whole on the frame before and broken on this one. */
export const EVEN_GLASS: { readonly page: readonly [number, number]; readonly up: number; readonly frame: number } = { page: [GLASS[0], GLASS[1]], up: GLASS[2], frame: at('34.4') + GLASS_ON }
/** The blows HE lands, each with the limb that lands and the point of the machine it lands on (the machine's own measures). */
export const EVEN_BLOWS: readonly { at: string; limb: Limb; point: readonly [number, number, number] }[] = blows
/** What strikes HIM in bars 31 and 32 and what he breaks with his body, by its place of the clock (frames of the 53-bar cut): the rocket on his
 *  forearms, the pillar he goes through, the sole on his back. For whoever draws a flash, a burst or a break there. */
export const EVEN_TAKEN: readonly { at: string; frame: number; by: 'rocket' | 'pillar' | 'sole' | 'barrel'; x: number; y: number; z: number }[] = struck

// ---- for the thin cells ----
interface State { limbs?: number; fist?: number; wear?: number; leftArmLow?: boolean; spent?: boolean }
interface Body {
  heroShape?: (pose: StandPose, state: State, out: DrawList) => void
  heroPlain?: (x: number, y: number, high: number, point: number, up: number) => StandPose
  heroCrater?: (frames: number, out: DrawList) => void
}
// His body is acting's kit, found by its place as the old cells find it: without that file this draws nothing and still says where he is.
const BODY_KIT = Object.values(import.meta.glob<Body>('./hero.ts', { eager: true }))[0] ?? {}

/** The hero layer of a frame of bars 21 to 34 of the 53-bar cut: `a.n` is the acted frame of that cut. `a.thrown`, `a.pulled` and `a.capped` are the
 *  three trials' switches of `heroEvenAt`, and `a.arc`, `a.fists`, `a.leap` and `a.looks` are the trials of those names (see `EvenTrials`); left out, all are off. */
export function drawHeroEven(a: { n: number; stirs?: boolean; thrown?: boolean; pulled?: boolean; capped?: boolean; arc?: boolean; fists?: boolean; leap?: boolean; looks?: 0 | 3 | 9 }, out: DrawList): void {
  if (a.n <= LEAP) {
    const t = today(a.n)
    if (!t || a.n < at('21.1')) return
    const s = a.stirs && STIRS.some((w) => a.n >= w.from && a.n <= w.to) ? heroEvenAt(a.n, true) : null
    // Off, or outside the stirs' stretches: the carried cell's own call, as before.
    if (!s?.plain || !BODY_KIT.heroPlain || !BODY_KIT.heroShape) { drawHero({ ...a, n: t.frame } as At, out); return }
    // Inside them he is drawn as the carried cell draws the plain arrow: acting's lying arrow at his place, turn and tip, his length inside the range.
    const lain = BODY_KIT.heroPlain(s.plain.x, s.plain.y, s.plain.high, s.plain.point, s.plain.up)
    BODY_KIT.heroShape({ ...lain, stretch: Math.min(LENGTH.most, Math.max(LENGTH.least, lain.stretch * s.pose.stretch)) }, { limbs: 0, fist: 1, wear: s.wear, leftArmLow: s.lowArm, spent: s.spent }, out)
    return
  }
  const s = heroEvenAt(a.n, false, a.thrown === true, a.pulled === true, a.capped === true, { arc: a.arc === true, fists: a.fists === true, leap: a.leap === true, looks: a.looks })
  if (!s) return
  // The crater of his power-up has been under his waking place since 27.3+ (the carried bars' 23.3+).
  BODY_KIT.heroCrater?.(a.n - at('27.3+'), out)
  if (!BODY_KIT.heroShape) return
  // His size is the kit's to set: the pose goes over without it.
  const { scale: _size, ...own } = s.pose
  BODY_KIT.heroShape(own as StandPose, { limbs: 1, fist: 1, wear: s.wear, leftArmLow: s.lowArm, spent: s.spent }, out)
}
/** Where he is in a frame of bars 21 to 34 of the 53-bar cut. */
export const spotHeroEven = (a: { n: number; stirs?: boolean; thrown?: boolean; arc?: boolean; fists?: boolean; leap?: boolean; looks?: 0 | 3 | 9 }): { x: number; y: number; z: number } | null => heroEvenSpot(a.n, a.stirs, a.thrown === true, { arc: a.arc === true, fists: a.fists === true, leap: a.leap === true, looks: a.looks })
