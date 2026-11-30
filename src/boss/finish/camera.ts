import { config } from '../../config'
import { at as standAt, feetFor, longArms, palmsAt, POSES, STAND } from '../../cursor/stand/rig'

export { feetFor }
import { ARENA, EYE, PANES, PILLARS } from '../../arena/layout'
import { project, toWorld } from '../../stage/camera'
import type { CameraPose } from '../../stage/types'
import { CAMERA, CLOSE, LAST, SHOUT } from '../tune'
import { FIRE, SCALE } from './acting'

type V3 = [number, number, number]
export interface Rig { at: V3; az: number; el: number; tall: number; fov: number; sharp?: V3; open?: number; room?: number; glass?: number; fade?: readonly string[]; faded?: number }
export interface Key { at: readonly [number, number, number]; az: number; el: number; tall: number; fov: number }
// kick: s after the fire mark at which the view is thrown back: 0 where the beam leaves on the mark. due: the time the view from behind closes in toward: the fire mark, or where it is expected while it is not there yet.
export interface Marks { arms: number; turn: number; fire: number; round: number; kick?: number; due?: number; film?: boolean }
export type ViewName = 'above' | 'charge' | 'fire' | 'blast' | 'end'
export interface Shot { pose: CameraPose; rig: Rig; low: number; tip: number; view: ViewName; glare: number }

const RAD = Math.PI / 180
const clamp = (v: number): number => Math.min(1, Math.max(0, v))
const smooth = (v: number): number => { const t = clamp(v); return t * t * (3 - 2 * t) }
const ease = (t: number, from: number, to: number): number => smooth((t - from) / (to - from))
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const glide = (v: number, e: number): number => { const k = clamp(v); return k < e ? (k * k) / (2 * e * (1 - e)) : k > 1 - e ? 1 - ((1 - k) * (1 - k)) / (2 * e * (1 - e)) : (k - e / 2) / (1 - e) }

export const ABOVE: Rig = { at: toWorld(CLOSE.x + CLOSE.w / 2, CLOSE.y + CLOSE.h / 2, 0), az: -90, el: 90, tall: CLOSE.h, fov: config.cameras.home.fovDeg }
export const FEET = ((): V3 => { const f = feetFor({ x: LAST.stand[0], y: LAST.stand[1] }); return toWorld(f.x, f.y, 0) })()
// The place between the two palms at the fire, from the feet, as the figure stands for a low lens: the acting helper's palmsAt on the fire's pose with the arms long. The fire's rows are framed from it.
export const PALMS = ((): V3 => {
  const f = feetFor({ x: LAST.stand[0], y: LAST.stand[1] })
  const p = palmsAt({ ...standAt(longArms(POSES.fire, FIRE.arm[0], FIRE.arm[1], 1), f.x, f.y), scale: SCALE, tip: CAMERA.upright })!
  const w = toWorld(p.x, p.y, p.z)
  return [w[0] - FEET[0], w[1] - FEET[1], w[2] - FEET[2]]
})()
const palms = (dx: number, dy: number, dz: number): V3 => [PALMS[0] + dx, PALMS[1] + dy, PALMS[2] + dz]

export const keyAt = (k: Key, feet: V3 = FEET): Rig => ({ at: [feet[0] + k.at[0], feet[1] + k.at[1], feet[2] + k.at[2]], az: k.az, el: k.el, tall: k.tall, fov: k.fov })

const soon = (k: number, by: number): number => 1 - (1 - k) ** by
const late = (k: number, by: number): number => k ** by

export const mixRig = (a: Rig, b: Rig, k: number, at = k, el = k, lens = k, az = k): Rig => (k <= 0 ? a : k >= 1 ? b : {
  at: [lerp(a.at[0], b.at[0], at), lerp(a.at[1], b.at[1], at), lerp(a.at[2], b.at[2], at)],
  az: lerp(a.az, b.az, az), el: lerp(a.el, b.el, el), tall: Math.exp(lerp(Math.log(a.tall), Math.log(b.tall), lens)), fov: lerp(a.fov, b.fov, lens)
})

export const lowOf = (r: Rig): number => 1 - smooth((r.el - CAMERA.lowEl[0]) / (CAMERA.lowEl[1] - CAMERA.lowEl[0]))

