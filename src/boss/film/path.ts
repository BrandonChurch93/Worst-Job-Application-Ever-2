import { makeScript } from '../../pages/step4/script'
import type { Step4Layout } from '../../pages/step4/layout'
import { CUE, SCENE } from './cues'

const script = makeScript({ checkbox: { cx: 0, cy: 0 } } as Step4Layout)

// The fighting figure's middle in round two (page px and the px above the floor), read from the fight's own file when it is in the build; null outside round two or without it.
type Place = [number, number, number]
const FIGHT = import.meta.glob<{ fightPlaceAt?: (film: number) => Place | null; fightPlaceIn?: (own: number) => Place | null; bossAt?: (own: number) => { x: number; y: number }; fightContacts?: () => { frame: number }[] }>('../fight/choreo.ts', { eager: true })
export function fightAt(frame: number): Place | null {
  if (frame < CUE.ROUND2 || frame >= CUE.ARMS) return null
  for (const m of Object.values(FIGHT)) {
    const p = m.fightPlaceAt?.(frame)
    if (p) return p
  }
  return null
}
export function fightIn(own: number): Place | null {
  for (const m of Object.values(FIGHT)) {
    const p = m.fightPlaceIn?.(own)
    if (p) return p
  }
  return null
}
export function bossIn(own: number): [number, number] | null {
  for (const m of Object.values(FIGHT)) {
    const p = m.bossAt?.(own)
    if (p) return [p.x, p.y]
  }
  return null
}
export const fightBlows = (): number[] => Object.values(FIGHT).flatMap((m) => m.fightContacts?.().map((c) => c.frame) ?? [])

// True when the fight is in the build, so that in round two the film's lens and arrowAt follow the fighting figure and not the pointer.
export const lensOnFight = (): boolean => fightAt(CUE.ROUND2) !== null

// The arrow's place on the page (1920 by 1080 px) at a film frame from the forming of the boss on; null before. From the catch to the power-up it follows the acting helper's track of the thrown and lying arrow by its stated places; in round two it is the fighting figure's middle with `z`, its px above the floor; elsewhere it is the pointer as the film's script has it.
export function arrowAt(frame: number): { x: number; y: number; z?: number } | null {
  if (frame < CUE.FORMED || frame > SCENE.last) return null
  const f = fightAt(frame)
  if (f) return { x: f[0], y: f[1], z: f[2] }
  const p = script.directed((frame - SCENE.first) / SCENE.fps)
  return { x: p.x, y: p.y }
}
