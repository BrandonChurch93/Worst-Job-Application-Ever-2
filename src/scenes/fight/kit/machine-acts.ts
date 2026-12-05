import * as THREE from 'three'
import { BRACE, ROAR, SLAMS, STAB, SWIPE, bossStandAt, headingAt, pinnedAt } from '../../../boss/film/act'
import { SLAM } from '../../../boss/film/breaks'
import { capNow, capSet } from '../../../boss/film/cap'
import { CUE, filmFrameNow, setFilmFrame } from '../../../boss/film/cues'
import { setFightClock } from '../../../boss/fight/score'
import { railKey, railNow } from '../../../boss/look1/draw'
import { bossRim, lookKit } from '../../../boss/look1/kit'
import { BTN, HULL as SHELL } from '../../../boss/look1/numbers'
import { GONE, THROW, struck } from '../../../boss/look1/pose'
import { BIG } from '../../../boss/tune'
import type { ViewBig, ViewGun } from '../../../boss/view'
import type { Emitter, PartMaker, RealContext } from '../../../real/types'
import type { DrawList, Shape } from '../../../stage/types'
import { FIGHT_ON, fightOwn } from '../../../film-clock'
import { GRID, STOPS, acted, at, beatAt, ramp, trackSecondsAt } from '../clock'
import { spanAt, type At, type Draw, type Spot, type Where } from '../contract'
import { BORROWED, machineDraw, viewOf, type Machine } from './machine-stand'
import { CALM, bareAt, type MachineStates } from './machine-states'

// The machine's acts by name over a place (the boss helper's file). An act borrows the old body's move by a frame of the old film, read from the old
// film's own tables; where that frame is pinned to an old place, the whole body is carried to the place of the table of record. On a borrowed frame
// of the old fight everything of the old look but the body itself is hidden for that frame: the old floor marks, pits and fire lie at old places.
// Where the old frame turns the body by its own heading (the old strafe to the old crawl), the body is turned back about its own place.
export const LEFT = Math.PI
export const HULL = { z: 57, eye: { fore: 154, z: 230 }, button: { z: 133 }, bores: { fore: 120, z: 91, side: 28 }, foot: { fore: 161, side: 143 }, cannon: { back: 203, z: 105 }, spear: 271 } as const
const clamp = (u: number): number => Math.min(1, Math.max(0, u))
export const mix = (a: number, b: number, u: number): number => a + (b - a) * clamp(u)
export const ease = (u: number): number => { const k = clamp(u); return k * k * (3 - 2 * k) }

const SLAM_FROM = CUE.SLAM + SLAM.rear - SLAMS.strike - SLAMS.held - SLAMS.rise
const SLAM_TOP = SLAM_FROM + SLAMS.rise
const SLAM_HIT = CUE.SLAM + SLAM.rear
const SLAM_END = SLAM_HIT + SLAMS.settle
const SWIPE_HIT = (SWIPE.cut[0] + SWIPE.cut[1]) / 2
const ROAR_END = CUE.STAGE2 + ROAR.in + ROAR.held + ROAR.out
const RECOIL_TOP = CUE.POWERUP + BRACE.kick
const RECOIL_END = CUE.ROUND2

export const OLD = {
  calm: BORROWED.calm,
  rear: (u: number): number => mix(SLAM_FROM, SLAM_TOP, u),
  slam: (u: number): number => mix(SLAM_TOP + SLAMS.held, SLAM_END, u),
  recoil: (u: number): number => (u < 0.5 ? mix(CUE.POWERUP, RECOIL_TOP, u * 2) : mix(RECOIL_END - BRACE.out, RECOIL_END, u * 2 - 1)),
  spear: (u: number): number => mix(STAB.from, STAB.down, u),
  swipe: (u: number): number => mix(SWIPE.from, SWIPE.down, u),
  roar: (u: number): number => mix(CUE.STAGE2, ROAR_END, u),
  fall: (u: number): number => mix(CUE.FALL, CUE.DOWN, u)
} as const

// The slam's foot falls from this height over the floor in the strike's frames, by a square law (read off the old body, frame by frame).
export const SLAM_FOOT = { top: 115 } as const
const strike = (n: number, beat: string, from: number, hit: number, end: number): number | null => {
  const f = hit + n - at(beat)
  return f >= from && f <= end ? f : null
}
// The old frame of a blow whose hit falls on a beat of the cut, or null while the blow is not on.
export const HIT = {
  slam: (n: number, beat: string): number | null => strike(n, beat, SLAM_FROM, SLAM_HIT, SLAM_END),
  swipe: (n: number, beat: string): number | null => strike(n, beat, SWIPE.from, SWIPE_HIT, SWIPE.down),
  spear: (n: number, beat: string): number | null => strike(n, beat, STAB.from, STAB.lands, STAB.down),
  // The old frame of the slam on which the falling foot is `high` pixels over the floor: the foot held on a thing that lifts it.
  lifted: (high: number): number => SLAM_HIT - SLAMS.strike * (1 - Math.sqrt(1 - clamp(high / SLAM_FOOT.top))),
  recoil: (n: number, beat: string): number | null => { const k = n - at(beat); return k < 0 || k > BRACE.kick + BRACE.out ? null : k <= BRACE.kick ? CUE.POWERUP + k : RECOIL_END - BRACE.out + k - BRACE.kick }
} as const
export const first = (...frames: (number | null)[]): number => frames.find((f) => f !== null) ?? OLD.calm
// Of blows written in the order they come: the latest that is on, so a blow a beat after another is seen from its own rise.
export const last = (...frames: (number | null)[]): number => first(...frames.reverse())
// Risen and held from one beat, brought down so that the feet land on another.
export const rearThenSlam = (n: number, up: string, land: string): number | null => {
  if (n < at(up) || n > at(land) + SLAMS.settle) return null
  const down = HIT.slam(n, land)
  return down !== null && down >= SLAM_TOP + SLAMS.held ? down : Math.min(SLAM_TOP + SLAMS.held, SLAM_FROM + n - at(up))
}
// The foot is on the floor until the beat `up`, rises from it and is at its top `hangs` frames before it falls; the fall is the old one, its hit on the beat.
export const risenThenSlam = (n: number, up: string, hangs: number, land: string): number | null => {
  const a = at(up), hit = at(land), falls = hit - SLAMS.strike, top = falls - hangs + 1
  if (n < a || n > hit + SLAMS.settle) return null
  return n >= falls ? SLAM_HIT + n - hit : mix(SLAM_FROM, SLAM_TOP, clamp((n - a) / (top - a)))
}
// Wound and held from one beat, cut so that its hit falls on another: the leg is seen drawn back and waiting.
export const woundThenSwipe = (n: number, up: string, cut: string): number | null => {
  if (n < at(up) || n > at(cut) + SWIPE.down - SWIPE_HIT) return null
  const down = HIT.swipe(n, cut)
  return down !== null && down >= SWIPE.wound ? down : Math.min(SWIPE.wound, SWIPE.from + n - at(up))
}
// Wound in notches, each drawn within `over` frames of its beat and held, then cut so that its hit falls on another beat.
export const notchedThenSwipe = (n: number, notches: readonly string[], over: number, cut: string): number | null => {
  if (notches.length === 0 || n < at(notches[0]!) || n > at(cut) + SWIPE.down - SWIPE_HIT) return null
  const down = HIT.swipe(n, cut)
  if (down !== null && down >= SWIPE.wound) return down
  let drawn = 0
  for (const b of notches) drawn += ease((n - at(b) + 1) / over) / notches.length
  return mix(SWIPE.from, SWIPE.wound, drawn)
}
export const SPEAR = { from: STAB.from, wound: STAB.wound, lands: STAB.lands, held: STAB.held, down: STAB.down } as const

export type Way = readonly (readonly [string, number, number])[]
// The place on a way of beats: straight from each place to the next, and how far it has come along it.
export function along(n: number, way: Way): { x: number; y: number; walked: number; vx: number; vy: number } {
  let x = way[0]![1], y = way[0]![2], walked = 0, vx = 0, vy = 0
  for (let i = 1; i < way.length; i++) {
    const a = way[i - 1]!, b = way[i]!, fa = at(a[0]), fb = at(b[0])
    const u = fb <= fa ? (n >= fa ? 1 : 0) : clamp((n - fa) / (fb - fa))
    const len = Math.hypot(b[1] - a[1], b[2] - a[2])
    if (u > 0) { x = mix(a[1], b[1], u); y = mix(a[2], b[2], u); walked += len * u }
    if (u > 0 && u < 1 && fb > fa) { vx = ((b[1] - a[1]) / (fb - fa)) * GRID.fps; vy = ((b[2] - a[2]) / (fb - fa)) * GRID.fps }
  }
  return { x, y, walked, vx, vy }
}

export interface Stance {
  x: number
  y: number
  heading: number
  walked?: number
  vx?: number
  vy?: number
  old?: number
  turret?: number
  stage?: 0 | 1 | 2
  him?: { x: number; y: number }
  guns?: readonly [ViewGun, ViewGun]
  big?: ViewBig | null
  states?: Partial<MachineStates>
  hidden?: boolean
  gone?: number
  after?: number
  cap?: { x: number; y: number; z: number; roll?: number; pitch?: number; turn?: number }
  shed?: { since: number; to: Spot }
  calm?: number
  leads?: number
  blast?: { x: number; y: number }
  torn?: { by: Spot; spin: number; size?: number; gone?: boolean }
  glare?: number
  glareAs?: number
  drop?: number
  rides?: number
  shove?: { x: number; y: number }
  lit?: number
  whole?: number
  wounds?: number
  claw?: { foot: string; size: readonly [number, number, number] }
  grinds?: { foot: string; turn: number }
  // What the machine has lost, said by the cell as numbers. When given, nothing is read off the frame handed in: the look's own time is `frame`
  // (the frame handed in when left out), the knee plate is on the leg (`shed` null) or thrown, the cannon's carriage is on or gone (`torn` stands
  // as it is), the turret is shut or not, and the cap is bare by `bare`. Not given: every cell as before.
  state?: { frame?: number; shed: { since: number; to: Spot } | null; carriage: boolean; shut: boolean; bare: number }
}