export function poseOf(r: Rig, shake: readonly [number, number] = [0, 0]): CameraPose {
  const az = r.az * RAD
  const el = r.el * RAD
  const d = r.tall / 2 / Math.tan((r.fov * RAD) / 2)
  const ce = Math.cos(el), se = Math.sin(el), ca = Math.cos(az), sa = Math.sin(az)
  const up: V3 = [-se * ca, -se * sa, ce]
  const right: V3 = [-sa, ca, 0]
  const at: V3 = [r.at[0] + right[0] * shake[0] + up[0] * shake[1], r.at[1] + right[1] * shake[0] + up[1] * shake[1], r.at[2] + up[2] * shake[1]]
  const low = lowOf(r)
  const pose: CameraPose = { eye: [at[0] + ce * ca * d, at[1] + ce * sa * d, at[2] + se * d], target: at, up, fov: r.fov }
  if (low > 0 && CAMERA.open > 0) { pose.focus = r.sharp ? Math.hypot(pose.eye[0] - r.sharp[0], pose.eye[1] - r.sharp[1], pose.eye[2] - r.sharp[2]) : d; pose.aperture = CAMERA.open * low * (r.open ?? 1) }
  return pose
}

const shot = (rig: Rig, view: ViewName, shake: readonly [number, number] = [0, 0], glare = 0): Shot => {
  const low = lowOf(rig)
  return { pose: poseOf(rig, shake), rig, low, tip: CAMERA.upright * low, view, glare }
}

// The film's own shots of the fight: a table on the page's clock, the one `finishShot` counts on. Between its rows the page is seen straight down. A row lasts 12 frames or more and stands 12 frames or more from the next (tests/k-fight-shots.test.ts).
export type FightLens = 'up' | 'over' | 'tilt'
export interface FightRow { name: string; from: number; until: number; lens: FightLens }
export const FIGHT = {
  on: true,
  rows: [{ name: 'blast', from: 27.7833, until: 28.3833, lens: 'tilt' }] as FightRow[],
  up: { behind: 170, high: 34, look: 95, fov: 50 },
  over: { behind: 230, el: 30, look: 12, fov: 45 },
  tilt: { at: [0, -30, 0] as V3, az: -90, el: 35, tall: 1150, fov: 40 }
}

// `up`: low behind the arrow, looking up at the boss. `over`: behind and above the boss, down at the arrow. `tilt`: the whole arena from its near side.
export function fightRig(lens: FightLens, arrow: V3, boss: V3): Rig {
  if (lens === 'tilt') return { ...FIGHT.tilt }
  const [from, to, p] = lens === 'up' ? [boss, arrow, FIGHT.up] as const : [arrow, boss, FIGHT.over] as const
  const d = Math.hypot(to[0] - from[0], to[1] - from[1]) + p.behind
  const el = lens === 'up' ? Math.asin(Math.max(-1, Math.min(1, (FIGHT.up.high - FIGHT.up.look) / d))) / RAD : FIGHT.over.el
  return { at: [from[0], from[1], p.look], az: Math.atan2(to[1] - from[1], to[0] - from[0]) / RAD, el, tall: 2 * d * Math.tan((p.fov * RAD) / 2), fov: p.fov }
}

export const fightRow = (row: number): FightRow | null => (FIGHT.on ? FIGHT.rows.find((r) => row >= r.from && row < r.until) ?? null : null)

// `row`: the clock of the frame's first step, so that every sample of one frame's shutter is in the same row.
export function fightShot(row: number, arrow: V3, boss: V3): Shot | null {
  const r = fightRow(row)
  return r ? shot(fightRig(r.lens, arrow, boss), 'charge') : null
}

let fightLow = 0
export const fightLowNow = (): number => fightLow
export const setFightLow = (k: number): void => { fightLow = k }

export const marksOf = (film: boolean, arms: number, thrust: number, fire: number, lead?: number): Marks => {
  const kick = lead === undefined ? (film ? 0 : CAMERA.back[0]) : lead > 0 ? CAMERA.back[0] : 0
  if (film) return { arms, turn: arms + SHOUT.fire - SHOUT.arms - CAMERA.ahead, fire, round: CAMERA.round, kick, due: arms + SHOUT.fire - SHOUT.arms, film: true }
  const turn = thrust >= 0 ? thrust : fire
  return { arms, turn, fire, round: CAMERA.roundLive, kick, due: fire >= 0 ? fire : thrust >= 0 ? thrust + CAMERA.roundLive : -1 }
}

