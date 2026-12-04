import { hash01 } from '../../core/random'
import { BARREL, FILM_BREAKS, SLAM, STRAFE, SWEEP, sweepAngleAt } from './breaks'
import type { BossView } from '../view'
import { FALLEN } from '../plan'
import { CUE, SAID, SCENE, cueEnd, filmFrameNow } from './cues'
import { fightPlaceAt } from '../fight/choreo'
import { fightClock, frameAt } from '../fight/score'

export const ROAR = { in: 10, held: 30, out: 14, cannon: 0.72, wind: 11, snap: 4, up: 12, hold: 23, fold: 0.5, spread: 0.36, over: 0.22, sink: 80, back: 130, rise: 70, fore: 120, dim: 0.33, part: 0.14, flare: 1.6, kick: [70, 5], jerk: 0.1, droop: 0.3, wings: [1, 5], settle: [14, 6], rattle: [8, 13.5, 9], shock: 12 } as const
export const SHOWN = { roll: 0.62, bow: 0.3, slam: 0.5, leg: 0.5, wing: 0.5 } as const
export const BRACE = { in: 16, out: 8, pitch: 0.17, dip: 46, back: 110, snarl: 0.5, kick: 5, rear: 0.24, away: 170, shut: 0.5, gold: [1, 0.78, 0.3] as [number, number, number], lamp: 2.6, reach: 900, near: 330, high: 260 } as const
export const roarAt = (frame: number): number => Math.max(0, Math.min(1, (frame - CUE.STAGE2) / ROAR.in, (CUE.STAGE2 + ROAR.in + ROAR.held + ROAR.out - frame) / ROAR.out))
const ease = (t: number): number => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k) }
const back = (t: number, c: number): number => { const k = Math.min(1, Math.max(0, t)) - 1; return 1 + (c + 1) * k * k * k + c * k * k }
export interface RoarAct { gather: number; lift: number; lit: number; fan(lag: number): number; wings: number; slit: number; kick: number; rattle(i: number): number }
export function roarAct(frame: number): RoarAct | null {
  const n = frame - CUE.STAGE2
  const end = ROAR.in + ROAR.held + ROAR.out
  if (n < 0 || n >= end) return null
  const kept = Math.min(1, (end - n) / ROAR.out)
  const wound = ease(n / (ROAR.wind - 1))
  const free = n - ROAR.wind
  const loose = Math.min(1, Math.max(0, (free + 1) / ROAR.snap))
  const held = n - ROAR.hold
  const shake = held < 0 ? 0 : ROAR.rattle[0] * Math.exp(-held / ROAR.rattle[2])
  return {
    gather: free < 0 ? wound : 1 - loose,
    lift: free < 0 ? 0 : Math.min(1, (free + 1) / (ROAR.snap - 1)) * (1 - ease((free - ROAR.up / 2) / (ROAR.up / 2))),
    lit: free < 0 ? 1 - (1 - ROAR.dim) * wound : 1,
    fan: (lag) => (free < 0 ? 0 : loose * (1 + ROAR.over * (1 - ease((held - ROAR.settle[0] * lag) / ROAR.settle[1])))) * kept,
    wings: (free < ROAR.wings[0] ? 0 : back((free - ROAR.wings[0]) / ROAR.wings[1], ROAR.over * 8)) * kept,
    slit: loose * kept,
    kick: free < 0 ? 0 : Math.exp(-free / ROAR.kick[1]),
    rattle: (i) => shake * Math.sin((2 * Math.PI * ROAR.rattle[1] * held) / SCENE.fps + i * 2.4)
  }
}
export const TUCK = { in: 14, out: 8, share: 0.42 } as const
export const DIE = { low: 0.1, every: 2, more: 0.85 } as const
export function dyingAt(frame: number): number {
  if (frame >= CUE.FALL && frame < CUE.ARMS && deathOn()) return 1 - ease((frame - CUE.FALL) / DEATH.fade)
  if (frame < CUE.DOWN) return 1
  if (frame >= CUE.ARMS) return 0
  const k = (frame - CUE.DOWN) / (CUE.ARMS - CUE.DOWN)
  return (1 - k) * (hash01(Math.floor(frame / DIE.every), 1, 99) < 0.15 + DIE.more * k ? DIE.low : 1)
}
export const tuckAt = (frame: number): number => TUCK.share * ease((frame - CUE.VOLLEY + TUCK.in) / TUCK.in) * (1 - ease((frame - CUE.FALL + TUCK.out) / TUCK.out))
export const recoilAt = (frame: number): number => Math.max(0, Math.min(1, (frame - CUE.POWERUP) / BRACE.kick, (CUE.ROUND2 - frame) / BRACE.out))
export const braceAt = (frame: number): number => Math.max(0, Math.min(1, (frame - CUE.TURN) / BRACE.in, (CUE.ROUND2 - frame) / BRACE.out))
export const ACT = { back: 8, hold: 20, rest: 180, tell: 40, aim: 30, rise: 96, keep: 10, stow: 28 } as const