const TIME = 60
export const secondsOf = (n: number): number => TIME + n / GRID.fps
// A point by how far it lies ahead of the hull's middle, to its left as it faces, and over the floor.
export const pointOf = (s: { x: number; y: number; heading: number }, fore: number, left: number, z: number): Spot => {
  const c = Math.cos(s.heading), k = Math.sin(s.heading)
  return { x: s.x + c * fore + k * left, y: s.y + k * fore - c * left, z }
}
export interface Stand { x: number; y: number; heading: number }
// The places of its parts on a stand, for the other layers: page pixels and pixels over the floor. `left` is 1 for the foreleg on its left as it faces, -1 for the other.
export const PLACES = {
  middle: (s: Stand): Spot => pointOf(s, 0, 0, HULL.z),
  eye: (s: Stand): Spot => pointOf(s, HULL.eye.fore, 0, HULL.eye.z),
  button: (s: Stand): Spot => pointOf(s, 0, 0, HULL.button.z),
  bores: (s: Stand): Spot[] => [-1, 0, 1].map((k) => pointOf(s, HULL.bores.fore, k * HULL.bores.side, HULL.bores.z)),
  forefoot: (s: Stand, left: 1 | -1): Spot => pointOf(s, HULL.foot.fore, left * HULL.foot.side, 0),
  spear: (s: Stand): Spot => pointOf(s, HULL.spear, 0, 0),
  pivot: (s: Stand): Spot => pointOf(s, -HULL.cannon.back, 0, HULL.cannon.z)
} as const
// THE TABLE OF RECORD (machine-places-v4.md): where its middle stands on each beat, one way for the whole fight, so each border is one place.
export const WAY: Way = [
  ['9.1', 1150, 560], ['15.3', 1150, 560], ['15.4', 1040, 565], ['16.4', 1040, 565], ['17.1', 916, 556],
  ['18.2', 916, 556], ['18.3', 792, 547], ['18.4', 668, 538], ['19.1', 545, 529], ['23.3+', 545, 529], ['23.4', 700, 535],
  ['26.3', 700, 535], ['26.3+', 750, 537], ['26.4', 750, 537], ['26.4+', 800, 540], ['31.3', 800, 540], ['31.4', 1040, 550],
  ['35.4', 1040, 550], ['36.1', 1000, 565], ['36.2', 1060, 570], ['36.3', 1120, 575], ['36.4', 1215, 585],
  ['40.3', 1215, 585], ['40.4', 1420, 580], ['41.1+', 1420, 580], ['41.3', 1110, 617],
  ['42.2', 1110, 617], ['42.3', 1090, 621], ['42.4', 1070, 625],
  ['49.4', 1070, 625], ['50.1', 1020, 635], ['50.2', 1020, 635], ['50.3', 970, 645], ['50.4', 920, 655], ['50.4+', 870, 665],
  ['52.1', 870, 665], ['52.4', 1700, 501], ['53.1', 1740, 493], ['53.2', 1770, 487], ['53.3', 1790, 483], ['54.1', 1800, 481]
]
// The foot of the swept beam: the horseshoe of the old channel from its left end to its right (five beats, on the fixed channel).
export const SWEPT: Way = [['13.2', 601, 149], ['13.2+', 601, 149], ['13.3', 432, 283], ['13.4', 382, 679], ['14.1', 824, 1037], ['14.2', 1390, 959], ['14.2+', 1525, 699], ['14.3', 1523, 376]]
// The two left pillars the beams of 37.1 and 37.2 cut (the choreography's ledger): the hull turns onto each beam's line on its hit.
export const PILLARS = { far: { x: 185, y: 372 }, near: { x: 563, y: 925 } } as const
const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a))
const onto = (beat: string, p: { x: number; y: number }): number => { const w = along(at(beat), WAY); return wrap(Math.atan2(p.y - w.y, p.x - w.x) - LEFT) }
const round = (a: number): number => (a < -Math.PI / 2 ? a + 2 * Math.PI : a)
export const wayAt = (n: number): ReturnType<typeof along> => along(n, WAY)
export const sweptAt = (n: number): { x: number; y: number } => along(n, SWEPT)
// WHERE IT STANDS AND FACES BY THE TABLE on an acted frame. It reads nobody: the hero's keys may ask it while they are laid.
// The lean of a blow (`aimed`) is not in it: that reads him, and is on only while a blow of the machine's is on.
export const standAt = (n: number): Stand => {
  const p = wayAt(n), to = sweptAt(n)
  const sweep = (round(Math.atan2(to.y - p.y, to.x - p.x)) - LEFT) * ease(ramp(n, '13.1', '13.2')) * (1 - ease(ramp(n, '15.2+', '15.4')))
  const frenzy = onto('37.1', PILLARS.far) * ease(ramp(n, '36.4+', '37.1')) * (1 - ease(ramp(n, '37.1+', '37.2'))) + onto('37.2', PILLARS.near) * ease(ramp(n, '37.1+', '37.2')) * (1 - ease(ramp(n, '37.2+', '37.3')))
  return { x: p.x, y: p.y, heading: LEFT + sweep + frenzy }
}

// What a cell is asked with, for an acted frame: the hero's `spot` is asked with it.
export const atFor = (n: number): At => {
  const s = spanAt(n), b = beatAt(n)
  return { n, scene: n, seq: s.id, local: n - s.first, frames: s.frames, u: clamp((n - s.first) / s.frames), bar: b.bar, beat: b.beat, seconds: trackSecondsAt(n) }
}
export type Him = (n: number) => Spot | null
// Where he is, read from the hero cell beside a machine cell; null where that cell gives no place.
export const whereOf = (cell: unknown): Him => (n) => (cell as { spot?: Where }).spot?.(atFor(n)) ?? null

// A BLOW OF THE MACHINE'S READS WHERE HE IS. Where each blow lands by the hull's own measures (pixels ahead of the middle, to its left), from the old
// film's own tables; the frames it takes before and after its hit; how far the body may turn and lean to bring the blow onto him.
const local = (frame: number, p: readonly number[]): { fore: number; left: number } => {
  const s = bossStandAt(frame), dx = p[0]! - s.x, dy = p[1]! - s.y, c = Math.cos(s.heading), k = Math.sin(s.heading)
  return { fore: c * dx + k * dy, left: k * dx - c * dy }
}
const CUT = { a: local(SWIPE.cut[0], SWIPE.a), b: local(SWIPE.cut[1], SWIPE.b) }
export const LANDS = {
  swipe: { fore: (CUT.a.fore + CUT.b.fore) / 2, left: (CUT.a.left + CUT.b.left) / 2, before: SWIPE_HIT - SWIPE.from, after: SWIPE.down - SWIPE_HIT },
  spear: { ...local(STAB.lands, STAB.point), before: STAB.lands - STAB.from, after: STAB.down - STAB.lands },
  slam: { fore: HULL.foot.fore, left: -HULL.foot.side, before: SLAM_HIT - SLAM_FROM, after: SLAM_END - SLAM_HIT }
} as const
export const REACH = { commit: 6, turn: (70 * Math.PI) / 180, lean: 150, back: 120 } as const
// A blow: its kind, the beat its hit falls on, the beat it rises on where it is held up first, the beat it stays down to where it stays down.
export type Blow = readonly [kind: keyof typeof LANDS, hit: string, from?: string, until?: string]
export interface Aim { dx: number; dy: number; turn: number; on: number; blow: Blow | null; lands: { x: number; y: number } | null; him: { x: number; y: number } | null; miss: number | null }
// The lean of the frame: the body turns and leans from its stand of the table so that the blow lands where he was six frames before the hit.
// A blow he has left by then lands where he stood; a blow that takes him lands on him. Null places (no hero cell yet): no lean.
// `lands`, `him` and `miss` are of the blow that is most on: the wreck's marks of a blow may read `lands`.
export function aimed(n: number, blows: readonly Blow[], him: Him): Aim {
  const sum: Aim = { dx: 0, dy: 0, turn: 0, on: 0, blow: null, lands: null, him: null, miss: null }
  for (const b of blows) {
    const L = LANDS[b[0]], hit = at(b[1]), before = b[2] ? hit - at(b[2]) : L.before, k = n - hit, out = b[3] ? n - at(b[3]) : k
    if (k < -before || out > L.after) continue
    const h = him(hit - REACH.commit)
    if (!h) continue
    const s = standAt(hit), side = b[0] === 'slam' ? (Math.sin(s.heading) * (h.x - s.x) - Math.cos(s.heading) * (h.y - s.y) >= 0 ? 1 : -1) : 1
    const fore = L.fore, left = L.left * side
    const want = Math.atan2(h.y - s.y, h.x - s.x), far = Math.hypot(h.x - s.x, h.y - s.y), r = Math.hypot(fore, left)
    const turn = Math.max(-REACH.turn, Math.min(REACH.turn, wrap(want - Math.atan2(-left, fore) - s.heading)))
    const lean = Math.max(-REACH.back, Math.min(REACH.lean, far - r))
    const dx = Math.cos(want) * lean, dy = Math.sin(want) * lean
    const lands = pointOf({ x: s.x + dx, y: s.y + dy, heading: s.heading + turn }, fore, left, 0)
    const on = k < 0 ? ease((k + before) / Math.max(1, before - REACH.commit)) : 1 - ease(Math.max(0, out) / L.after)
    sum.dx += dx * on
    sum.dy += dy * on
    sum.turn += turn * on
    if (on >= sum.on) { sum.on = on; sum.blow = b; sum.lands = { x: lands.x, y: lands.y }; sum.him = { x: h.x, y: h.y }; sum.miss = Math.hypot(lands.x - h.x, lands.y - h.y) }
  }
  return sum
}
// The stance of a frame by the table, leaned into the blow that is on; and the place its eye, its turret and its guns turn to: him, where the hero cell gives him.
export const leaned = (n: number, blows: readonly Blow[], him: Him, rest?: { x: number; y: number }): Pick<Stance, 'x' | 'y' | 'heading' | 'walked' | 'vx' | 'vy' | 'him'> => {
  const p = wayAt(n), s = standAt(n), a = aimed(n, blows, him), h = him(n)
  return { x: s.x + a.dx, y: s.y + a.dy, heading: s.heading + a.turn, walked: p.walked, vx: p.vx, vy: p.vy, him: h ? { x: h.x, y: h.y } : rest }
}
// A step back from him: the stance moved `far` pixels straight away from him, its legs walking the way.
export const backed = <S extends Pick<Stance, 'x' | 'y' | 'walked' | 'him'>>(p: S, far: number): S => {
  if (!p.him || far === 0) return p
  const dx = p.x - p.him.x, dy = p.y - p.him.y, d = Math.hypot(dx, dy) || 1
  return { ...p, x: p.x + (dx / d) * far, y: p.y + (dy / d) * far, walked: (p.walked ?? 0) + far }
}
// Where the striking foot's middle is on the frame it meets him, by the hull's own measures and over the floor (read off the posed figure, frame by
// frame): the slam's foot on its last frame in the air, by its underside, the frame before it is on the floor; the swipe's foot on the frame of its cut.
export const MEETS = { slam: { fore: 178, left: -154, high: 95 }, swipe: { fore: 273, left: 34, high: 162 } } as const
export interface Meets { fore: number; left: number }
// The stand from which a point of the hull lies over a place, the hull facing `heading`.
export const standOn = (on: Meets, he: { x: number; y: number }, heading: number): Stand => {
  const p = pointOf({ x: 0, y: 0, heading }, on.fore, on.left, 0)
  return { x: he.x - p.x, y: he.y - p.y, heading }
}
// The heading on which the swipe's foot, which crosses the hull's front toward its right, moves from one place at another: what it meets is thrown that way.
export const throwsTo = (he: { x: number; y: number }, toward: { x: number; y: number }): number => wrap(Math.atan2(toward.y - he.y, toward.x - he.x) - Math.PI / 2)
// The heading on which a point of the hull lies on the line from a stand to a place: the least way to bring that point over the place.
export const turnedOnto = (on: Meets, from: { x: number; y: number }, he: { x: number; y: number }): number => wrap(Math.atan2(he.y - from.y, he.x - from.x) - Math.atan2(-on.left, on.fore))
// A share of the way to another stand: the stance moved and turned toward it, its legs walking the way.
export const moved = <S extends Pick<Stance, 'x' | 'y' | 'heading' | 'walked'>>(p: S, to: Stand, share: number): S =>
  share === 0 ? p : { ...p, x: mix(p.x, to.x, share), y: mix(p.y, to.y, share), heading: p.heading + wrap(to.heading - p.heading) * share, walked: (p.walked ?? 0) + Math.hypot(to.x - p.x, to.y - p.y) * share }