export const LAST_LOW = CAMERA.rise[1] + CAMERA.hold + CAMERA.turn
export const LAST_CUT = CAMERA.climb[1] + CAMERA.climbTurn
const cutting = (m: Marks): boolean => SHOTS.on && (!!m.film || SHOTS.live)
// The rise of the cut path, s after the fire mark. On the live site it ends where the arrow sets off again, so that no event of the page moves.
export const climbOf = (m: Marks): readonly [number, number] => (m.film ? CAMERA.climb : [CAMERA.climb[0], Math.max(CAMERA.climb[0] + 0.2, Math.min(CAMERA.climb[1], SHOUT.gone - SHOUT.fire + LAST.wait))])
export const lastLow = (m: Marks): number => (cutting(m) ? climbOf(m)[1] + CAMERA.climbTurn : LAST_LOW)

export const over = (time: number, m: Marks): boolean => m.arms < 0 || time <= m.arms + CAMERA.down[0] || (m.fire >= 0 && time >= m.fire + lastLow(m))

export const TOP: Rig = { at: [FEET[0] + CAMERA.top.at[0], FEET[1] + CAMERA.top.at[1], CAMERA.top.at[2]], az: CAMERA.top.az, el: 90, tall: CAMERA.top.tall, fov: ABOVE.fov }

const HALF = 55
export const sideOf = (r: Rig): number => {
  const e = poseOf(r).eye
  const a = STAND.rise + CAMERA.upright * lowOf(r)
  const v: V3 = [e[0] - FEET[0], e[1] - FEET[1] - HALF * Math.cos(a), e[2] - HALF * Math.sin(a)]
  return Math.asin((-v[1] * Math.sin(a) + v[2] * Math.cos(a)) / Math.hypot(v[0], v[1], v[2])) / RAD
}

const orbit = (k: number): Rig => mixRig(keyAt(CAMERA.charge), keyAt(CAMERA.fire), k, soon(k, CAMERA.lead), k, late(k, CAMERA.lag))
export const THIN = ((): [number, number] => {
  let from = 1
  let to = 0
  for (let i = 0; i <= 4000; i++) {
    if (Math.abs(sideOf(orbit(i / 4000))) >= CAMERA.thin) continue
    from = Math.min(from, i / 4000)
    to = Math.max(to, i / 4000)
  }
  return [from, to]
})()

export const whip = (u: number, round: number): { k: number; glare: number } => {
  const step = 1 / 60 / round
  const a = CAMERA.cross - (CAMERA.whip * step) / 2
  const b = a + CAMERA.whip * step
  const k = u <= 0 ? 0 : u >= 1 ? 1 : u < a ? THIN[0] * (u / a) ** 2 : u <= b ? lerp(THIN[0], THIN[1], (u - a) / (b - a)) : 1 - (1 - THIN[1]) * ((1 - u) / (1 - b)) ** 2
  const g = CAMERA.glare
  const glare = Math.min(ease(u, a - g[0] * step, a - g[1] * step), 1 - ease(u, b + g[2] * step, b + g[3] * step))
  return { k, glare }
}