const RAD = Math.PI / 180

export function headingAt(frame: number): number | null {
  if (frame < CUE.STRAFE || frame >= CUE.CRAWL) return null
  const turned = CUE.STRAFE + STRAFE.lead
  const start = SWEEP.from - 360
  const end = start + SWEEP.turn
  let deg: number
  if (frame < turned) deg = ACT.rest + (STRAFE.heading - ACT.rest) * ease((frame - CUE.STRAFE) / (turned - CUE.STRAFE))
  else if (frame < SAID.guarantee) deg = STRAFE.heading
  else if (frame < CUE.SWEEP - ACT.back) deg = STRAFE.heading + (start - STRAFE.heading) * ease((frame - SAID.guarantee) / (CUE.SWEEP - ACT.back - SAID.guarantee))
  else if (frame < CUE.SWEEP) deg = start
  else if (frame <= cueEnd('SWEEP')) deg = sweepAngleAt(frame) / RAD - 360
  else if (frame < CUE.HIT2 + ACT.hold) deg = end
  else deg = end + (ACT.rest - end) * ease((frame - CUE.HIT2 - ACT.hold) / (CUE.CRAWL - CUE.HIT2 - ACT.hold))
  return deg * RAD
}

export const SLAMS = { rise: 10, held: 4, strike: 2, settle: 8, lift: 230, leg: 300, far: 1, reach: 150, dip: 34 } as const
// The one centre of the slam for the boss, the floor and the arrow: the print of the foreleg that strikes (the first of the slam's two in the map of breaks), in page px.
const SLAM_PRINT = 0
export const slamTouch = (): { x: number; y: number } => { const b = FILM_BREAKS.filter((o) => o.cue === 'SLAM' && o.thing === 'crater')[SLAM_PRINT]!; return { x: b.x, y: b.y } }
// The film frame (with its fraction) on which the front of the slam reaches a page point; null where it never comes.
export function slamFrontAt(x: number, y: number): number | null {
  const t = slamTouch(), d = Math.hypot(x - t.x, y - t.y), S = SHOCK.slam
  return d >= S.far ? null : CUE.SLAM + SLAM.rear + S.long * (1 - Math.sqrt(1 - d / S.far))
}
export const FALLS = { legs: [0, 8, 24, 32], buckle: 10, nose: 0.3, roll: 0.1, drop: 36, flat: 0.03, bounce: 46, spring: 6, slide: 0.45, flop: 0.6, loose: 10, swing: 0.9, droop: 0.55, slow: 0.42, die: 26 } as const

export const SHOCK = { slam: { long: 30, far: 1000, high: [10, 5], even: 0, hold: 0.4 }, stage2: { long: 15, far: 1300, high: [14, 7], even: 1, hold: 0.75 } } as const
export function shockAt(frame: number, which: 'slam' | 'stage2' = 'slam'): { r: number; k: number; fade: number } | null {
  const s = SHOCK[which]
  const k = (frame - (which === 'slam' ? CUE.SLAM + SLAM.rear : CUE.STAGE2 + ROAR.shock)) / s.long
  if (k < 0 || k >= 1) return null
  return { r: s.far * (s.even * k + (1 - s.even) * (1 - (1 - k) * (1 - k))), k, fade: k < s.hold ? 1 : ((1 - k) / (1 - s.hold)) ** 2 }
}

