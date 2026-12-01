import { makeScript } from '../../pages/step4/script'
import type { Step4Layout } from '../../pages/step4/layout'
import { CUE, SCENE } from './cues'

const script = makeScript({ checkbox: { cx: 0, cy: 0 } } as Step4Layout)

// The fighting figure's middle in round two (page px and the px above the floor), read from the fight's own file when it is in the build; null outside round two or without it.
type Place = [number, number, number]
const FIGHT = import.meta.glob<{ fightPlaceAt?: (film: number) => Place | null }>('../fight/choreo.ts', { eager: true })
export function fightAt(frame: number): Place | null {
  for (const m of Object.values(FIGHT)) {
    const p = m.fightPlaceAt?.(frame)
    if (p) return p
  }
  return null
}

// True when the fight is in the build, so that in round two the film's lens and arrowAt follow the fighting figure and not the pointer.
export const lensOnFight = (): boolean => fightAt(CUE.ROUND2) !== null

// The frames over which the lying arrow becomes the standing figure, and how high the figure's middle is above the floor, px (the fight's own figure is 57.8 at ROUND2).
const UP = [CUE.TURN + 24, CUE.TURN + 34] as const
const MID = 58
// From the tip of the standing figure to its feet, page px: `feetFor` of the acting helper, held to it by tests/k-film-path.test.ts (the standing figure's file is taken in by the finish alone).
const FEET = [17.315789473684212, 91.78947368421052] as const

// The arrow's place on the page (1920 by 1080 px) at a film frame from the forming of the boss on; null before. From the catch to the power-up it follows the acting helper's track of the thrown and lying arrow by its stated places; from the frame the figure stands up to round two it is the standing figure's feet with `z`, the px its middle is above the floor (the pointer is its tip, `feetFor` of the acting helper gives its feet); in round two it is the fighting figure's middle with `z`; elsewhere it is the pointer as the film's script has it.
export function arrowAt(frame: number): { x: number; y: number; z?: number } | null {
  if (frame < CUE.FORMED || frame > SCENE.last) return null
  const f = fightAt(frame)
  if (f) return { x: f[0], y: f[1], z: f[2] }
  const p = script.directed((frame - SCENE.first) / SCENE.fps)
  const k = frame >= CUE.ROUND2 ? 0 : Math.min(1, Math.max(0, (frame - UP[0]) / (UP[1] - UP[0])))
  if (k <= 0) return { x: p.x, y: p.y }
  const e = k * k * (3 - 2 * k)
  return { x: p.x + FEET[0] * e, y: p.y + FEET[1] * e, z: MID * e }
}