// The film's shots, cut one to the next: one table. A row begins `from` seconds after its mark and lasts until the next row; a row without keys is the one-take path. Each lasts 12 frames or more.
export interface Row { name: string; after: 'arms' | 'fire'; from: number; view: ViewName; a?: Key; b?: Key; ease?: 'smooth' | 'square' | 'out' | 'in' | 'lift'; tilt?: number; swing?: number; near?: { by: number; over: number; at: V3 }; dive?: boolean; sharp?: readonly [number, number, number]; open?: number; room?: number; dusk?: readonly [number, number]; glass?: number; fade?: readonly string[]; lit?: number }
const wider = (k: Key, by: number): Key => ({ ...k, tall: k.tall * by })
const UPRIGHT = -95
const APART: Key = { at: [392, 92, 30], az: -245, el: 42, tall: 600, fov: 50 }
const ROWS: Row[] = [
  { name: 'dive', after: 'arms', from: 0, view: 'charge', dive: true, fade: ['pane.0', 'pane.1'] },
  { name: 'face', after: 'arms', from: 0.5, view: 'charge', a: wider(CAMERA.charge, 1.12), b: wider(CAMERA.charge, 0.92), glass: 0.2, fade: ['pane.0', 'pane.1'] },
  { name: 'wide', after: 'arms', from: 1.9, view: 'charge', a: { at: [0, 0, 116], az: -318, el: -8.4, tall: 380, fov: 60 }, b: { at: [0, 0, 84], az: -314, el: -8.4, tall: 240, fov: 60 }, room: 0.2, fade: ['pane.0', 'pane.1'] },
  { name: 'behind', after: 'fire', from: 0, view: 'fire', a: { at: palms(150, 0, 62), az: -216, el: 16, tall: 620, fov: 58 }, b: { at: palms(150, 0, 66), az: -218, el: 17, tall: 740, fov: 58 }, ease: 'out', near: { by: 0.3, over: 8 / 60, at: palms(90, 0, 5) }, sharp: [150, 1, 52], open: 0.3, dusk: [0.2, 5 / 60], glass: 0.25, fade: ['pane.0', 'pane.1', 'pillar.1', 'shards'] },
  { name: 'room', after: 'fire', from: 26 / 60, view: 'fire', a: { at: palms(130, 35, 135), az: 97, el: 8, tall: 520, fov: 44 }, b: { at: palms(120, 35, 127), az: 97, el: 8, tall: 480, fov: 44 }, ease: 'in', glass: 0.25, fade: ['pane.0', 'pane.1', 'pillar.1', 'shards'] },
  { name: 'hit', after: 'fire', from: 92 / 60, view: 'fire', a: { at: [392, 92, 40], az: 72, el: 21, tall: 500, fov: 50 }, b: { at: [392, 92, 40], az: 66, el: 23, tall: 540, fov: 50 }, sharp: [392, 92, 40], open: 0.3, glass: 0.25, fade: ['pane.1'] },
  { name: 'apart', after: 'fire', from: 141 / 60, view: 'fire', a: { at: [392, 92, 30], az: -240, el: 38, tall: 560, fov: 50 }, b: APART, sharp: [392, 92, 30], open: 0.3, glass: 0.25, fade: ['pane.1'] },
  { name: 'rise', after: 'fire', from: CAMERA.climb[0], view: 'end', a: APART, b: { at: CAMERA.top.at, az: UPRIGHT, el: 90, tall: CAMERA.top.tall, fov: ABOVE.fov }, ease: 'lift', tilt: 4.5, swing: 0.2, glass: 0.25, fade: ['pane.1'] },
  { name: 'top', after: 'fire', from: CAMERA.climb[1], view: 'above' }
]
// The film goes up while the beam burns: from the low look at the boss as the shield breaks it rises through the second break and is above for the last three, wide enough for the arrow, the beam and the boss, then closes on the boss until the old rise would have ended. The live site keeps its rows.
// `lit`: from above the room is given light back while the beam burns, this many times what the beam leaves it, so that the seams and what flies are seen (a `room` over 1; the ground's own module takes it off again as the beam thins).
const OVER: Key = { at: [CAMERA.top.at[0] - 150, CAMERA.top.at[1] - 40, 0], az: -68, el: 90, tall: 620, fov: ABOVE.fov }
const EARLY = { rise: 92 / 60, top: 137 / 60, close: 205 / 60, lit: 24 }
const FILM_ROWS: Row[] = [
  ...ROWS.filter((r) => r.after === 'arms' || ['behind', 'room'].includes(r.name)),
  { name: 'rise', after: 'fire', from: EARLY.rise, view: 'end', a: ROWS.find((r) => r.name === 'hit')!.a!, b: OVER, ease: 'lift', tilt: 2, swing: 0.2, glass: 0.25, fade: ['pane.1'], lit: EARLY.lit },
  { name: 'over', after: 'fire', from: EARLY.top, view: 'end', a: OVER, b: { ...OVER, az: UPRIGHT }, ease: 'smooth', glass: 0.25, lit: EARLY.lit },
  { name: 'close', after: 'fire', from: EARLY.close, view: 'end', a: { ...OVER, az: UPRIGHT }, b: { at: CAMERA.top.at, az: UPRIGHT, el: 90, tall: CAMERA.top.tall, fov: ABOVE.fov }, ease: 'smooth', glass: 0.25, lit: EARLY.lit },
  { name: 'top', after: 'fire', from: CAMERA.climb[1], view: 'above' }
]
// `live`: the live site takes the rows after the fire as the film does, for a hold, a click and the blast that goes by itself; before the fire it keeps its one take, and its rise ends as the visitor gets the arrow back (`climbOf`).
export const SHOTS = { on: true, live: true, rows: ROWS, film: FILM_ROWS, shake: 1.6, beat: 2.4, beatDies: 0.12 }
export const rowOf = (name: string, film = false): Row => (film ? SHOTS.film : SHOTS.rows).find((r) => r.name === name)!
// The second after the fire mark at which the view begins to go up.
export const riseFrom = (m: Marks): number => (!cutting(m) ? CAMERA.rise[0] : m.film ? EARLY.rise : climbOf(m)[0])