export function slamAt(frame: number): { lift: number; leg: number; dip: number } {
  const k = frame - (CUE.SLAM + SLAM.rear - SLAMS.strike - SLAMS.held - SLAMS.rise)
  const up = SLAMS.rise + SLAMS.held
  if (k < 0 || k > up + SLAMS.strike + SLAMS.settle) return { lift: 0, leg: 0, dip: 0 }
  if (k <= SLAMS.rise) return { lift: ease(k / SLAMS.rise), leg: ease(k / SLAMS.rise), dip: 0 }
  if (k <= up) return { lift: 1, leg: 1, dip: 0 }
  if (k <= up + SLAMS.strike) { const t = (k - up) / SLAMS.strike; return { lift: 1 - t * t, leg: 1 - t * t, dip: 0 } }
  const t = (k - up - SLAMS.strike) / SLAMS.settle
  return { lift: 0, leg: 0, dip: Math.sin(Math.PI * Math.min(1, t)) * (1 - t) * 2 }
}

export const DEATH = { bar: '69.2+', reel: 24, tip: 39, barrel: 1.3, shear: 0, clear: 0, north: 60, lift: 100, loose: 3, legs: [0, 10, 28, 33] as readonly number[], buckle: 16, sag: 0.35, hang: 20, flat: 30, knock: 10, back: 110, noseUp: 0.5, hold: 10, out: 12, fade: 8, jolt: 0.07, shake: 6, slide: 2, outs: [210, 105], far: 90, burst: 0.08, bounce: 14, rattles: 10, capTilt: 1.1, capOff: 16, floor: 0.25, flare: 1.5, ashen: 6, shed: { up: 120, pull: 4400, fore: 300, out: 700 }, way: [0.997, 0.076] as readonly number[], swing: 13, die: 16, nose: 0.13, dip: 14, droop: 10, lit: [1.25, 0.2, 0.9, 0.15, 0.6, 0.1, 0.35, 0.05, 0.2] as readonly number[], eye: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0.3, 0.3, 1, 1, 0.2, 0.2, 0.7, 0.7, 0.12, 0.12, 0.4, 0.4] as readonly number[] } as const
export const deathOn = (): boolean => fightClock(CUE.FALL) !== CUE.FALL
export const hitOwn = (): number => frameAt(DEATH.bar)
export const strikeOwn = (): number => frameAt(DEATH.bar) + DEATH.reel + DEATH.tip
export const breakFile = (row: { arena: string; how: string }, file: number): number => (!deathOn() || row.how !== 'blown' ? file : row.arena === 'barrel.0' ? barrelFile(file) : row.arena === 'fall.0' ? deathFile(file) : row.arena === 'slab.middle' ? deathFile(file) - (CUE.DOWN - CUE.FALL) : file)
export function deathFile(file: number): number {
  if (file < CUE.VOLLEY || !deathOn()) return file
  const d = fightClock(file) - frameAt(DEATH.bar) - DEATH.reel, whole = CUE.DOWN - CUE.FALL
  return d < 0 ? file : Math.max(file, Math.min(CUE.ARMS - 1, CUE.FALL + (d < DEATH.tip ? (d * whole) / DEATH.tip : whole + d - DEATH.tip)))
}
export const lookFrameNow = (): number | null => { const f = filmFrameNow(); return f === null ? null : deathFile(f) }
export function barrelFile(file: number): number {
  if (file < CUE.VOLLEY || !deathOn()) return file
  const d = fightClock(file) - frameAt(DEATH.bar) - DEATH.shear, air = (BARREL.landAt - BARREL.shearAt) / DEATH.barrel
  return d < 0 ? file : Math.max(file, Math.min(BARREL.landAt + BARREL.skid, d <= air ? BARREL.shearAt + d * DEATH.barrel : BARREL.landAt + (d - air) * DEATH.slide))
}
export const barrelFrameNow = (): number | null => { const f = filmFrameNow(); return f === null ? null : barrelFile(f) }
export function reelAt(file: number): { x: number; y: number; pitch: number; dip: number } {
  const R = DEATH, d = file < CUE.VOLLEY || !deathOn() ? -1 : file >= CUE.FALL ? R.reel : fightClock(file) - frameAt(R.bar)
  if (d < 0) return { x: 0, y: 0, pitch: 0, dip: 0 }
  const keep = file >= CUE.FALL ? Math.pow(1 - Math.min(1, (file - CUE.FALL) / (CUE.DOWN - CUE.FALL)), 3) : 1, k = (1 - Math.pow(1 - Math.min(1, d / R.knock), 2)) * R.back * keep
  const rock = d < R.reel ? Math.sin((2 * Math.PI * d) / R.swing) * Math.exp(-d / R.die) * (1 - Math.pow(d / R.reel, 3)) : 0
  return { x: R.way[0]! * k, y: R.way[1]! * k, pitch: R.nose * rock, dip: R.dip * Math.abs(rock) }
}
export function fallAt(frame: number): { legs: number[]; pitch: number; roll: number; sink: number; hop: number; swing: number; droop: number } | null {
  const k = frame - CUE.FALL
  if (k < 0) return null
  const whole = CUE.DOWN - CUE.FALL
  const heavy = deathOn()
  const legs = heavy ? DEATH.legs.map((at) => ease((k - at) / DEATH.buckle)) : FALLS.legs.map((at) => ease((k - at) / FALLS.buckle))
  const front = (legs[0]! + legs[1]!) / 2
  const last = Math.min(1, Math.max(0, (k - (heavy ? DEATH.flat : FALLS.drop)) / (whole - (heavy ? DEATH.flat : FALLS.drop))))
  const drop = last * last
  const gone = Math.min(1, Math.max(0, (k - DEATH.hang) / (whole - DEATH.hang)))
  const since = k - whole
  const hop = since > 0 && since < FALLS.spring ? (heavy ? DEATH.bounce : FALLS.bounce) * Math.sin((Math.PI * since) / FALLS.spring) : 0
  const loose = k - FALLS.loose
  return {
    legs,
    pitch: FALLS.nose * front * (1 - drop) + FALLS.flat * drop + (heavy && since >= 0 && since < DEATH.shake ? DEATH.jolt * (Math.floor(since / 2) % 2 ? -1 : 1) * (1 - since / DEATH.shake) : 0),
    roll: FALLS.roll * (legs[0]! - legs[1]!) + FALLS.roll * 0.6 * (legs[3]! - legs[2]!),
    sink: heavy ? DEATH.sag * front + (1 - DEATH.sag) * gone * gone : front * (1 - drop) + drop,
    hop,
    swing: loose < 0 ? 0 : FALLS.swing * Math.sin(loose * FALLS.slow) * Math.exp(-loose / FALLS.die) * (deathOn() ? 1 - ease(since / FALLS.spring) : 1),
    droop: loose < 0 ? 0 : FALLS.droop * ease(loose / 14)
  }
}

