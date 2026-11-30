import { CUE } from '../../boss/film/cues'

// The gold ring that lies on the floor round the flat arrow as round two starts, in the film only: `r` page px from the arrow's own place (the film path's `arrowAt`) toward the boss, drawn by the power-up's ring of flames, strongest on the frame after ROUND2 and gone `lasts` frames after the cue. The boss's shot forks on its rim.
export const AURA = { r: 60, most: 1, in: 3, lasts: 11 } as const

export function auraAt(frame: number): { r: number; k: number } | null {
  const peak = CUE.ROUND2 + 1
  const k = AURA.most * Math.min(1, Math.max(0, (frame - (peak - AURA.in)) / AURA.in)) * Math.min(1, Math.max(0, (CUE.ROUND2 + AURA.lasts - frame) / (AURA.lasts - 1)))
  return k > 0 ? { r: AURA.r, k } : null
}
