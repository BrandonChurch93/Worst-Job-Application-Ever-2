import { CUE } from '../../boss/film/cues'

// The gold ring that lies on the floor round the flat arrow as round two starts, in the film only: `r` page px from the arrow's own place (the film path's `arrowAt`) toward the boss, drawn by the power-up's ring of flames, strongest on the frame after ROUND2 and gone `lasts` frames after the cue. The boss's shot forks on its rim.
export const AURA = { r: 60, most: 1, in: 3, lasts: 7 } as const

export function auraAt(frame: number): { r: number; k: number } | null {
  const peak = CUE.ROUND2 + 1
  const k = AURA.most * Math.min(1, Math.max(0, (frame - (peak - AURA.in)) / AURA.in)) * Math.min(1, Math.max(0, (CUE.ROUND2 + AURA.lasts - frame) / (AURA.lasts - 1)))
  return k > 0 ? { r: AURA.r, k } : null
}

// The film's power-up aura: a column of flame round the standing figure. `burst`: the film frame it lights on, where it stands doubled for `doubles` frames. `pulses`: the three film frames on which it grows; each throws a ring of dust and fire along the floor, `reach` page px out from the feet in `ring` frames. `tall`: the column's height in figure heights after the burst and after each pulse. `kick`: how much taller it jumps on a pulse before it settles. `ends`: frames after ROUND2 in which it is gone.
export const POWER_BURST = CUE.POWERUP
export const POWER_PULSES = [CUE.POWERUP + 27, CUE.POWERUP + 63, CUE.POWERUP + 99] as const
export const POWER_AURA = { doubles: 6, settles: 4, tall: [1.5, 2, 2.5, 3] as const, kick: 0.18, rising: 0.7, dies: 5, ring: 16, reach: 330, ends: 4, card: 1.15 } as const

const within = (v: number): number => Math.min(1, Math.max(0, v))

// 0 to 1 at a film frame: 1 on the frame of a pulse (and of the burst), dying to 0 in `ring` frames. For whatever in the room answers a pulse.
export function powerPulse(frame: number): number {
  let k = 0
  for (const p of [POWER_BURST, ...POWER_PULSES]) if (frame >= p) k = Math.max(k, 1 - within((frame - p) / POWER_AURA.ring))
  return frame >= CUE.ROUND2 ? 0 : k
}

// How far each ring has run, 0 to 1, or -1 when it is not there: the burst's first, then the three pulses'.
export function powerRings(frame: number): [number, number, number, number] {
  return [POWER_BURST, ...POWER_PULSES].map((p) => (frame >= p && frame < p + POWER_AURA.ring ? (frame - p) / POWER_AURA.ring : -1)) as [number, number, number, number]
}

// The column's height at a film frame, in figure heights; 0 when there is none.
export function powerColumn(frame: number): number {
  const A = POWER_AURA
  const n = frame - POWER_BURST
  if (n < -1 || frame >= CUE.ROUND2 + A.ends) return 0
  let tall: number = A.tall[0]
  POWER_PULSES.forEach((p, i) => {
    const a = frame - p
    if (a < 0) return
    tall = A.tall[i]! + (A.tall[i + 1]! - A.tall[i]!) * (1 - Math.pow(1 - within(a / 6), 3)) + A.kick * (1 + A.rising * i) * A.tall[i + 1]! * Math.exp(-a / A.dies) * within(a / 2 + 0.5)
  })
  const twice = 1 + (1 - within((n - (A.doubles - 1)) / A.settles))
  return tall * twice * within((n + 1) / 2) * (1 - within((frame - CUE.ROUND2) / A.ends))
}