export const PLACE2 = [[8868, 960, 548], [8930, 882, 545], [9000, 829, 544], [CUE.FALL, 829, 544]] as const
export const TURNS = { from: -3.1, rate: 0.06, ease: 0.25, near: 120, soft: 80, guns: 1.2, lead: 3, fire: 2, holds: [[8944, 8992, null], [9165, 9306, 0], [9386, 9420, null], [9458, CUE.FALL, -0.45]] as readonly (readonly [number, number, number | null])[] } as const
const spotAt = (frame: number): { x: number; y: number } => {
  let i = 0
  while (i < PLACE2.length - 2 && frame >= PLACE2[i + 1]![0]) i++
  const a = PLACE2[i]!, b = PLACE2[i + 1]!
  const k = Math.max(0, Math.min(1, (frame - a[0]) / (b[0] - a[0])))
  return { x: a[1] + (b[1] - a[1]) * k, y: a[2] + (b[2] - a[2]) * k }
}
const nearest = (angle: number, to: number): number => angle + 2 * Math.PI * Math.round((to - angle) / (2 * Math.PI))
const himFrom = (frame: number): { angle: number; far: number } | null => {
  const him = fightPlaceAt(frame)
  if (!him) return null
  const at = spotAt(frame)
  return { angle: Math.atan2(him[1] - at.y, him[0] - at.x), far: Math.hypot(him[0] - at.x, him[1] - at.y) }
}
export function beamAims(): { frame: number; angle: number }[] {
  const rows = FILM_BREAKS.filter((b) => b.cue === 'BEAMS3'), out: { frame: number; angle: number }[] = []
  for (const frame of [...new Set(rows.map((b) => b.frame))]) {
    const at = spotAt(frame), here = rows.filter((b) => b.frame === frame)
    const to = here.find((b) => b.thing === 'gun') ?? here[0]!
    out.push({ frame, angle: Math.atan2(to.y - at.y, to.x - at.x) })
  }
  return out
}
let turned: number[] | null = null
function turns(): number[] {
  if (turned) return turned
  const T = TURNS, n = CUE.FALL - CUE.ROUND2
  const holds: [number, number, number | null][] = [...T.holds.map((k): [number, number, number | null] => [k[0], k[1], k[2]]), ...beamAims().map((a): [number, number, number | null] => [a.frame - T.lead, a.frame + T.fire, a.angle])].sort((a, b) => a[0] - b[0] || (a[2] === null ? 1 : -1))
  const h: number[] = [T.from]
  for (let i = 1; i <= n; i++) {
    const f = CUE.ROUND2 + i, was = h[i - 1]!
    const hold = holds.find((k) => f >= k[0] && f <= k[1])
    if (hold) { h.push(hold[2] === null ? was : nearest(hold[2], was)); continue }
    const him = himFrom(f)
    if (!him || him.far < T.near) { h.push(was); continue }
    h.push(was + Math.max(-T.rate, Math.min(T.rate, (nearest(him.angle, was) - was) * T.ease)))
  }
  for (const hold of holds) {
    if (hold[2] === null) continue
    const to = hold[0] - CUE.ROUND2
    let held = 0
    for (const k of holds) if (k[1] < hold[0]) held = Math.max(held, k[1] - CUE.ROUND2)
    for (let i = to - 1; i > held; i--) {
      const next = h[i + 1]!, now = Math.max(next - T.rate, Math.min(next + T.rate, h[i]!))
      if (now === h[i]) break
      h[i] = now
    }
    if (Math.abs(h[held + 1]! - h[held]!) > T.rate + 1e-9) for (let i = held + 1; i < to; i++) h[i] = h[held]! + ((h[to]! - h[held]!) * (i - held)) / (to - held)
  }
  turned = h
  return h
}
export function bossTurnAt(frame: number): number {
  const h = turns(), u = Math.max(0, Math.min(h.length - 1, frame - CUE.ROUND2)), i = Math.min(h.length - 2, Math.floor(u))
  return h[i]! + (h[i + 1]! - h[i]!) * (u - i)
}
export function bossAimAt(frame: number): number {
  const heading = bossTurnAt(frame), him = frame > CUE.FALL ? null : himFrom(frame)
  if (!him) return heading
  const k = Math.max(0, Math.min(1, (him.far - TURNS.near) / TURNS.soft))
  return heading + Math.max(-TURNS.guns, Math.min(TURNS.guns, nearest(him.angle, heading) - heading)) * k * k * (3 - 2 * k)
}
export function bossPlaceAt(frame: number): { x: number; y: number; heading: number } {
  if (frame > CUE.FALL) {
    const end = bossStandAt(frame), t = Math.min(1, (frame - CUE.FALL) / (CUE.DOWN - CUE.FALL)), k = 1 - Math.pow(1 - t, 3)
    return { x: end.x + (FALLEN.x - end.x) * k, y: end.y + (FALLEN.y - end.y) * k, heading: end.heading }
  }
  return bossStandAt(frame)
}
export const bossStandAt = (frame: number): { x: number; y: number; heading: number } => ({ ...spotAt(frame), heading: bossTurnAt(frame) })
export function bossGaitAt(frame: number): { walked: number; vx: number; vy: number } {
  let walked = 0
  for (let i = 1; i < PLACE2.length; i++) {
    const a = PLACE2[i - 1]!, b = PLACE2[i]!
    walked += Math.hypot(b[1] - a[1], b[2] - a[2]) * Math.max(0, Math.min(1, (frame - a[0]) / (b[0] - a[0])))
  }
  const a = spotAt(frame - 1), b = spotAt(frame)
  return { walked, vx: (b.x - a.x) * SCENE.fps, vy: (b.y - a.y) * SCENE.fps }
}
export const pinnedAt = (frame: number | null): frame is number => frame !== null && frame >= CUE.ROUND2

