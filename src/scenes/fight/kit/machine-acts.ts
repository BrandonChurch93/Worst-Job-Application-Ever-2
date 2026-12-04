import { BRACE, ROAR, SLAMS, STAB, SWIPE, bossStandAt, headingAt, pinnedAt } from '../../../boss/film/act'
import { SLAM } from '../../../boss/film/breaks'
import { CUE, filmFrameNow, setFilmFrame } from '../../../boss/film/cues'
import { BIG } from '../../../boss/tune'
import type { ViewBig, ViewGun } from '../../../boss/view'
import type { Emitter } from '../../../real/types'
import { GRID, at } from '../clock'
import type { Spot } from '../contract'
import { BORROWED, viewOf, type Machine } from './machine-stand'
import { CALM, type MachineStates } from './machine-states'

// The machine's acts by name over a place (the boss helper's file). An act borrows the old body's move by a frame of the old film, read from the old
// film's own tables; where that frame is pinned to an old place, the whole body is carried to the place of the table of record. On a borrowed frame
// of the old fight everything of the old look but the body itself is hidden for that frame: the old floor marks, pits and fire lie at old places.
// Where the old frame turns the body by its own heading (the old strafe to the old crawl), the body is turned back about its own place.
export const LEFT = Math.PI
export const HULL = { z: 57, eye: { fore: 154, z: 230 }, button: { z: 133 }, bores: { fore: 115, z: 51, side: 29 }, foot: { fore: 161, side: 143 }, cannon: { back: 203, z: 105 }, spear: 271 } as const
const clamp = (u: number): number => Math.min(1, Math.max(0, u))
const mix = (a: number, b: number, u: number): number => a + (b - a) * clamp(u)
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

const strike = (n: number, beat: string, from: number, hit: number, end: number): number | null => {
  const f = hit + n - at(beat)
  return f >= from && f <= end ? f : null
}
// The old frame of a blow whose hit falls on a beat of the cut, or null while the blow is not on.
export const HIT = {
  slam: (n: number, beat: string): number | null => strike(n, beat, SLAM_FROM, SLAM_HIT, SLAM_END),
  swipe: (n: number, beat: string): number | null => strike(n, beat, SWIPE.from, SWIPE_HIT, SWIPE.down),
  spear: (n: number, beat: string): number | null => strike(n, beat, STAB.from, STAB.lands, STAB.down),
  recoil: (n: number, beat: string): number | null => { const k = n - at(beat); return k < 0 || k > BRACE.kick + BRACE.out ? null : k <= BRACE.kick ? CUE.POWERUP + k : RECOIL_END - BRACE.out + k - BRACE.kick }
} as const
export const first = (...frames: (number | null)[]): number => frames.find((f) => f !== null) ?? OLD.calm
// Risen and held from one beat, brought down so that the feet land on another.
export const rearThenSlam = (n: number, up: string, land: string): number | null => {
  if (n < at(up) || n > at(land) + SLAMS.settle) return null
  const down = HIT.slam(n, land)
  return down !== null && down >= SLAM_TOP + SLAMS.held ? down : Math.min(SLAM_TOP + SLAMS.held, SLAM_FROM + n - at(up))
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
export const beam = (n: number, s: { x: number; y: number; heading: number }, to: { x: number; y: number }, lit = true): ViewBig => {
  const from = pointOf(s, 0, 0, 0)
  return { tell: 1, aim: Math.atan2(to.y - from.y, to.x - from.x), firedAt: lit ? secondsOf(n) - 1 / GRID.fps : null, x0: from.x, y0: from.y, x1: to.x, y1: to.y, width: BIG.wide * 2 }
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

export function act(n: number, m: Machine, s: Stance, light?: (e: Emitter) => void): void {
  m.group.visible = s.hidden !== true
  if (s.hidden === true) return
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
  const view = viewOf({ x: place.x, y: place.y, heading: place.heading, form: 1, turret: s.turret ?? 0, rise: 1, stage: s.stage ?? 0, him, time: secondsOf(n) })
  view.boss.walked = s.walked ?? 0
  view.boss.vx = s.vx ?? 0
  view.boss.vy = s.vy ?? 0
  if (s.guns) view.boss.guns = [s.guns[0], s.guns[1]]
  if (s.big) view.boss.big = s.big
  const lamp = pin && light ? (e: Emitter): void => { const c = Math.cos(turn), k = Math.sin(turn), dx = e.x - pin.x, dy = e.y - pin.y; light({ ...e, x: s.x + c * dx - k * dy, y: s.y + k * dx + c * dy }) } : light
  const was = filmFrameNow()
  const things = m.look.object.children
  for (const o of things) if (o.userData.fightHid === true) { o.visible = true; o.userData.fightHid = false }
  setFilmFrame(old)
  try {
    m.look.pose(view, 1 / GRID.fps, lamp)
    if (old >= CUE.STRAFE) things.forEach((o, i) => { if (i > 0 && o.visible) { o.visible = false; o.userData.fightHid = true } })
    m.states.set({ ...CALM, ...s.states })
  } finally {
    setFilmFrame(was)
  }
}