// How far of a step back the frame is: out in `out` frames from a beat, held, and home between two later beats.
export const stepped = (n: number, on: string, out: number, home?: readonly [string, string]): number => {
  const k = n - at(on)
  if (k < 0) return 0
  const back = home ? clamp((n - at(home[0])) / Math.max(1, at(home[1]) - at(home[0]))) : 0
  return ease(Math.min(1, k / out)) * (1 - ease(back))
}
// The three bores at their brightest, from the third one's lighting to the last shot.
export const BORES = { full: 1.8 } as const
// The swept beam is the old body's own blast. It is asked half way through the time the blast stands and at its own width:
// the old code then draws its glare at the mouth four tenths as large and the bar six tenths as wide, so the bar is seen to its foot.
const BLAST = { wide: BIG.wide, age: BIG.beam / 2 } as const
export const beam = (n: number, s: { x: number; y: number; heading: number }, to: { x: number; y: number }, lit = true): ViewBig => {
  const from = pointOf(s, 0, 0, 0)
  return { tell: 1, aim: Math.atan2(to.y - from.y, to.x - from.x), firedAt: lit ? secondsOf(n) - BLAST.age : null, x0: from.x, y0: from.y, x1: to.x, y1: to.y, width: BLAST.wide }
}
const EVERY = 7
export const burst = (n: number, from: string, until: string, aim: number): [ViewGun, ViewGun] => {
  const a = at(from), b = at(until)
  const gun = (i: number): ViewGun => {
    const k = Math.floor((Math.min(n, b) - a - i * EVERY) / (2 * EVERY))
    return { aim, tell: n >= a - EVERY && n < b ? 1 : 0, firedAt: n < a || k < 0 ? null : secondsOf(a + i * EVERY + k * 2 * EVERY) }
  }
  return [gun(0), gun(1)]
}

// The turret stands as the stance's own number says on every frame, whatever the borrowed frame of the old film shows (boss-look's keep and put).
// The cannon is torn off on the fourth sixteenth of 32.4 and is on no later picture.
export const shornAt = (): number => Math.round((at('32.4+') + at('33.1')) / 2)
const carriages = new WeakMap<Machine, THREE.Object3D | null>()
const carriageOf = (m: Machine): THREE.Object3D | null => {
  if (!carriages.has(m)) {
    const body = m.look.object.getObjectByName('boss-button')?.parent
    carriages.set(m, body?.children.find((c) => c.type === 'Group' && c.children.length === 1 && c.children[0]!.type === 'Group' && c.children[0]!.rotation.order === 'ZYX') ?? null)
  }
  return carriages.get(m) ?? null
}

// The bare button alone is carried off its seat by a way in page pixels (x, y) and pixels over the floor (z), rolled, pitched and turned as it flies
// (radians): what is left of the body stays where it fell.
// The floor's glow round the cap is told the cap's new place and the old body's own glow under it, drawn low at its place, goes with it: none is left at the seat.
const CAP = 'boss-button'
const SEAT = new THREE.Vector3(), GONE_TO = new THREE.Vector3(), BACK_IN = new THREE.Matrix4()
const GLOW_AT = { near: 0.5 } as const
const glows = new WeakMap<Machine, THREE.InstancedMesh[]>()
const glowsOf = (m: Machine): THREE.InstancedMesh[] => {
  if (!glows.has(m)) {
    const found: THREE.InstancedMesh[] = []
    m.look.object.traverse((o) => { const g = o as THREE.InstancedMesh; if (g.isInstancedMesh && g.geometry.type === 'PlaneGeometry' && (g.material as THREE.Material).blending === THREE.AdditiveBlending) found.push(g) })
    glows.set(m, found)
  }
  return glows.get(m)!
}
const caps = new WeakMap<Machine, THREE.Object3D | null>()
const capOf = (m: Machine): THREE.Object3D | null => {
  if (!caps.has(m)) caps.set(m, m.look.object.getObjectByName(CAP) ?? null)
  return caps.get(m) ?? null
}
const level = (m: Machine): void => { const cap = capOf(m); if (cap) { cap.rotation.x = 0; cap.rotation.y = 0 } }
const carry = (m: Machine, by: { x: number; y: number; z: number; roll?: number; pitch?: number; turn?: number }, at: { x: number; y: number }, gone: number, after: number): void => {
  const cap = capOf(m), body = cap?.parent, room = m.group.parent
  if (!cap || !body) return
  body.updateWorldMatrix(true, false)
  BACK_IN.copy(body.matrixWorld).invert()
  SEAT.set(0, 0, 0)
  GONE_TO.set(by.x, -by.y, by.z)
  if (room) { SEAT.applyMatrix4(room.matrixWorld); GONE_TO.applyMatrix4(room.matrixWorld) }
  cap.position.add(GONE_TO.applyMatrix4(BACK_IN).sub(SEAT.applyMatrix4(BACK_IN)))
  cap.rotation.x = by.roll ?? 0
  cap.rotation.y = by.pitch ?? 0
  cap.rotation.z += by.turn ?? 0
  if (capNow.on.value > 0) capSet(cap, BTN.w, BTN.h, BTN.r, BTN.tall, gone > 0, gone < 1 ? 0 : after)
  for (const g of glowsOf(m)) {
    g.updateWorldMatrix(true, false)
    BACK_IN.copy(g.matrixWorld).invert()
    SEAT.set(0, 0, 0)
    GONE_TO.set(by.x, -by.y, 0)
    if (room) { SEAT.applyMatrix4(room.matrixWorld); GONE_TO.applyMatrix4(room.matrixWorld) }
    GONE_TO.applyMatrix4(BACK_IN).sub(SEAT.applyMatrix4(BACK_IN))
    const e = g.instanceMatrix.array
    for (let i = 0; i < g.count; i++) {
      const k = i * 16
      if (Math.abs(e[k + 12]! - at.x) > GLOW_AT.near || Math.abs(e[k + 13]! - at.y) > GLOW_AT.near || e[k + 14]! >= BTN.tall) continue
      e[k + 12] = e[k + 12]! + GONE_TO.x
      e[k + 13] = e[k + 13]! + GONE_TO.y
      g.instanceMatrix.needsUpdate = true
    }
  }
}

// With the old film's long fight on, the old body adds that fight's own answers (a place, a turn, feet) to every old frame past the old round two. A borrowed
// frame is posed with that fight's clock held before the fight, so the old move plays plain on the stand of the table, and the clock is put back.
// The old lamps read the same clock at three frames: the frame posed, the third hit and the fall. The third hit stands one frame after the held clock
// and the fall far enough beyond it, so a move borrowed from the old film's last third burns its lamps and its eye whole, not as a dying machine's.
const BEFORE_FIGHT = (file: number): number => (file === CUE.HIT3 ? 1 : file === CUE.FALL ? CUE.FALL - CUE.VOLLEY + 2 : 0)
// The acted frame on which a frame's shutter opens. With the switch on the machine stands there for the whole of the frame, as the pointer does in the
// old film's typing part: a body thrown 16 pixels a frame, drawn at two moments of one frame, shows the word on its cap twice. The switch is off.
export const SHUTTER: { held: boolean } = { held: false }
const WHOLE = 1e-6
export const opened = (n: number): number => {
  if (!SHUTTER.held) return n
  for (const s of STOPS) {
    if (n <= s.frame || n >= s.caught) continue
    return acted(Math.floor(s.frame + s.hold + ((n - s.frame) * (s.caught - s.frame - s.hold)) / (s.caught - s.frame) + WHOLE))
  }
  return Math.floor(n + WHOLE)
}
export function act(asked: number, m: Machine, s: Stance, light?: (e: Emitter) => void): void {
  const n = opened(asked)
  m.group.visible = s.hidden !== true
  if (s.hidden === true) return
  if (!FIGHT_ON) return posed(n, m, s, light)
  const old = s.old ?? OLD.calm
  setFightClock((file) => (file === old ? 0 : BEFORE_FIGHT(file)))
  try { posed(n, m, s, light) } finally { setFightClock(fightOwn) }
}