export const STATE = {
  flicker: { every: 3, low: 0.5, share: 0.2, dip: 0.12 },
  gutter: { window: 14, low: [0.1, 0.03], share: [0.55, 1], out: [4, 10], lead: 3, dips: [0.35, 0.8, 0.2], strike: 1.25, sag: 0.5, puff: [0.3, 0.75], cough: 2, eye: 0.8, jerk: 0.35 },
  end: { dip: [0.3, 0.6], lit: 0.4, eye: [0.15, 0.15, 0.8, 0.8, 0.12, 0.12, 0.12, 0.12, 0.6, 0.6] as readonly number[], drop: [0.05, 0.05, 0.16, 0.16, 0.36, 0.36, 0.66, 0.66, 1, 1, 0.88, 0.88, 1, 1] as readonly number[] },
  dead: { lead: 10, stutter: 4, keep: 0.3, low: 0.04, warm: 0.02, glow: 0.7, wake: 40, droop: 0.22, sag: 16, eye: [0.25, 0.9, 0.15, 0] as readonly number[], strikes: [[14, 4, 0.5], [31, 3, 0.28]] as readonly (readonly [number, number, number])[] }
} as const
export interface Lamps { lit: number; sputter: number; eye: number; sag: number }
export const WAVE = { on: false as boolean, from: CUE.FALL - 32, step: 5, groups: 5, beats: [0.2, 1.3, 0.1, 0.8, 0.05, 0.45, 0.05] as readonly number[], dead: 0.03, eye: [0.6, 1.3, 0.3, 1, 0.2, 0.8, 0.1, 0] as readonly number[] } as const
export interface Lines { body: number; lines: number[] }
export function linesAt(frame: number): Lines {
  const W = WAVE
  const whole = Array.from({ length: W.groups }, () => 1)
  if (frame < W.from || frame >= CUE.FALL) return { body: stateAt(frame).lit, lines: whole }
  return { body: 1 - STATE.gutter.sag, lines: whole.map((_, i) => { const n = frame - W.from - i * W.step; return n < 0 ? 1 : n < W.beats.length ? W.beats[n]! : W.dead }) }
}
export function stateAt(file: number): Lamps {
  const frame = Math.floor(file), own = Math.round(fightClock(file))
  if (own === frame || frame < CUE.HIT3 || frame >= CUE.FALL) return lampsOn(frame, frame)
  const fall = Math.round(fightClock(CUE.FALL)), last = CUE.FALL - CUE.VOLLEY, from = Math.round(fightClock(CUE.HIT3))
  const d = own - frameAt(DEATH.bar)
  const on = 1 - ease((d - DEATH.hold) / DEATH.out)
  if (d >= 0) return { lit: Math.max(STATE.dead.low, on * DEATH.flare), sputter: d === 0 ? STATE.gutter.puff[1] : 0, eye: on, sag: STATE.dead.sag * ease((d - DEATH.droop) / (DEATH.reel - DEATH.droop)) }
  if (fall - own <= last) return heldEnd(CUE.FALL - (fall - own))
  return lampsOn(CUE.HIT3 + ((CUE.VOLLEY - CUE.HIT3) * (own - from)) / (fall - last - from), own)
}
function heldEnd(at: number): Lamps {
  const G = STATE.gutter, D = STATE.dead, E = STATE.end, n = at - (CUE.FALL - E.eye.length - E.drop.length)
  if (n < 0) { const L = lampsOn(at, at), k = (at - CUE.VOLLEY) / (CUE.FALL - CUE.VOLLEY); return { ...L, sag: L.sag * (E.dip[0] + (E.dip[1] - E.dip[0]) * k) } }
  const eye = E.eye[n] ?? 0
  return { lit: eye > E.lit ? (1 - G.sag) * eye : D.low, sputter: 0, eye, sag: D.sag * (E.drop[n - E.eye.length] ?? 0) }
}
function lampsOn(frame: number, tick: number): Lamps {
  const G = STATE.gutter, D = STATE.dead
  if (frame < CUE.HIT3) return { lit: 1, sputter: 0, eye: 1, sag: 0 }
  if (frame >= CUE.DOWN) return { lit: 1, sputter: 0, eye: 0, sag: 0 }
  if (frame < CUE.VOLLEY) {
    const F = STATE.flicker
    const worse = (frame - CUE.HIT3) / (CUE.VOLLEY - CUE.HIT3)
    const out = hash01(Math.floor(tick / F.every), 2, 99) < F.share * (0.5 + worse)
    return { lit: (1 - F.dip * worse) * (out ? F.low : 1), sputter: 0, eye: 1, sag: 0 }
  }
  if (frame >= CUE.FALL) {
    const strike = D.strikes.find((k) => frame >= CUE.FALL + k[0] && frame < CUE.FALL + k[0] + k[1])
    return { lit: strike ? ((frame - CUE.FALL - strike[0]) % 2 === 0 ? strike[2] : strike[2] * 0.4) : D.low, sputter: strike && frame === CUE.FALL + strike[0] ? G.puff[1] : 0, eye: 0, sag: D.sag }
  }
  const last = CUE.FALL - D.lead
  if (frame >= last) {
    const n = frame - last, u = n / D.lead, left = CUE.FALL - frame
    const eyes = WAVE.on ? WAVE.eye : D.eye
    const lit = n < D.stutter && n % 2 === 0 ? (1 - G.sag) * (1 - (1 - D.keep) * u) : D.low
    return { lit, sputter: 0, eye: left <= eyes.length ? eyes[eyes.length - left]! : G.eye, sag: D.sag * ease((n + 1) / D.lead) }
  }
  const k = (frame - CUE.VOLLEY) / (last - CUE.VOLLEY), sag = 1 - G.sag * k
  const w = Math.floor((frame - CUE.VOLLEY) / G.window), at = frame - CUE.VOLLEY - w * G.window
  const on = (lit: number, sputter = 0, drop = 0): Lamps => ({ lit, sputter, eye: 1 - (1 - G.eye) * k, sag: D.sag * drop })
  if (hash01(w, 3, 99) >= G.share[0] + (G.share[1] - G.share[0]) * k) return on(sag)
  const long = Math.round(G.out[0] + (G.out[1] - G.out[0]) * k * (0.6 + 0.4 * hash01(w, 6, 99)))
  const from = G.lead + Math.floor(hash01(w, 7, 99) * (G.window - G.lead - long - G.cough + 1))
  if (at < from - G.lead) return on(sag)
  const drop = Math.min(1, (at - from + G.lead + 1) / (G.lead + 1))
  if (at < from) return on(sag * G.dips[at - from + G.lead]!, 0, drop)
  if (at < from + long) return on(G.low[0] + (G.low[1] - G.low[0]) * k, 0, drop)
  if (at < from + long + G.cough) return on(sag * (at === from + long ? G.strike : 1), G.puff[0] + (G.puff[1] - G.puff[0]) * hash01(w, 5, 99), at === from + long ? -G.jerk : 0)
  return on(sag)
}
export const LAST_SPARK = CUE.FALL - 1