const levelAt = (t: number, whole: number): number => clamp(0.5 * (t / whole) + (0.5 * SHOUT.beats.filter((b) => b <= t).length) / SHOUT.beats.length)

const FPS = config.film.fps
// Whole frames since a mark. EDGE is the share of a frame added before the count, a mark: the film's marks are set on steps of the stage, not on frames, and with these every sample of one frame's shutter is in the same row (looked at on draft renders of the frames each side of every cut).
const EDGE = { arms: 0.5, fire: 1e-4 }
const tick = (v: number, edge: number): number => Math.floor(v * FPS + edge)

function cutAt(t: number, f: number, frames: number, fired: boolean, whole: number, top: number, film = false): { rig: Rig; view: ViewName } | null {
  const rows = (film ? SHOTS.film : SHOTS.rows).filter((r) => r.after === (fired ? 'fire' : 'arms')).map((r) => (r.name === 'top' ? { ...r, from: top } : r))
  const now = Math.max(0, fired ? f : t)
  let at = -1
  for (let i = 0; i < rows.length; i++) if (frames >= Math.round(rows[i]!.from * FPS)) at = i
  const row = rows[at]
  if (!row) return null
  const until = at + 1 < rows.length ? rows[at + 1]!.from : fired ? row.from + 1 : whole
  const u = clamp((now - row.from) / Math.max(1e-6, until - row.from))
  const next = rows[at + 1]
  if (row.dive && next?.a) {
    const to = keyAt(next.a)
    const down = smooth(u)
    return { rig: { ...mixRig(ABOVE, to, down, soon(down, CAMERA.dive[0]), late(down, CAMERA.dive[1])), az: lerp(ABOVE.az, to.az, soon(down, CAMERA.swing)), ...(row.fade ? { fade: row.fade, faded: smooth(u * 1.6) } : {}) }, view: row.view }
  }
  if (!row.a) return null
  const lens = (r: Rig): Rig => ({ ...r, ...(row.sharp ? { sharp: [FEET[0] + row.sharp[0], FEET[1] + row.sharp[1], FEET[2] + row.sharp[2]] as V3, open: row.open ?? 1 } : {}), ...(row.room !== undefined ? { room: row.room } : {}), ...(row.dusk ? { room: row.dusk[0] + (1 - row.dusk[0]) * clamp((now - row.from) / row.dusk[1]) ** 2 } : {}), ...(row.glass !== undefined ? { glass: row.glass } : {}), ...(row.fade ? { fade: row.fade } : {}), ...(row.lit ? { room: row.lit } : {}) })
  const k = row.ease === 'smooth' ? smooth(u) : row.ease === 'square' ? u * u : row.ease === 'out' ? 1 - (1 - u) ** 2 : row.ease === 'in' ? (u < 0.25 ? 2 * u * u : u - 0.125) / 0.875 : u
  const a = keyAt(row.a)
  const b = keyAt(row.b ?? row.a)
  if (row.ease === 'lift') {
    const up = smooth(u)
    const r = mixRig(a, b, up, soon(up, CAMERA.lift), row.tilt ? late(up, row.tilt) : soon(up, CAMERA.lift), up, row.swing !== undefined ? glide(u, row.swing) : soon(up, CAMERA.lift))
    return { rig: { ...lens({ ...r, tall: r.tall * (1 + CAMERA.wide * Math.sin(Math.PI * up)) }), ...(row.fade ? { faded: 1 - smooth(u * 1.6 - 0.6) } : {}), ...(row.lit ? { room: 1 + (row.lit - 1) * up } : {}) }, view: row.view }
  }
  const near = row.near ? (1 - clamp((now - row.from) / row.near.over)) ** 2 : 0
  const to = row.near ? keyAt({ ...row.a, at: row.near.at }).at : a.at
  const mark = (i: 0 | 1 | 2): number => lerp(lerp(a.at[i], b.at[i], k), to[i], near)
  return { rig: lens({ at: [mark(0), mark(1), mark(2)], az: lerp(a.az, b.az, k), el: lerp(a.el, b.el, k), tall: lerp(a.tall, b.tall, k) * (1 - (row.near?.by ?? 0) * near), fov: lerp(a.fov, b.fov, k) }), view: row.view }
}

