import { SLAM, STRAFE, SWEEP, sweepAngleAt } from './breaks'
import type { BossView } from '../view'
import { CUE, SAID, cueEnd, filmFrameNow } from './cues'

export const ROAR = { in: 10, held: 30, out: 14, cannon: 0.9, gather: 6, let: 3, fan: [6, 9], lag: 2, back: 2.6, wings: [10, 6], shudder: [3, 0.14], slit: [14, 8], fold: 0.16, spread: 0.36, sink: 14, part: 0.2, flare: 1.6, shock: 14 } as const
export const SHOWN = { roll: 0.62, bow: 0.3, slam: 0.5, leg: 0.5, wing: 0.5 } as const
export const BRACE = { in: 16, out: 8, pitch: 0.17, dip: 46, back: 110, snarl: 0.5, kick: 5, rear: 0.24, away: 170, shut: 0.5, gold: [1, 0.78, 0.3] as [number, number, number], lamp: 2.6, reach: 900, near: 330, high: 260 } as const
export const roarAt = (frame: number): number => Math.max(0, Math.min(1, (frame - CUE.STAGE2) / ROAR.in, (CUE.STAGE2 + ROAR.in + ROAR.held + ROAR.out - frame) / ROAR.out))
const back = (t: number, c: number): number => { const k = Math.min(1, Math.max(0, t)) - 1; return 1 + (c + 1) * k * k * k + c * k * k }
export interface RoarAct { gather: number; fan(lag: number): number; wings: number; slit: number }
export function roarAct(frame: number): RoarAct | null {
  const n = frame - CUE.STAGE2
  const end = ROAR.in + ROAR.held + ROAR.out
  if (n < 0 || n >= end) return null
  const kept = Math.min(1, (end - n) / ROAR.out)
  const since = n - ROAR.wings[0] - ROAR.wings[1]
  const shudder = since >= 0 && since < ROAR.shudder[0] ? ROAR.shudder[1] * Math.sin((2 * Math.PI * since) / ROAR.shudder[0]) * (1 - since / ROAR.shudder[0]) : 0
  const snap = Math.min(1, Math.max(0, (n - ROAR.wings[0]) / ROAR.wings[1]))
  return {
    gather: Math.min(1, n / ROAR.gather, Math.max(0, 1 - (n - ROAR.gather) / ROAR.let)),
    fan: (lag) => back((n - ROAR.fan[0] - ROAR.lag * lag) / ROAR.fan[1], ROAR.back) * kept,
    wings: ((1 - (1 - snap) ** 3) + shudder) * kept,
    slit: Math.min(1, Math.max(0, (n - ROAR.slit[0]) / ROAR.slit[1])) * kept
  }
}
export const recoilAt = (frame: number): number => Math.max(0, Math.min(1, (frame - CUE.POWERUP) / BRACE.kick, (CUE.ROUND2 - frame) / BRACE.out))
export const braceAt = (frame: number): number => Math.max(0, Math.min(1, (frame - CUE.TURN) / BRACE.in, (CUE.ROUND2 - frame) / BRACE.out))
export const ACT = { back: 8, hold: 20, rest: 180, tell: 40, aim: 30, rise: 96, keep: 10, stow: 28 } as const

const RAD = Math.PI / 180
const ease = (t: number): number => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k) }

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
export const FALLS = { legs: [0, 8, 24, 32], buckle: 10, nose: 0.3, roll: 0.1, drop: 36, flat: 0.03, bounce: 46, spring: 6, slide: 0.45, flop: 0.6, loose: 10, swing: 0.9, droop: 0.55, slow: 0.42, die: 26 } as const

export const SHOCK = { slam: { long: 30, far: 1000, high: [120, 70] }, stage2: { long: 40, far: 1000, high: [160, 90] }, hold: 0.4 } as const
export function shockAt(frame: number, which: 'slam' | 'stage2' = 'slam'): { r: number; k: number; fade: number } | null {
  const s = SHOCK[which]
  const k = (frame - (which === 'slam' ? CUE.SLAM + SLAM.rear : CUE.STAGE2 + ROAR.shock)) / s.long
  if (k < 0 || k >= 1) return null
  return { r: s.far * (1 - (1 - k) * (1 - k)), k, fade: k < SHOCK.hold ? 1 : ((1 - k) / (1 - SHOCK.hold)) ** 2 }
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

export function fallAt(frame: number): { legs: number[]; pitch: number; roll: number; sink: number; hop: number; swing: number; droop: number } | null {
  const k = frame - CUE.FALL
  if (k < 0) return null
  const whole = CUE.DOWN - CUE.FALL
  const legs = FALLS.legs.map((at) => ease((k - at) / FALLS.buckle))
  const front = (legs[0]! + legs[1]!) / 2
  const last = Math.min(1, Math.max(0, (k - FALLS.drop) / (whole - FALLS.drop)))
  const drop = last * last
  const since = k - whole
  const hop = since > 0 && since < FALLS.spring ? FALLS.bounce * Math.sin((Math.PI * since) / FALLS.spring) : 0
  const loose = k - FALLS.loose
  return {
    legs,
    pitch: FALLS.nose * front * (1 - drop) + FALLS.flat * drop,
    roll: FALLS.roll * (legs[0]! - legs[1]!) + FALLS.roll * 0.6 * (legs[3]! - legs[2]!),
    sink: front * (1 - drop) + drop,
    hop,
    swing: loose < 0 ? 0 : FALLS.swing * Math.sin(loose * FALLS.slow) * Math.exp(-loose / FALLS.die),
    droop: loose < 0 ? 0 : FALLS.droop * ease(loose / 14)
  }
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