export const SWIPE = { leg: 0, from: CUE.GALLOP - 80, wound: CUE.GALLOP - 70, cut: [CUE.GALLOP - 66, CUE.GALLOP - 63], past: CUE.GALLOP - 59, down: CUE.GALLOP - 48, knee: -1.1, back: [1068, 418, 215], a: [1100, 478, 150], b: [1090, 548, 150], after: [1088, 512, 120], south: 556 } as const
export function swipeAt(frame: number): { k: number; at: [number, number, number] } | null {
  const W = SWIPE
  if (frame <= W.from || frame >= W.down) return null
  const mix = (p: readonly number[], q: readonly number[], t: number): [number, number, number] => [p[0]! + (q[0]! - p[0]!) * t, p[1]! + (q[1]! - p[1]!) * t, p[2]! + (q[2]! - p[2]!) * t]
  if (frame <= W.wound) return { k: ease((frame - W.from) / (W.wound - W.from)), at: [W.back[0], W.back[1], W.back[2]] }
  if (frame < W.cut[0]) { const t = (frame - W.wound) / (W.cut[0] - W.wound); return { k: 1, at: mix(W.back, W.a, t * t) } }
  if (frame <= W.cut[1]) return { k: 1, at: mix(W.a, W.b, (frame - W.cut[0]) / (W.cut[1] - W.cut[0])) }
  if (frame < W.past) { const t = (frame - W.cut[1]) / (W.past - W.cut[1]); return { k: 1, at: mix(W.b, W.after, 1 - (1 - t) * (1 - t)) } }
  return { k: 1 - ease((frame - W.past) / (W.down - W.past)), at: [W.after[0], W.after[1], W.after[2]] }
}