export function finishRig(time: number, m: Marks, row = time): { rig: Rig; view: ViewName; shake: [number, number]; glare: number } {
  const base = pathRig(time, m)
  if (!cutting(m)) return base
  const t = time - m.arms
  const fired = m.fire >= 0 && tick(row - m.fire, EDGE.fire) >= 0
  if (!m.film && !fired) return base
  const cut = cutAt(t, time - m.fire, fired ? tick(row - m.fire, EDGE.fire) : tick(row - m.arms, EDGE.arms), fired, m.fire >= 0 ? m.fire - m.arms : (m.due ?? Infinity) - m.arms, climbOf(m)[1], !!m.film)
  const rig = cut ? cut.rig : base.rig
  let shake = base.shake
  if (!fired && t > 0) {
    const whole = (m.due ?? m.fire) - m.arms
    const last = SHOUT.beats.filter((b) => b <= t).pop()
    const k = (SHOTS.shake * levelAt(t, whole) ** 2 + (last === undefined ? 0 : SHOTS.beat * Math.exp(-(t - last) / SHOTS.beatDies))) * (rig.tall / CAMERA.charge.tall) * lowOf(rig)
    shake = [k * (0.7 * Math.sin(t * 71) + 0.3 * Math.sin(t * 113 + 1)), k * (0.7 * Math.sin(t * 89 + 2) + 0.3 * Math.sin(t * 131))]
  } else if (cut && fired) {
    const b = time - m.fire
    const k = CAMERA.shake * Math.exp(-b / (CAMERA.shakeDies * 2)) * smooth(b / 0.05) * (rig.tall / CAMERA.blast.tall) * lowOf(rig)
    shake = [k * Math.sin(b * 83), k * Math.sin(b * 67 + 1.3)]
  }
  return { rig, view: cut ? cut.view : base.view, shake, glare: cut || t >= rowOf('face').from ? 0 : base.glare }
}

function pathRig(time: number, m: Marks): { rig: Rig; view: ViewName; shake: [number, number]; glare: number } {
  const t = time - m.arms
  const charge = keyAt(CAMERA.charge)
  const down = ease(t, CAMERA.down[0], CAMERA.down[1])
  let rig = mixRig(ABOVE, { ...charge, tall: charge.tall * (1 - CAMERA.push * smooth(t / CAMERA.pushOver)) }, down, soon(down, CAMERA.dive[0]), late(down, CAMERA.dive[1]))
  rig = { ...rig, az: lerp(ABOVE.az, charge.az, soon(down, CAMERA.swing)) }
  let view: ViewName = t <= CAMERA.down[0] ? 'above' : 'charge'
  let shake: [number, number] = [0, 0]
  let glare = 0
  if (m.turn >= 0 && time > m.turn) {
    const w = whip((time - m.turn) / m.round, m.round)
    rig = mixRig(rig, keyAt(CAMERA.fire), w.k, soon(w.k, CAMERA.lead), w.k, late(w.k, CAMERA.lag))
    glare = w.glare
    view = 'fire'
    // From the crossing behind the arrow to the fire mark the view closes in, slowly at first and the most as the beam leaves.
    const from = m.turn + CAMERA.cross * m.round
    const due = m.due ?? m.fire
    if (due > from) rig = { ...rig, tall: rig.tall * (1 - CAMERA.creep * clamp((Math.min(time, due) - from) / (due - from)) ** 2) }
  }
  if (m.fire >= 0 && time > m.fire) {
    const f = time - m.fire
    const kick = m.kick ?? CAMERA.back[0]
    const span = CAMERA.back[1] - CAMERA.back[0]
    // Thrown back on the mark itself, the view goes fastest on its first frame; where the beam leaves later it eases off as it did.
    rig = mixRig(rig, keyAt(CAMERA.blast), kick > 0 ? ease(f, kick, kick + span) : 1 - (1 - clamp(f / span)) ** 3)
    const rise = cutting(m) ? climbOf(m) : CAMERA.rise
    const up = ease(f, rise[0], rise[1])
    const top = cutting(m) ? { ...TOP, az: UPRIGHT } : TOP
    rig = mixRig(rig, top, up, soon(up, CAMERA.lift), soon(up, CAMERA.lift), up, soon(up, CAMERA.lift))
    if (up > 0 && up < 1) rig = { ...rig, tall: rig.tall * (1 + CAMERA.wide * Math.sin(Math.PI * up)) }
    const turn = cutting(m) ? glide((f - rise[1]) / CAMERA.climbTurn, CAMERA.ramp) : glide((f - rise[1] - CAMERA.hold) / CAMERA.turn, CAMERA.ramp)
    if (turn > 0) {
      const to = soon(turn, CAMERA.lift)
      const tall = Math.exp(lerp(Math.log(TOP.tall), Math.log(ABOVE.tall), late(turn, CAMERA.lift)))
      rig = { at: [lerp(TOP.at[0], ABOVE.at[0], to), lerp(TOP.at[1], ABOVE.at[1], to), 0], az: lerp(top.az, ABOVE.az, turn), el: 90, tall, fov: ABOVE.fov }
    }
    if (f > kick) {
      view = f < rise[0] ? 'blast' : up < 1 ? 'end' : 'above'
      const b = f - kick
      const k = CAMERA.shake * Math.exp(-b / CAMERA.shakeDies) * smooth(b / 0.05) * (1 - up)
      shake = [k * Math.sin(b * 83), k * Math.sin(b * 67 + 1.3)]
    }
  }
  return { rig, view, shake, glare }
}

