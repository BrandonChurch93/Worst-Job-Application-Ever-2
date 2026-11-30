import { makeScript } from '../../pages/step4/script'
import type { Step4Layout } from '../../pages/step4/layout'
import { CUE, SCENE } from './cues'

const script = makeScript({ checkbox: { cx: 0, cy: 0 } } as Step4Layout)

// The pointer's place on the page (1920 by 1080 px) at a film frame, as the film's script has it from the forming of the boss on; null before. From the catch to the power-up it follows the acting helper's track of the thrown and lying arrow by its stated places; from HIT3 to frame 9188 the drawn arrow is thrown at a pillar and is not at the pointer.
export function arrowAt(frame: number): { x: number; y: number } | null {
  if (frame < CUE.FORMED || frame > SCENE.last) return null
  const p = script.directed((frame - SCENE.first) / SCENE.fps)
  return { x: p.x, y: p.y }
}