export const STAB = { leg: 0, from: CUE.SPEAR - 4, wound: CUE.SPEAR + 8, falls: CUE.SPEAR + 14, lands: CUE.SPEAR + 16, held: CUE.SPEAR + 20, dragged: CUE.SPEAR + 30, down: CUE.SPEAR + 48, knee: 0.68, back: [687, 579, 433], point: [600, 558, 0], to: [642, 632, 0], stake: 80, deep: 14 } as const
export function stabAt(frame: number): { k: number; at: [number, number, number]; out: number } | null {
  const W = STAB, z = -W.deep
  if (frame <= W.from || frame >= W.down) return null
  if (frame <= W.wound) { const k = ease((frame - W.from) / (W.wound - W.from)); return { k, at: [W.back[0], W.back[1], W.back[2]], out: k } }
  if (frame <= W.falls) return { k: 1, at: [W.back[0], W.back[1], W.back[2]], out: 1 }
  if (frame < W.lands) { const t = (frame - W.falls) / (W.lands - W.falls); return { k: 1, at: [W.back[0] + (W.point[0] - W.back[0]) * t, W.back[1] + (W.point[1] - W.back[1]) * t, W.back[2] + (z - W.back[2]) * t], out: 1 } }
  if (frame <= W.held) return { k: 1, at: [W.point[0], W.point[1], z], out: 1 }
  if (frame <= W.dragged) { const t = ease((frame - W.held) / (W.dragged - W.held)); return { k: 1, at: [W.point[0] + (W.to[0] - W.point[0]) * t, W.point[1] + (W.to[1] - W.point[1]) * t, z], out: 1 } }
  const t = (frame - W.dragged) / (W.down - W.dragged), k = 1 - ease(t)
  return { k, at: [W.to[0], W.to[1], z + W.back[2] * Math.sin(Math.PI * Math.min(1, t * 2)) * 0.5], out: k }
}