// THE KNEE PLATE: the top plate of the near foreleg's thigh and the lamp on it are thrown off the leg and lie where they fall (page pixels and
// pixels over the floor), turning as they fly and flat on the floor after; the joint is bare from then on. With no `shed` they sit on the leg.
export const SHED = { leg: 'thigh.0', flight: 18, high: 130, turns: 1, yaw: 0.6, lies: 7, burst: 70, frames: 12, sparks: 9, far: 190, tail: 0.3, wide: 2.5 } as const
// ONE SWITCH: with `PLATE_STAYS.off` the plate lies where it fell and the joint is bare from 29.1a to the machine's end, in every cell;
// without it the plate is back on the leg from 33.1, as it was built before. A cell that does not act through this kit calls `bared`.
export const KNEE_PLATE = { off: '29.1a', back: '33.1', to: { x: 575, y: 650, z: 0 } } as const
export const PLATE_STAYS: { off: boolean } = { off: true }
export const shedAt = (n: number): Stance['shed'] => (n >= at(KNEE_PLATE.off) && (PLATE_STAYS.off || n < at(KNEE_PLATE.back)) ? { since: n - at(KNEE_PLATE.off), to: KNEE_PLATE.to } : undefined)
export const bared = (n: number, m: Machine): void => shedPlate(m, shedAt(n))
interface Plate { leg: THREE.Object3D; parts: { o: THREE.Object3D; rest: THREE.Matrix4; p: THREE.Vector3; q: THREE.Quaternion; s: THREE.Vector3 }[]; thin: THREE.Vector3 }
const plates = new WeakMap<Machine, Plate | null>()
const plateOf = (m: Machine): Plate | null => {
  if (!plates.has(m)) {
    const leg = m.look.object.getObjectByName(SHED.leg)
    const boxes = (leg?.children ?? []).filter((c) => (c as THREE.Mesh).isMesh && (c as THREE.Mesh).geometry.type === 'BoxGeometry') as THREE.Mesh[]
    const size = (b: THREE.Mesh): { width: number; height: number; depth: number } => (b.geometry as THREE.BoxGeometry).parameters
    const plate = boxes.reduce<THREE.Mesh | null>((a, b) => (!a || size(b).width * size(b).height * size(b).depth > size(a).width * size(a).height * size(a).depth ? b : a), null)
    const lamp = plate && leg ? leg.children[leg.children.indexOf(plate) + 1] : undefined
    if (!leg || !plate) plates.set(m, null)
    else {
      const d = size(plate), thin = d.width <= d.height && d.width <= d.depth ? new THREE.Vector3(1, 0, 0) : d.height <= d.depth ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(0, 0, 1)
      const parts = [plate, ...(lamp && (lamp as THREE.Mesh).isMesh ? [lamp] : [])].map((o) => ({ o, rest: new THREE.Matrix4().compose(o.position, o.quaternion, o.scale), p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone() }))
      plates.set(m, { leg, parts, thin })
    }
  }
  return plates.get(m) ?? null
}
const UP = new THREE.Vector3(0, 0, 1), SIDE = new THREE.Vector3(1, 0, 0)
function shedPlate(m: Machine, shed: Stance['shed']): void {
  const k = plateOf(m)
  if (!k) return
  for (const p of k.parts) { p.o.position.copy(p.p); p.o.quaternion.copy(p.q); p.o.scale.copy(p.s) }
  if (!shed || shed.since < 0) return
  const root = m.group.parent
  k.leg.updateWorldMatrix(true, false)
  const leg = root ? new THREE.Matrix4().copy(root.matrixWorld).invert().multiply(k.leg.matrixWorld) : k.leg.matrixWorld.clone()
  const now = new THREE.Matrix4().multiplyMatrices(leg, k.parts[0]!.rest)
  const from = new THREE.Vector3(), q0 = new THREE.Quaternion(), size = new THREE.Vector3()
  now.decompose(from, q0, size)
  const u = Math.min(1, shed.since / SHED.flight)
  const at = new THREE.Vector3(mix(from.x, shed.to.x - 960, u), mix(from.y, 540 - shed.to.y, u), mix(from.z, shed.to.z + SHED.lies, u) + SHED.high * 4 * u * (1 - u))
  const flat = new THREE.Quaternion().setFromAxisAngle(UP, SHED.yaw).multiply(new THREE.Quaternion().setFromUnitVectors(k.thin, UP))
  const q = q0.clone().slerp(flat, ease(u)).premultiply(new THREE.Quaternion().setFromAxisAngle(SIDE, 2 * Math.PI * SHED.turns * u))
  const moved = new THREE.Matrix4().compose(at, q, size).multiply(now.clone().invert())
  const back = leg.clone().invert()
  for (const p of k.parts) new THREE.Matrix4().multiplyMatrices(back, moved).multiply(leg).multiply(p.rest).decompose(p.o.position, p.o.quaternion, p.o.scale)
}

