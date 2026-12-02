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

// The crater under the power-up. `card`: half the side of its drawn square, page px. `bowl`: the bowl's radius as a share of that, at first and at last. `rim`, `plate`: where the tilting plates' inner ends lie, how long and how thick they are, px. `tilt`: the most a plate tilts, radians. `near`: through the fight, the px within which a lens of the fight lays a plate flat for the whole of it. `steps`: how deep it is after the burst and after each pulse, 0 to 1, and `sinks` the frames each step takes. `hot`: how the bed and the cracks glow, at rest and on a pulse. `opens`: the depths between which the cracked ring of the burst breaks open into the pit. `toe`: the share of `sink` the feet go down while it is still a ring. `edge`, `under`, `lit`: a plate's broken edge at its top and at its foot, its underside, and the flame light on the end that faces him, at its top and at its foot.
export const POWER_CRATER = { card: 330, bowl: [0.21, 0.31] as const, cracks: 11, wall: [7, 11] as const, parts: 64, sink: 46, plates: 13, rim: 152, plate: [46, 8] as const, tilt: 0.7, bed: 0.5, lens: [0.9, 1.5] as const, near: 290, steps: [0.37, 0.58, 0.79, 1] as const, sinks: 5, hot: [0.35, 1] as const, opens: [0.6, 0.76] as const, toe: 0.3, edge: [[0.8, 0.77, 0.7], [0.17, 0.14, 0.12]] as const, under: [0.035, 0.03, 0.028] as const, lit: [[1.9, 1.25, 0.45], [0.9, 0.45, 0.1]] as const, high: 0.7, seed: 77 } as const

// How deep the crater is at a film frame, 0 to 1: it deepens on the burst and on each pulse and stays. With `beat`, the pulse alone: 1 on a pulse, 0 at rest.
export function craterDeep(frame: number, beat = false): number {
  if (beat) return powerPulse(frame)
  let deep = 0
  ;[POWER_BURST, ...POWER_PULSES].forEach((p, i) => {
    const k = within((frame - p + 1) / POWER_CRATER.sinks)
    if (k > 0) deep = (i > 0 ? POWER_CRATER.steps[i - 1]! : 0) + (POWER_CRATER.steps[i]! - (i > 0 ? POWER_CRATER.steps[i - 1]! : 0)) * (1 - Math.pow(1 - k, 3))
  })
  return deep
}

// How far the ring has broken open into the pit at a film frame, 0 to 1, and how far down the feet stand in it, px.
export function craterOpen(frame: number): number {
  const k = within((craterDeep(frame) - POWER_CRATER.opens[0]) / (POWER_CRATER.opens[1] - POWER_CRATER.opens[0]))
  return k * k * (3 - 2 * k)
}
export const craterSink = (frame: number): number => POWER_CRATER.sink * craterDeep(frame) * (POWER_CRATER.toe + (1 - POWER_CRATER.toe) * craterOpen(frame))