export function legActAt(frame: number, leg: number): { k: number; at: [number, number, number]; knee: number; out: number } | null {
  const stab = leg === STAB.leg ? stabAt(frame) : null
  if (stab) return { ...stab, knee: STAB.knee }
  const swipe = leg === SWIPE.leg ? swipeAt(frame) : null
  return swipe ? { ...swipe, knee: SWIPE.knee, out: 0 } : null
}

const ramp = (frame: number, from: number, to: number, off: number): number => (frame < from || frame > off ? 0 : Math.min(1, (frame - from) / (to - from)))

export function tellAt(frame: number): number {
  return Math.max(
    ramp(frame, CUE.STRAFE, CUE.STRAFE + STRAFE.lead, CUE.STRAFE + STRAFE.lead + 6),
    ramp(frame, CUE.SWEEP - ACT.tell, CUE.SWEEP, CUE.SWEEP + 6),
    ramp(frame, CUE.SLAM, CUE.SLAM + SLAM.rear, CUE.SLAM + SLAM.rear + 6)
  )
}

export function actView(view: BossView): BossView {
  const f = filmFrameNow()
  if (f === null) return view
  const up = CUE.SWEEP - ACT.back
  const end = cueEnd('SWEEP') + ACT.keep
  const share = f < end ? (f - up + ACT.rise) / ACT.rise : 1 - (f - end) / ACT.stow
  const again = (f - CUE.HOLD) / Math.min(ACT.rise, CUE.TURN - ACT.back - CUE.HOLD)
  const turret = Math.max(view.boss.turret, Math.min(1, Math.max(0, share, again)))
  return turret === view.boss.turret && view.boss.beaten === 0 ? view : { ...view, boss: { ...view.boss, turret, beaten: 0 } }
}