// A borrowed move whose feet stand elsewhere than the calm body's: its legs are run from the calm ones (share 1) to its own (share 0), so no foot
// changes place in one frame where the move begins and ends.
const LEGS = ['thigh', 'shin', 'foot'] as const
const legsKept = new WeakMap<Machine, { o: THREE.Object3D; p: THREE.Vector3; q: THREE.Quaternion }[]>()
const legsOf = (m: Machine): { o: THREE.Object3D; p: THREE.Vector3; q: THREE.Quaternion }[] => {
  if (!legsKept.has(m)) legsKept.set(m, [0, 1, 2, 3].flatMap((i) => LEGS.map((k) => m.look.object.getObjectByName(`${k}.${i}`))).filter((o): o is THREE.Object3D => !!o).map((o) => ({ o, p: new THREE.Vector3(), q: new THREE.Quaternion() })))
  return legsKept.get(m)!
}
// The look reads the room's light from the film frame it is posed at, so a borrowed frame brings its own hour: every colour of the calm frame, the
// metals' shine, the cap's and the rim light are kept and put back after the borrowed pose, and the machine keeps one light through a move.
interface Metal { m: THREE.MeshPhysicalMaterial; c: THREE.Color; e: THREE.Color | null; v: number[] }
const metalsKept = new WeakMap<Machine, Metal[]>()
const metalsOf = (m: Machine): Metal[] => {
  if (!metalsKept.has(m)) {
    const seen = new Set<THREE.Material>()
    m.look.object.children[0]?.traverse((o) => { const k = (o as THREE.Mesh).material; for (const x of Array.isArray(k) ? k : k ? [k] : []) if ((x as THREE.MeshBasicMaterial).color) seen.add(x) })
    metalsKept.set(m, [...seen].map((x) => ({ m: x as THREE.MeshPhysicalMaterial, c: new THREE.Color(), e: (x as THREE.MeshPhysicalMaterial).isMeshPhysicalMaterial ? new THREE.Color() : null, v: [] })))
  }
  return metalsKept.get(m)!
}
// What the calm machine does not show (the old film's vents of its last third, its sparks) a borrowed move does not show either.
const shownKept = new WeakMap<Machine, { o: THREE.Object3D; on: boolean }[]>()
const shownOf = (m: Machine): { o: THREE.Object3D; on: boolean }[] => {
  if (!shownKept.has(m)) { const all: { o: THREE.Object3D; on: boolean }[] = []; m.look.object.children[0]?.traverse((o) => { all.push({ o, on: true }) }); shownKept.set(m, all) }
  return shownKept.get(m)!
}
// The old film cuts the eye's glow away under its health bar, a box of the page; the fight has no bar, and under its lenses the cut is a hard edge
// through the glow. An empty box: nothing is cut. The box is set as a look pose sets it, inside a film frame, so the look's bevel light stays on.
const NO_RAIL = { box: [1, 0, 0, 0], band: 1 } as const
const railed = new WeakSet<Machine>()
export const unrailed = (m: Machine): void => {
  if (railed.has(m)) return
  railed.add(m)
  m.look.object.traverse((o) => {
    const k = (o as THREE.Mesh).material
    if (!k || Array.isArray(k) || !String(k.customProgramCacheKey()).includes(railKey)) return
    const before = o.onBeforeRender
    o.onBeforeRender = (...all) => { before.apply(o, all); const was = filmFrameNow(); setFilmFrame(OLD.calm); railNow(NO_RAIL.box, 0, NO_RAIL.band); setFilmFrame(was) }
  })
}
// The furnace's pools of light lie on the floor of the room, not under the machine: a borrowed move turns the whole machine about its stand, and the
// pools are laid back where the room has them.
interface Pool { o: THREE.Object3D; p: THREE.Vector3; q: THREE.Quaternion; s: THREE.Vector3 }
const poolsKept = new WeakMap<Machine, Pool[]>()
const poolsOf = (m: Machine): Pool[] => {
  if (!poolsKept.has(m)) poolsKept.set(m, m.look.object.children.filter((o) => (o as THREE.Mesh).geometry instanceof THREE.CircleGeometry).map((o) => ({ o, p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone() })))
  return poolsKept.get(m)!
}
const AT = new THREE.Vector3(), TURN = new THREE.Quaternion(), SIZE = new THREE.Vector3()
// A part's place in the room the machine's group stands in.
const inRoom = (m: Machine, o: THREE.Object3D): THREE.Matrix4 => {
  o.updateWorldMatrix(true, false)
  const room = m.group.parent
  return room ? new THREE.Matrix4().copy(room.matrixWorld).invert().multiply(o.matrixWorld) : o.matrixWorld.clone()
}
// The cannon in his hands and thrown: the carriage is carried off its seat by so many pixels of the room, turned flat about its own middle and, thrown far, drawn smaller about it.
// Its yoke and hoses stay on the hull where they sat: the torn seat. Gone: the seat alone is left.
// The eye's own glare swells on a blow; `glare` holds it to so many pixels across where the foot is to be the loud thing.
// `glareAs` draws the glare as large as another frame of the old film would, so a move changed behind a switch leaves the glare as it was.
// `drop` lowers the body and its legs by so many pixels of the room, straight down; its shadow stays on the floor and the cap goes down `rides` pixels
// of it (all of it if not said). `shove` moves the body so many pixels of the page after it is posed, so the old look, which remembers how it has
// moved, is told nothing and is home to the last decimal when the shove ends.
// `lit` (0 to 1): in the beam's light the old look draws every part still standing as one dark shape; this share of them, the ones nearest the cap,
// is given its own materials back after the pose, and the eye's part always, so a body stands lit until it is told to go dark from its far end.
// `whole` (1 lit to 0 dark): from its first break the old look hides the hull and stands its seven cut pieces in its place; this shows the hull again
// after the pose and hides the pieces that have not left yet, so the pieces that fly still fly off a body that stands; its fittings go dark first and
// its shell last as the number falls.
const UPRIGHT = new THREE.Vector3(0, 0, 1)
const SHADE = 'boss-look1-shade'
const sunk = new WeakMap<Machine, { o: THREE.Object3D; z: number }>()
const LIFT = new THREE.Vector3()
const TURNS = new THREE.Matrix3()
const MIDDLE = new THREE.Vector3()
const CAP_AT = new THREE.Vector3()
const relit = (m: Machine, share: number): void => {
  const body = m.look.object.children[0], dark = lookKit().inBeam
  if (!body) return
  body.updateWorldMatrix(true, true)
  ;(capOf(m) ?? body).getWorldPosition(CAP_AT)
  let helm: THREE.Object3D | null = null
  const rest: { me: THREE.Mesh; far: number }[] = []
  body.traverse((o) => { if (!helm && (o as THREE.Sprite).isSprite) helm = o.parent?.parent ?? null })
  body.traverse((o) => {
    const me = o as THREE.Mesh
    if (!me.isMesh || me.material !== dark || !me.userData.whole) return
    let up: THREE.Object3D | null = me
    while (up && up !== helm) up = up.parent
    if (helm && up === helm) { me.material = me.userData.whole as THREE.Material; return }
    if (!me.geometry.boundingSphere) me.geometry.computeBoundingSphere()
    rest.push({ me, far: MIDDLE.copy(me.geometry.boundingSphere!.center).applyMatrix4(me.matrixWorld).distanceTo(CAP_AT) })
  })
  rest.sort((a, b) => a.far - b.far)
  const keep = Math.round(clamp(share) * rest.length)
  for (let i = 0; i < keep; i++) rest[i]!.me.material = rest[i]!.me.userData.whole as THREE.Material
}
const shells = new WeakMap<Machine, { hull: THREE.Object3D; pieces: THREE.Object3D[] } | null>()
const own = (o: THREE.Object3D | undefined): unknown => (o as THREE.Mesh | undefined)?.userData.whole ?? (o as THREE.Mesh | undefined)?.material
const shellOf = (m: Machine): { hull: THREE.Object3D; pieces: THREE.Object3D[] } | null => {
  if (!shells.has(m)) {
    const kit = lookKit(), groups = capOf(m)?.parent?.children ?? []
    const cut = (g: THREE.Object3D): THREE.Object3D[] => g.children.filter((c) => (c as THREE.Mesh).isMesh && !c.userData.twin)
    const hull = groups.find((g) => { const c = cut(g); return c.length === 6 && own(c[0]) === kit.hull && own(c[1]) === kit.dark })
    const pieces = groups.filter((g) => { const c = cut(g); return c.length === 3 && own(c[0]) === kit.hull && own(c[1]) === kit.under })
    shells.set(m, hull && pieces.length > 0 ? { hull, pieces } : null)
  }
  return shells.get(m) ?? null
}
const SEATED = 1e-6
const stoodWhole = (m: Machine, share: number): void => {
  const shell = shellOf(m)
  if (!shell || shell.hull.visible || !shell.pieces.some((g) => g.visible)) return
  const dark = lookKit().inBeam, parts = shell.hull.children.filter((c) => (c as THREE.Mesh).isMesh && !c.userData.twin) as THREE.Mesh[]
  shell.hull.visible = true
  for (const g of shell.pieces) if (Math.abs(g.position.z - shell.hull.position.z - (SHELL.top - SHELL.tall / 2)) < SEATED) g.visible = false
  const out = Math.round((1 - clamp(share)) * parts.length)
  parts.forEach((me, i) => {
    const lone = me.material as THREE.Material & { isMeshBasicMaterial?: boolean }
    if (lone.isMeshBasicMaterial || lone.transparent) return
    if (parts.length - i <= out) { me.userData.whole ??= me.material; me.material = dark } else if (me.userData.whole) me.material = me.userData.whole as THREE.Material
  })
}
// `wounds` (a share of the old death, given with `gone` at 0): the old look is posed once on that share before the pose of the frame, and every part
// the old death has thrown by it (the three peeled plates, the first gun, the bay) is laid after the pose where that share has it, in the old death's
// own colours, so a figure that is posed whole still loses its parts on their own hits. A part leaves from its seat on the standing body and is on
// the old death's own way `WOUND.down` seconds of its flight later. The shield and the wings are not on the fight's machine; the legs and the second
// gun are the tears' (tears.ts of the kit).
const WOUND = { down: 0.35 } as const
const GUN = 'look1-gun'
interface Wound { o: THREE.Object3D; from: number; at: THREE.Matrix4; flown: boolean; on: boolean; skins: { me: THREE.Mesh; as: THREE.Material | THREE.Material[] }[] }
const wounded = new WeakMap<Machine, Wound[]>()
const BODY_WAS = new THREE.Vector3()
const BODY_IS = new THREE.Vector3()
const woundsOf = (m: Machine): Wound[] => {
  if (!wounded.has(m)) {
    const kit = lookKit(), groups = capOf(m)?.parent?.children ?? [], shell = shellOf(m)
    const cut = (g: THREE.Object3D): THREE.Object3D[] => g.children.filter((c) => (c as THREE.Mesh).isMesh && !c.userData.twin)
    const found: [THREE.Object3D | undefined, number][] = [
      [groups.find((g) => g.name === GUN), GONE.guns[0][0]],
      [groups.find((g) => own(cut(g)[0]) === kit.plate && own(cut(g)[1]) === kit.bed), GONE.bay[0]],
      ...GONE.peel.map(([i, from]): [THREE.Object3D | undefined, number] => [shell?.pieces[i], from])
    ]
    wounded.set(m, found.flatMap(([o, from]) => (o ? [{ o, from, at: new THREE.Matrix4(), flown: false, on: false, skins: [] }] : [])))
  }
  return wounded.get(m)!
}
const woundsKept = (m: Machine, share: number): void => {
  const body = capOf(m)?.parent, gone = struck(clamp(share))
  if (!body) return
  BODY_WAS.setFromMatrixPosition(inRoom(m, body))
  for (const w of woundsOf(m)) {
    w.flown = gone > w.from
    if (!w.flown) continue
    w.on = w.o.visible
    w.at.copy(inRoom(m, w.o))
    w.skins.length = 0
    w.o.traverse((c) => { const me = c as THREE.Mesh; if (me.isMesh && !me.userData.twin) w.skins.push({ me, as: me.material }) })
  }
}
const woundsLaid = (m: Machine, share: number): void => {
  const body = capOf(m)?.parent, gone = struck(clamp(share))
  if (!body) return
  BODY_IS.setFromMatrixPosition(inRoom(m, body)).sub(BODY_WAS)
  let any = false
  for (const w of woundsOf(m)) {
    if (!w.flown) continue
    any = true
    w.o.visible = w.on
    if (!w.on) continue
    const seat = 1 - clamp(((gone - w.from) * THROW.seconds) / WOUND.down)
    const to = w.at.clone()
    to.elements[12]! += BODY_IS.x * seat
    to.elements[13]! += BODY_IS.y * seat
    to.elements[14]! += BODY_IS.z * seat
    if (w.o.parent) to.premultiply(inRoom(m, w.o.parent).invert())
    to.decompose(w.o.position, w.o.quaternion, SIZE)
    for (const k of w.skins) { k.me.userData.whole ??= k.me.material; k.me.material = k.as }
  }
  if (any) body.userData.torn = true
}
const dropped = (m: Machine, by: number, rides: number, shove?: { x: number; y: number }): void => {
  const body = m.look.object.children[0], cap = capOf(m)
  if (!body) return
  if (shove) { const c = Math.cos(m.group.rotation.z), k = Math.sin(m.group.rotation.z); body.position.x += c * shove.x - k * shove.y; body.position.y += -k * shove.x - c * shove.y }
  if (by === 0) return
  body.position.z -= by
  if (cap?.parent && rides < by) {
    cap.parent.updateWorldMatrix(true, false)
    cap.position.add(LIFT.set(0, 0, by - rides).applyMatrix3(TURNS.setFromMatrix4(cap.parent.matrixWorld).invert()))
  }
  const shade = body.getObjectByName(SHADE)
  if (!shade) return
  sunk.set(m, { o: shade, z: shade.position.z })
  shade.position.z += by / (body.scale.z || 1)
}
const glares = new WeakMap<Machine, THREE.Object3D | null>()
const glareOf = (m: Machine): THREE.Object3D | null => {
  if (!glares.has(m)) {
    let hit: THREE.Object3D | null = null
    m.look.object.traverse((o) => { if (!hit && o.children.some((k) => (k as THREE.Sprite).isSprite) && (o.children[1] as THREE.Mesh | undefined)?.isMesh) hit = o.children[1]! })
    glares.set(m, hit)
  }
  return glares.get(m) ?? null
}
const TORN = { stays: [4, 5] } as const
interface Kept { o: THREE.Object3D; p: THREE.Vector3; q: THREE.Quaternion; s: THREE.Vector3; v: boolean }
const seats = new WeakMap<THREE.Object3D, Kept[]>()
const seated = (m: Machine): void => {
  const c = carriageOf(m), was = c ? seats.get(c) : undefined
  if (!c || !was) return
  for (const k of was) { k.o.position.copy(k.p); k.o.quaternion.copy(k.q); k.o.scale.copy(k.s); k.o.visible = k.v }
  seats.delete(c)
}
const tear = (m: Machine, t: NonNullable<Stance['torn']>): void => {
  const c = carriageOf(m), root = c?.children[0]
  if (!c || !c.parent || !root) return
  const stays = TORN.stays.map((i) => root.children[i]).filter((o): o is THREE.Object3D => o !== undefined)
  const rest = root.children.filter((o) => !stays.includes(o))
  seats.set(c, [c, ...stays, ...rest].map((o) => ({ o, p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone(), v: o.visible })))
  c.visible = true
  if (t.gone) rest.forEach((o) => { o.visible = false })
  const sat = stays.map((o) => inRoom(m, o))
  const was = inRoom(m, c), room = m.group.parent
  const mid = new THREE.Box3().setFromObject(c).getCenter(new THREE.Vector3())
  if (room) mid.applyMatrix4(new THREE.Matrix4().copy(room.matrixWorld).invert())
  const to = new THREE.Matrix4().makeTranslation(mid.x + t.by.x, mid.y - t.by.y, mid.z + t.by.z)
    .multiply(new THREE.Matrix4().makeRotationAxis(UPRIGHT, t.spin))
    .multiply(new THREE.Matrix4().makeScale(t.size ?? 1, t.size ?? 1, t.size ?? 1))
    .multiply(new THREE.Matrix4().makeTranslation(-mid.x, -mid.y, -mid.z))
    .multiply(was)
  to.premultiply(inRoom(m, c.parent).invert()).decompose(c.position, c.quaternion, c.scale)
  stays.forEach((o, i) => { sat[i]!.premultiply(inRoom(m, root).invert()).decompose(o.position, o.quaternion, o.scale) })
}
// The share of the calm legs on a frame of a borrowed move: 1 at its first and last frame, 0 from `over` frames inside it.
export const calmShare = (old: number | null, from: number, to: number, over: number): number => (old === null ? 0 : clamp(Math.max(1 - (old - from) / over, 1 - (to - old) / over)))