export function finishShot(time: number, m: Marks, row = time): Shot | null {
  if (!CAMERA.on || over(time, m)) return null
  const r = finishRig(time, m, row)
  return shot(r.rig, r.view, r.shake, r.glare)
}

export const underOf = (time: number, m: Marks, row = time): number => (!CAMERA.on || m.fire < 0 || time <= m.fire + riseFrom(m) ? 0 : 1 - (finishShot(time, m, row)?.low ?? 0))

export function facing(from: Rig, feet: V3, k: number): Shot | null {
  if (!CAMERA.on || k <= 0) return null
  return shot(mixRig(from, keyAt(CAMERA.charge, feet), smooth(k)), 'charge')
}

export interface Rise { fists: number; burst: number; end: number }

export function riseRig(r: number, p: Rise, feet: V3, from: Rig): { rig: Rig; k: number } {
  const w = CAMERA.power
  const key = keyAt(w.key, feet)
  const k = Math.min(ease(r, p.fists, p.fists + w.down), 1 - glide((r - p.burst) / (p.end - p.burst), w.ramp))
  if (k <= 0) return { rig: from, k: 0 }
  const push = 1 - w.push * clamp((r - p.fists) / (p.burst - p.fists))
  const to = { ...key, tall: key.tall * push }
  const far = (from.tall / Math.tan((from.fov * RAD) / 2)) / (to.tall / Math.tan((to.fov * RAD) / 2))
  const lens = r > p.burst && far > 1 ? 1 - Math.log(1 + (far - 1) * (1 - k)) / Math.log(far) : k
  const rig = mixRig(from, to, k, soon(k, w.dive[0]), late(k, w.dive[1]), lens)
  return { rig: { ...rig, az: lerp(from.az, key.az, soon(k, w.swing)) }, k }
}

export function riseShot(r: number, p: Rise, feet: V3, from: Rig): Shot | null {
  if (!CAMERA.on) return null
  const at = riseRig(r, p, feet, from)
  return at.k <= 0 ? null : shot(at.rig, 'charge')
}

export interface Block { id: string; lo: V3; hi: V3 }
export const BLOCKS: Block[] = [
  ...PILLARS.map((p): Block => {
    const c = toWorld(p.x, p.y, 0)
    const h = ARENA.pillar.side / 2
    return { id: p.id, lo: [c[0] - h, c[1] - h, 0], hi: [c[0] + h, c[1] + h, ARENA.pillar.high] }
  }),
  ...PANES.map((p): Block => {
    const a = toWorld(p.x, p.y1, 0)
    const b = toWorld(p.x, p.y0, 0)
    const h = ARENA.pane.thick / 2
    return { id: p.id, lo: [a[0] - h, a[1], 0], hi: [b[0] + h, b[1], ARENA.pane.high] }
  })
]

const spotsAt = (feet: readonly number[], [half, high]: readonly [number, number]): V3[] => {
  const out: V3[] = []
  for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [0.03, 0.36, 0.7, 1]) out.push([feet[0]! + x * half * (z < 0.1 ? CAMERA.fade.feet : 1), feet[1]! + y * half * (z < 0.1 ? CAMERA.fade.feet : 1), z * high])
  return out
}
const SPOTS = spotsAt(FEET, [CAMERA.fade.body[0]!, CAMERA.fade.body[1]!])

