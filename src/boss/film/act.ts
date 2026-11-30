import { SLAM, STRAFE, SWEEP, sweepAngleAt } from './breaks'
import type { BossView } from '../view'
import { CUE, SAID, cueEnd, filmFrameNow } from './cues'

export const ACT = { back: 8, hold: 20, rest: 180, tell: 40, aim: 30, rise: 96, keep: 10, stow: 56 } as const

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
  return turret === view.boss.turret ? view : { ...view, boss: { ...view.boss, turret } }
}