function posed(n: number, m: Machine, s: Stance, light?: (e: Emitter) => void): void {
  const old = s.old ?? OLD.calm
  const stood = pinnedAt(old) ? bossStandAt(old) : null
  const faced = stood ? stood.heading : headingAt(old)
  const pin = stood ?? (faced !== null ? { x: s.x, y: s.y, heading: faced } : null)
  const turn = pin ? s.heading - pin.heading : 0
  const far = s.him ?? pointOf(s, 300, 0, 0)
  let him = { x: far.x, y: far.y }
  if (pin) {
    const c = Math.cos(-turn), k = Math.sin(-turn), dx = far.x - s.x, dy = far.y - s.y
    him = { x: pin.x + c * dx - k * dy, y: pin.y + k * dx + c * dy }
    const wx = pin.x - 960, wy = 540 - pin.y, rc = Math.cos(-turn), rk = Math.sin(-turn)
    m.group.rotation.z = -turn
    m.group.position.set(s.x - 960 - (rc * wx - rk * wy), 540 - s.y - (rk * wx + rc * wy), 0)
  }
  const place = pin ?? s
  const view = viewOf({ x: place.x, y: place.y, heading: place.heading, form: 1, turret: s.turret ?? 0, rise: 1, stage: s.stage ?? 0, him, time: secondsOf(s.state?.frame ?? n) })
  view.boss.walked = s.walked ?? 0
  view.boss.vx = s.vx ?? 0
  view.boss.vy = s.vy ?? 0
  if (s.guns) view.boss.guns = [s.guns[0], s.guns[1]]
  if (s.big) view.boss.big = s.big
  if (s.gone !== undefined && s.gone > 0) { view.boss.gone = s.gone; view.boss.goneFor = s.after ?? 0; if (s.blast) view.scorch = { x0: s.blast.x, y0: s.blast.y, x1: place.x, y1: place.y } }
  const lit = 1 - (s.calm ?? 0)
  const lamp = pin && light ? (e: Emitter): void => { const c = Math.cos(turn), k = Math.sin(turn), dx = e.x - pin.x, dy = e.y - pin.y; light({ ...e, power: e.power * lit, x: s.x + c * dx - k * dy, y: s.y + k * dx + c * dy }) } : light
  const was = filmFrameNow()
  const things = m.look.object.children
  for (const o of things) if (o.userData.fightHid === true) { o.visible = true; o.userData.fightHid = false }
  for (const k of poolsOf(m)) { k.o.position.copy(k.p); k.o.quaternion.copy(k.q); k.o.scale.copy(k.s) }
  seated(m)
  const low = sunk.get(m)
  if (low) { low.o.position.z = low.z; sunk.delete(m) }
  const lent = old !== OLD.calm
  let held: number | undefined
  try {
    if (s.glareAs !== undefined) { setFilmFrame(s.glareAs); m.look.pose(view, 1 / GRID.fps); held = glareOf(m)?.scale.x }
    const legs = lent && s.calm !== undefined && s.calm > 0 ? legsOf(m) : null
    if (legs) {
      const gp = m.group.position.clone(), gr = m.group.rotation.z
      m.group.position.set(0, 0, 0)
      m.group.rotation.z = 0
      setFilmFrame(OLD.calm)
      m.look.pose({ ...view, boss: { ...view.boss, x: s.x, y: s.y, heading: s.heading }, arrow: { ...view.arrow, x: far.x, y: far.y } }, 1 / GRID.fps)
      for (const l of legs) inRoom(m, l.o).decompose(l.p, l.q, SIZE)
      m.group.position.copy(gp)
      m.group.rotation.z = gr
    }
    const metals = lent ? metalsOf(m) : null
    if (lent) { setFilmFrame(OLD.calm); m.look.pose(view, 1 / GRID.fps); m.states.turret.keep() }
    const rim = bossRim.value
    const shown = lent ? shownOf(m) : null
    if (shown) for (const k of shown) k.on = k.o.visible
    if (metals) for (const k of metals) { k.c.copy(k.m.color); if (k.e) { k.e.copy(k.m.emissive); k.v = [k.m.metalness, k.m.roughness, k.m.envMapIntensity, k.m.clearcoat, k.m.specularIntensity] } }
    const hurt = s.wounds !== undefined && s.wounds > 0 ? s.wounds : null
    setFilmFrame(old)
    if (hurt !== null) { m.look.pose({ ...view, boss: { ...view.boss, gone: hurt, goneFor: 0 }, ...(s.blast ? { scorch: { x0: s.blast.x, y0: s.blast.y, x1: place.x, y1: place.y } } : {}) }, 1 / GRID.fps); woundsKept(m, hurt) }
    m.look.pose(view, 1 / GRID.fps, lamp)
    if (held !== undefined) glareOf(m)?.scale.setScalar(held)
    if (shown) for (const k of shown) if (!k.on) k.o.visible = false
    unrailed(m)
    if (metals) {
      bossRim.value = rim
      for (const k of metals) { k.m.color.copy(k.c); if (k.e) { k.m.emissive.copy(k.e); k.m.metalness = k.v[0]!; k.m.roughness = k.v[1]!; k.m.envMapIntensity = k.v[2]!; k.m.clearcoat = k.v[3]!; k.m.specularIntensity = k.v[4]! } }
    }
    if (legs) for (const l of legs) {
      inRoom(m, l.o).decompose(AT, TURN, SIZE)
      const high = s.leads === undefined ? null : mix(AT.z, l.p.z, Math.pow(s.calm!, s.leads))
      AT.lerp(l.p, s.calm!)
      if (high !== null) AT.z = high
      const to = new THREE.Matrix4().compose(AT, TURN.slerp(l.q, s.calm!), SIZE)
      if (l.o.parent) to.premultiply(inRoom(m, l.o.parent).invert())
      to.decompose(l.o.position, l.o.quaternion, l.o.scale)
    }
    if (lent) m.states.turret.put()
    if (s.claw) m.look.object.getObjectByName(s.claw.foot)?.scale.multiply(new THREE.Vector3(...s.claw.size))
    if (s.grinds) m.look.object.getObjectByName(s.grinds.foot)?.rotateZ(s.grinds.turn)
    const pools = poolsOf(m)
    if (old >= CUE.STRAFE) things.forEach((o, i) => { if (i > 0 && o.visible && !pools.some((k) => k.o === o)) { o.visible = false; o.userData.fightHid = true } })
    if (pin) {
      m.group.updateMatrix()
      m.look.object.updateMatrix()
      const back = new THREE.Matrix4().multiplyMatrices(m.group.matrix, m.look.object.matrix).invert().multiply(m.look.object.matrix)
      for (const k of pools) new THREE.Matrix4().compose(k.p, k.q, k.s).premultiply(back).decompose(k.o.position, k.o.quaternion, k.o.scale)
    }
    const lost = s.state
    m.states.set({ ...CALM, bare: lost ? lost.bare : bareAt(n), ...s.states }, lamp)
    if (lost ? lost.shut : n >= at('33.1')) m.states.turret.shut()
    else if (s.torn) tear(m, s.torn)
    else if (lost ? !lost.carriage : n >= shornAt()) { const c = carriageOf(m); if (c) c.visible = false }
    if (s.glare !== undefined) { const g = glareOf(m); if (g && g.scale.x > s.glare) g.scale.setScalar(s.glare) }
    if (s.cap) carry(m, s.cap, { x: place.x - 960, y: 540 - place.y }, s.gone ?? 0, s.after ?? 0)
    else level(m)
    shedPlate(m, lost ? lost.shed ?? undefined : s.shed ?? shedAt(n))
    if (s.drop || s.shove) dropped(m, s.drop ?? 0, s.rides ?? s.drop ?? 0, s.shove)
    if (s.lit !== undefined) relit(m, s.lit)
    if (s.whole !== undefined) stoodWhole(m, s.whole)
    if (hurt !== null) woundsLaid(m, hurt)
  } finally {
    setFilmFrame(was)
  }
}

// THE MACHINE'S FIRE, FIRST PASS: PLAIN STAND-INS (rockets, target marks, the beams of the bores). A cell says what burns on a frame as a list of plain
// things; one part of the scene draws the list. Each is a place-holder for a look that is not made: a lit bar, a flat ring on a surface, a lit ball.
export type Rgb = readonly [number, number, number]
export type Flame =
  | { kind: 'bar'; from: Spot; to: Spot; wide: number; colour: Rgb; k: number; lamp?: number }
  | { kind: 'ring'; at: Spot; r: number; colour: Rgb; k: number }
  | { kind: 'ball'; at: Spot; r: number; colour: Rgb; k: number; lamp?: number }
  | { kind: 'glow'; at: Spot; colour: Rgb; power: number; reach: number }
  | { kind: 'puff'; at: Spot; r: number; colour: Rgb; k: number; add?: boolean; flat?: boolean }