export const nearOf = (eye: readonly number[], b: Block): number => Math.hypot(Math.max(0, b.lo[0] - eye[0]!, eye[0]! - b.hi[0]), Math.max(0, b.lo[1] - eye[1]!, eye[1]! - b.hi[1]), Math.max(0, b.lo[2] - eye[2]!, eye[2]! - b.hi[2]))

export function crosses(eye: readonly number[], to: readonly number[], b: Block): boolean {
  let t0 = 0
  let t1 = 1
  for (let i = 0; i < 3; i++) {
    const d = to[i]! - eye[i]!
    if (Math.abs(d) < 1e-9) {
      if (eye[i]! < b.lo[i]! || eye[i]! > b.hi[i]!) return false
      continue
    }
    const a = (b.lo[i]! - eye[i]!) / d
    const c = (b.hi[i]! - eye[i]!) / d
    t0 = Math.max(t0, Math.min(a, c))
    t1 = Math.min(t1, Math.max(a, c))
    if (t0 > t1) return false
  }
  return true
}

const tilt = (b: Block, low: number): [number, number] => [(1 - low) * (ARENA.leanX - (b.lo[0] + b.hi[0]) / 2 / EYE), (1 - low) * (ARENA.lean - (b.lo[1] + b.hi[1]) / 2 / EYE)]
const flat = (p: readonly number[], t: readonly [number, number]): V3 => [p[0]! - t[0] * p[2]!, p[1]! - t[1] * p[2]!, p[2]!]

const seen = (pose: CameraPose, b: Block, t: readonly [number, number]): boolean => {
  for (const x of [0, 0.5, 1]) for (const y of [0, 0.5, 1]) for (const z of [0, 0.34, 0.67, 1]) {
    const high = lerp(b.lo[2], b.hi[2], z)
    const p = project(pose, [lerp(b.lo[0], b.hi[0], x) + t[0] * high, lerp(b.lo[1], b.hi[1], y) + t[1] * high, high])
    if (p.depth > 0 && p.x >= 0 && p.x <= 1920 && p.y >= 0 && p.y <= 1080) return true
  }
  return false
}

export function hides(pose: CameraPose, b: Block, low: number, spots: readonly V3[] = SPOTS): boolean {
  const t = tilt(b, low)
  const eye = flat(pose.eye, t)
  return (nearOf(eye, b) < CAMERA.fade.near && seen(pose, b, t)) || spots.some((p) => crosses(eye, flat(p, t), b))
}

export function riseFades(r: number, p: Rise, feet: V3, from: Rig): Record<string, number> | null {
  if (!CAMERA.on) return null
  const n = Math.round(CAMERA.fade.over * 60)
  const spots = spotsAt(feet, CAMERA.power.body)
  let out: Record<string, number> | null = null
  for (let i = -n; i <= n; i++) {
    const s = riseShot(r + i / 60, p, feet, from)
    if (!s || s.low < CAMERA.power.low) continue
    const w = smooth(1 - Math.abs(i) / n)
    for (const b of BLOCKS) {
      if (w <= (out?.[b.id] ?? 0) || !hides(s.pose, b, s.low, spots)) continue
      out ??= {}
      out[b.id] = w
    }
  }
  return out
}

let kept: { time: number; row: number; m: Marks; out: Record<string, number> | null } | null = null

export function fadesOf(time: number, m: Marks, row = time): Record<string, number> | null {
  if (!CAMERA.on || m.arms < 0) return null
  if (kept && kept.time === time && kept.row === row && kept.m.arms === m.arms && kept.m.turn === m.turn && kept.m.fire === m.fire && kept.m.round === m.round && kept.m.kick === m.kick && kept.m.due === m.due) return kept.out
  const n = Math.round(CAMERA.fade.over * 60)
  let out: Record<string, number> | null = null
  for (let i = -n; i <= n; i++) {
    const at = time + i / 60
    if (m.fire >= 0 && at > m.fire) continue
    const s = finishShot(at, m, row + i / 60)
    if (!s || s.low <= 0) continue
    const k = smooth(1 - Math.abs(i) / n)
    if (k <= 0) continue
    for (const b of BLOCKS) {
      if (!hides(s.pose, b, s.low)) continue
      out ??= {}
      out[b.id] = Math.max(out[b.id] ?? 0, k)
    }
  }
  const now = finishShot(time, m, row)?.rig
  for (const id of now?.fade ?? []) {
    out ??= {}
    out[id] = Math.max(out[id] ?? 0, now?.faded ?? 1)
  }
  kept = { time, row, m, out }
  return out
}