export type Fire = (n: number) => readonly Flame[]
export const HOT: Rgb = [3, 1.5, 0.5]
export const RED: Rgb = [2.4, 0.25, 0.12]
export const WHITE: Rgb = [3, 2.8, 2.4]
const FIRE = 'fight-machine-fire'
const FIRES = new Map<string, Fire>()
// A machine cell's draw: the machine, and its fire of the frame. The cell's list is kept by its sequence, for the part to ask.
export const drawWith = (fire: Fire): Draw => (a: At, out: DrawList): void => {
  machineDraw(a, out)
  FIRES.set(a.seq, fire)
  out.push({ id: FIRE, part: FIRE, kind: 'anchor', x: 0, y: 0, w: 1920, h: 1080, z0: 0, z1: 0, tone: 'light', v: [a.n] })
}
// A thing that flies from a place to a place over a hump: where it is, 0 to 1 along.
export const arc = (a: Spot, b: Spot, high: number, u: number): Spot => ({ x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), z: mix(a.z, b.z, u) + high * Math.sin(Math.PI * clamp(u)) })
// A rocket's own red light on the place where it will land: no drawn sign, only light on the floor or the plating, small and weak when the rocket is
// called and growing until it lands (`u` 0 to 1); `share` makes it smaller where it lies on the machine, so the cap keeps its own colour.
export const GLOW = { over: 26, power: [0.3, 0.85], reach: [40, 96] } as const
export const landing = (to: Spot, u: number, share = 1): Flame => ({ kind: 'glow', at: to, colour: RED, power: mix(GLOW.power[0], GLOW.power[1], u) * share, reach: mix(GLOW.reach[0], GLOW.reach[1], u) * share })
// A rocket: a small dark body with a hot nose and a tail of the machine's orange that thins and fades, over a hump to the place where it lands on
// frame `lands`; there a burst with a white core in a soft fall of fire, dust that rises and thins, and a scorched mark with an ember in it that
// stays until `until`. Nothing of it is wider than the cap.
export const ROCKET = { flight: 30, body: 0.035, dark: [0.05, 0.05, 0.06], nose: 8, tail: [[0.035, 0.07, 7, 0.8], [0.07, 0.11, 5, 0.5], [0.11, 0.15, 3.5, 0.28], [0.15, 0.2, 2, 0.12]], wide: 9, blast: 20, burst: 120, lamp: 0.5, lit: 2, lift: 0.7, core: 0.3, dust: 54, rise: 70, puffs: 3, mark: 0.55, ember: 100, grey: [0.42, 0.4, 0.37], soot: [0.015, 0.012, 0.01] } as const
export const rocket = (n: number, from: Spot, to: Spot, lands: number, high: number, out: Flame[], until = lands + ROCKET.dust): void => {
  const u = (n - (lands - ROCKET.flight)) / ROCKET.flight
  if (u > 0 && u < 1) {
    const p = (back: number): Spot => arc(from, to, high, Math.max(0, u - back))
    for (const [a, b, wide, k] of ROCKET.tail) out.push({ kind: 'bar', from: p(b), to: p(a), wide, colour: HOT, k })
    out.push({ kind: 'bar', from: p(ROCKET.body), to: p(0), wide: ROCKET.wide, colour: ROCKET.dark, k: 1 })
    out.push({ kind: 'puff', at: p(0), r: ROCKET.nose, colour: HOT, k: 1, add: true }, { kind: 'glow', at: p(0), colour: HOT, power: 0.6, reach: 500 })
  }
  if (n < lands) return
  const flat = to.z < 1
  if (n < until) {
    out.push({ kind: 'puff', at: { x: to.x, y: to.y, z: to.z + 2 }, r: ROCKET.burst * ROCKET.mark, colour: ROCKET.soot, k: 0.8 * ease((n - lands) / 4) * ease((until - n) / ROCKET.dust), flat })
    const e = (n - lands) / ROCKET.ember
    if (e < 1) out.push({ kind: 'puff', at: { x: to.x, y: to.y, z: to.z + 3 }, r: ROCKET.burst * ROCKET.mark * 0.5, colour: HOT, k: 0.7 * (1 - e) * (1 - e), add: true, flat })
  }
  const d = (n - lands) / ROCKET.dust
  if (d < 1) for (let i = 0; i < ROCKET.puffs; i++) {
    const a = (i / ROCKET.puffs) * 2 * Math.PI + lands, out0 = ROCKET.burst * (0.25 + 0.5 * ease(d))
    out.push({ kind: 'puff', at: { x: to.x + Math.cos(a) * out0, y: to.y + Math.sin(a) * out0 * 0.6, z: to.z + ROCKET.burst * (0.35 + 0.6 * ease(d)) * ROCKET.lift + ROCKET.rise * d * (1 + i / ROCKET.puffs) }, r: ROCKET.burst * (0.35 + 0.6 * ease(d)), colour: ROCKET.grey, k: 0.55 * ease(d * 6) * (1 - d) })
  }
  const b = (n - lands) / ROCKET.blast
  if (b >= 1) return
  const r = ROCKET.burst * (0.4 + 0.6 * ease(b))
  out.push({ kind: 'puff', at: { x: to.x, y: to.y, z: to.z + r * ROCKET.lift }, r, colour: HOT, k: 0.9 * (1 - b), add: true })
  out.push({ kind: 'puff', at: { x: to.x, y: to.y, z: to.z + r * ROCKET.lift }, r: ROCKET.burst * ROCKET.core * (0.7 + 0.3 * ease(b)), colour: WHITE, k: (1 - b) * (1 - b), add: true })
  out.push({ kind: 'glow', at: to, colour: HOT, power: ROCKET.lamp * (1 - b), reach: ROCKET.burst * ROCKET.lit })
}

// A soft round fall of light, brightest in the middle and nothing at the rim: what a puff is drawn with.
const SOFT = { size: 64 } as const
let soft: THREE.DataTexture | null = null
const softMap = (): THREE.DataTexture => {
  if (soft) return soft
  const n = SOFT.size, data = new Uint8Array(n * n * 4)
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const r = Math.hypot((x + 0.5) / n - 0.5, (y + 0.5) / n - 0.5) * 2, f = Math.max(0, 1 - r), i = (y * n + x) * 4
    data[i] = 255; data[i + 1] = 255; data[i + 2] = 255; data[i + 3] = Math.round(255 * f * f * (3 - 2 * f))
  }
  soft = new THREE.DataTexture(data, n, n, THREE.RGBAFormat)
  soft.magFilter = THREE.LinearFilter
  soft.minFilter = THREE.LinearFilter
  soft.needsUpdate = true
  return soft
}

interface Lit { bars: THREE.Mesh[]; rings: THREE.Mesh[]; balls: THREE.Mesh[]; puffs: THREE.Sprite[]; flats: THREE.Mesh[]; plane: THREE.PlaneGeometry; box: THREE.BoxGeometry; ring: THREE.RingGeometry; ball: THREE.SphereGeometry }
const AXIS = new THREE.Vector3(1, 0, 0)
const lit = (g: THREE.BufferGeometry, into: THREE.Object3D): THREE.Mesh => {
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false }))
  m.frustumCulled = false
  into.add(m)
  return m
}
const paint = (m: THREE.Mesh, colour: Rgb, k: number): void => {
  const mat = m.material as THREE.MeshBasicMaterial
  mat.color.setRGB(colour[0], colour[1], colour[2])
  mat.opacity = clamp(k)
  m.visible = k > 0.004
}
const fire: PartMaker = {
  key: (s: Shape): string | null => (s.kind === 'anchor' ? FIRE : ''),
  make(): THREE.Object3D {
    const o = new THREE.Group()
    const made: Lit = { bars: [], rings: [], balls: [], puffs: [], flats: [], plane: new THREE.PlaneGeometry(2, 2), box: new THREE.BoxGeometry(1, 1, 1), ring: new THREE.RingGeometry(0.8, 1, 48), ball: new THREE.SphereGeometry(1, 24, 16) }
    o.userData.fire = made
    return o
  },
  pose(o: THREE.Object3D, s: Shape, ctx: RealContext): void {
    const made = o.userData.fire as Lit
    const n = s.v?.[0]
    const list = n === undefined ? [] : FIRES.get(spanAt(n).id)?.(n) ?? []
    for (const m of [...made.bars, ...made.rings, ...made.balls, ...made.puffs, ...made.flats]) m.visible = false
    let bars = 0, rings = 0, balls = 0, puffs = 0, flats = 0
    for (const f of list) {
      if (f.kind === 'bar') {
        const m = made.bars[bars] ?? (made.bars[bars] = lit(made.box, o))
        bars++
        const d = new THREE.Vector3(f.to.x - f.from.x, f.from.y - f.to.y, f.to.z - f.from.z), long = d.length()
        m.position.set((f.from.x + f.to.x) / 2 - 960, 540 - (f.from.y + f.to.y) / 2, (f.from.z + f.to.z) / 2)
        m.scale.set(Math.max(1, long), f.wide, f.wide)
        if (long > 0) m.quaternion.setFromUnitVectors(AXIS, d.divideScalar(long))
        paint(m, f.colour, f.k)
        if (f.lamp && f.k > 0.004) ctx.light({ x: f.from.x, y: f.from.y, z: f.from.z + 6, colour: [f.colour[0] / 3, f.colour[1] / 3, f.colour[2] / 3], power: f.lamp * f.k, reach: 500 })
      } else if (f.kind === 'glow') {
        if (f.power > 0.004) ctx.light({ x: f.at.x, y: f.at.y, z: f.at.z + GLOW.over, colour: [f.colour[0] / 3, f.colour[1] / 3, f.colour[2] / 3], power: f.power, reach: f.reach })
      } else if (f.kind === 'puff') {
        const blending = f.add ? THREE.AdditiveBlending : THREE.NormalBlending
        if (f.flat) {
          const m = made.flats[flats] ?? (made.flats[flats] = lit(made.plane, o))
          flats++
          const mat = m.material as THREE.MeshBasicMaterial
          if (!mat.map) { mat.map = softMap(); mat.needsUpdate = true }
          mat.blending = blending
          m.position.set(f.at.x - 960, 540 - f.at.y, f.at.z)
          m.scale.set(f.r, f.r, 1)
          paint(m, f.colour, f.k)
        } else {
          let m = made.puffs[puffs]
          if (!m) { m = made.puffs[puffs] = new THREE.Sprite(new THREE.SpriteMaterial({ map: softMap(), transparent: true, depthWrite: false, toneMapped: false, fog: false })); m.frustumCulled = false; o.add(m) }
          puffs++
          m.material.blending = blending
          m.material.color.setRGB(f.colour[0], f.colour[1], f.colour[2])
          m.material.opacity = clamp(f.k)
          m.visible = f.k > 0.004
          m.position.set(f.at.x - 960, 540 - f.at.y, f.at.z)
          m.scale.set(f.r * 2, f.r * 2, 1)
        }
      } else if (f.kind === 'ring') {
        const m = made.rings[rings] ?? (made.rings[rings] = lit(made.ring, o))
        rings++
        m.position.set(f.at.x - 960, 540 - f.at.y, f.at.z + 1.5)
        m.scale.set(f.r, f.r, 1)
        paint(m, f.colour, f.k)
      } else {
        const m = made.balls[balls] ?? (made.balls[balls] = lit(made.ball, o))
        balls++
        m.position.set(f.at.x - 960, 540 - f.at.y, f.at.z)
        m.scale.setScalar(f.r)
        paint(m, f.colour, f.k)
        if (f.lamp && f.k > 0.004) ctx.light({ x: f.at.x, y: f.at.y, z: f.at.z + 6, colour: [f.colour[0] / 3, f.colour[1] / 3, f.colour[2] / 3], power: f.lamp * f.k, reach: f.r * 6 })
      }
    }
  },
  drop(o: THREE.Object3D): void {
    const made = o.userData.fire as Lit | undefined
    if (!made) return
    for (const m of [...made.bars, ...made.rings, ...made.balls, ...made.puffs, ...made.flats]) (m.material as THREE.Material).dispose()
    made.plane.dispose()
    soft?.dispose()
    soft = null
    made.box.dispose()
    made.ring.dispose()
    made.ball.dispose()
  }
}
export const parts: Record<string, PartMaker> = { [FIRE]: fire }

// A stamp of the foot: one round soft burst low at the foot, orange, with a small white heart, strongest on the beat and gone in a few frames.
export const STAMP = { r: 150, heart: 0.25, frames: 8, over: 30, colour: [3, 1, 0.2] } as const
export const stamp = (n: number, on: number, at: { x: number; y: number }, out: Flame[]): void => {
  const k = n - on
  if (k < 0 || k >= STAMP.frames) return
  const b = k / STAMP.frames, to = { x: at.x, y: at.y, z: STAMP.over }
  out.push({ kind: 'puff', at: to, r: STAMP.r * (0.6 + 0.4 * ease(b)), colour: STAMP.colour, k: 0.9 * (1 - b), add: true })
  out.push({ kind: 'puff', at: { ...to, z: to.z + 1 }, r: STAMP.r * STAMP.heart, colour: HOT, k: (1 - b) * (1 - b), add: true })
}
// A stamp's dust, in place of the burst: a low orange flash squeezed out round the foot and gone in a few frames, chips of the floor thrown outward
// that come to lie, grey dust that drifts and thins, and a dark mark on the floor; the chips and the mark stay until `until`. No light of its own.
export const STOMP = { flash: 5, lobes: 5, out: 22, r: 20, low: 8, colour: [1, 0.42, 0.06], chips: 7, flies: 12, far: [34, 78], high: 30, long: 7, wide: 3.5, stone: [0.3, 0.29, 0.28], dust: 18, puffs: 4, drift: 46, grey: [0.5, 0.48, 0.45], mark: 30, soot: [0.03, 0.025, 0.02], dark: 0.6 } as const
export const stomp = (n: number, on: number, at: { x: number; y: number }, until: number, out: Flame[]): void => {
  const k = n - on
  if (k < 0 || n >= until) return
  out.push({ kind: 'puff', at: { x: at.x, y: at.y, z: 2 }, r: STOMP.mark, colour: STOMP.soot, k: STOMP.dark * ease(k / 2), flat: true })
  const c = clamp(k / STOMP.flies), gone = 1 - (1 - c) * (1 - c)
  for (let i = 0; i < STOMP.chips; i++) {
    const a = (i / STOMP.chips) * 2 * Math.PI + on * 1.7, share = (i * 0.618) % 1, far = mix(STOMP.far[0], STOMP.far[1], share) * gone
    const z = 2 + STOMP.high * (0.5 + share) * 4 * c * (1 - c), dx = Math.cos(a), dy = Math.sin(a)
    out.push({ kind: 'bar', from: { x: at.x + dx * far, y: at.y + dy * far, z }, to: { x: at.x + dx * (far + STOMP.long), y: at.y + dy * (far + STOMP.long), z: z + STOMP.long * (1 - c) }, wide: STOMP.wide, colour: STOMP.stone, k: 1 })
  }
  const d = k / STOMP.dust
  if (d < 1) for (let i = 0; i < STOMP.puffs; i++) {
    const a = ((i + 0.5) / STOMP.puffs) * 2 * Math.PI + on, far = STOMP.out + STOMP.drift * ease(d)
    out.push({ kind: 'puff', at: { x: at.x + Math.cos(a) * far, y: at.y + Math.sin(a) * far, z: STOMP.low + 14 * d }, r: STOMP.r * (0.8 + 1.1 * ease(d)), colour: STOMP.grey, k: 0.42 * ease(d * 6) * (1 - d) })
  }
  const b = k / STOMP.flash
  if (b < 1) for (let i = 0; i < STOMP.lobes; i++) {
    const a = (i / STOMP.lobes) * 2 * Math.PI + on, far = STOMP.out * (0.5 + 0.5 * ease(b))
    out.push({ kind: 'puff', at: { x: at.x + Math.cos(a) * far, y: at.y + Math.sin(a) * far, z: STOMP.low }, r: STOMP.r * (0.7 + 0.3 * ease(b)), colour: STOMP.colour, k: 0.85 * (1 - b) })
  }
}
// The thrown plate catches the light as it flies: a small hot glint rides it from the leg to where it lies, with a short tail.
export const GLINT = { r: 16, tail: 0.14, wide: 4 } as const
export const glint = (n: number, on: number, from: Spot, to: Spot, out: Flame[]): void => {
  const k = n - on
  if (k < 0 || k >= SHED.flight) return
  const p = (u: number): Spot => ({ x: mix(from.x, to.x, u), y: mix(from.y, to.y, u), z: mix(from.z, to.z + SHED.lies, u) + SHED.high * 4 * u * (1 - u) })
  const u = k / SHED.flight
  out.push({ kind: 'bar', from: p(Math.max(0, u - GLINT.tail)), to: p(u), wide: GLINT.wide, colour: HOT, k: 0.6 })
  out.push({ kind: 'puff', at: p(u), r: GLINT.r, colour: WHITE, k: 0.85, add: true }, { kind: 'glow', at: p(u), colour: HOT, power: 0.4, reach: 160 })
}
// A seat tearing: a small hot burst and a fan of thin short sparks thrown one way over the page, each thinner toward its tail.
export const SHOWER = { frames: 7, sparks: 7, far: 110, fan: 0.8, tail: 0.22, wide: 1.1, burst: 16, high: 46 } as const
export const shower = (n: number, on: number, at: Spot, away: number, out: Flame[]): void => {
  const k = n - on
  if (k < 0 || k >= SHOWER.frames) return
  const b = (k + 1) / SHOWER.frames
  out.push({ kind: 'puff', at, r: SHOWER.burst * (0.5 + 0.5 * ease(b)), colour: HOT, k: 0.8 * (1 - b), add: true })
  for (let i = 0; i < SHOWER.sparks; i++) {
    const a = away + SHOWER.fan * (((i + 0.5) / SHOWER.sparks) * 2 - 1), far = SHOWER.far * (0.55 + (0.45 * ((i * 3) % SHOWER.sparks)) / SHOWER.sparks)
    const p = (u: number): Spot => ({ x: at.x + Math.cos(a) * far * u, y: at.y + Math.sin(a) * far * u, z: Math.max(0, at.z + SHOWER.high * (0.4 + (0.6 * ((i * 5) % SHOWER.sparks)) / SHOWER.sparks) * 4 * u * (1 - u)) })
    const tail = Math.max(0, b - SHOWER.tail), half = (tail + b) / 2
    out.push({ kind: 'bar', from: p(tail), to: p(half), wide: SHOWER.wide / 2, colour: HOT, k: 0.5 * (1 - b) }, { kind: 'bar', from: p(half), to: p(b), wide: SHOWER.wide, colour: HOT, k: 0.9 * (1 - b) })
  }
}
// A plate bursting off: a hot burst with a white core, and sparks thrown out from the place, each on its own low arc, for a few frames.
export const sparks = (n: number, on: number, at: Spot, out: Flame[]): void => {
  const k = n - on
  if (k < 0 || k >= SHED.frames) return
  const b = k / SHED.frames
  out.push({ kind: 'puff', at, r: SHED.burst * (0.5 + 0.5 * ease(b)), colour: HOT, k: 0.9 * (1 - b), add: true })
  out.push({ kind: 'puff', at, r: SHED.burst * 0.4, colour: WHITE, k: (1 - b) * (1 - b), add: true })
  out.push({ kind: 'glow', at, colour: HOT, power: ROCKET.lamp * (1 - b), reach: SHED.burst * ROCKET.lit })
  for (let i = 0; i < SHED.sparks; i++) {
    const a = (i / SHED.sparks) * 2 * Math.PI + i * 0.7, up = 0.4 + (0.6 * ((i * 5) % SHED.sparks)) / SHED.sparks
    const p = (u: number): Spot => ({ x: at.x + Math.cos(a) * SHED.far * u, y: at.y + Math.sin(a) * SHED.far * u * 0.6, z: Math.max(0, at.z * (1 - u * u) + SHED.high * up * 4 * u * (1 - u)) })
    out.push({ kind: 'bar', from: p(Math.max(0, b - SHED.tail)), to: p(b), wide: SHED.wide, colour: HOT, k: 0.8 * (1 - b) })
  }
}
