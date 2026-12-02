import { block } from '../../../shell/metrics'
import { words } from '../../../shell/words'
import type { Shape } from '../../../stage/types'
import { FILM_SLOT } from '../resume/layout'

// The film's machine, in page pixels about the line where its two rollers meet: x east, y north, z up.
// It lies on the page as a sheet is fed to it: the feed apron on the north, the two cutter rollers open to the eye, the cover and the outlet on the south.
export type Look = 'a' | 'b' | 'c'
export const LOOK = 'a' as Look
export const M = {
  half: 52,
  top: 40,
  roller: { r: 14, root: 8.2, z: 20, apart: 14.3, knives: 4, twist: 1 / 11, wide: 0.5, land: 0.2, tooth: 7.2, gap: 0.3, notch: 3.2, step: 0.6 },
  cheek: { west: 24, east: 44, north: 40, south: -44, r: 7, bevel: 3.2 },
  rail: { wide: 2.4, high: 7 },
  cover: { north: -21, south: -44, top: 36 },
  guard: { y: -19.5, z: 33.6, r: 3.4 },
  apron: [[24.5, 26.6], [28, 26.6], [36, 23.4], [62, 4.6], [67, 1.8], [70, 0.8]] as [number, number][],
  chute: { run: [[-80, 0.9], [-74, 2.2], [-58, 5.6], [-40, 9]] as [number, number][], inset: 4, lip: 2.6, high: 2.4 },
  base: { west: -84, east: 104, north: 77, south: -86, r: 15, thick: 2 },
  dish: { half: 60, north: -30, south: -150, wall: 5, high: 12, floor: 1.5, r: 13 },
  knob: { x: 74, y: -25, r: 7.4, high: 4.4 },
  vent: { x: 10, step: 5.6, wide: 2.4, south: 4, north: 28, count: 5 },
  mark: { font: 'inter-600', px: 8, y: -32.5 }
}
const MARK_KEY = 'copy:step1.resume.shredderLabel'

// The crest of the north roller: where a sheet that is fed leaves the air and wraps the steel.
export const machineCrest = (rise: number): { x: number; y: number; z: number } => ({ x: FILM_SLOT.cx, y: FILM_SLOT.cy - M.roller.apart, z: (M.roller.z + M.roller.r + 0.7) * rise })

// The machine as the page draws it: one shape, with how far it is up, the rollers' turn and the rate the sheet is fed at.
export function machineShapes(v: [number, number, number]): Shape[] {
  const b = M.base
  const south = LOOK === 'c' ? M.dish.south : b.south
  const out: Shape[] = [{ id: 'shredder-machine', part: 'shredder', kind: 'box', x: FILM_SLOT.cx + b.west, y: FILM_SLOT.cy - b.north, w: b.east - b.west, h: b.north - south, z0: 0, z1: M.top, r: b.r, tone: 'metal', mechanism: true, v }]
  if (LOOK === 'b' && v[0] >= 1) {
    const type = { font: M.mark.font, px: M.mark.px, align: 'centre' as const }
    const size = block(type.font, words(MARK_KEY), type.px)
    out.push({ id: 'shredder-mark', part: 'type', kind: 'text', x: FILM_SLOT.cx - size.width / 2, y: FILM_SLOT.cy - M.mark.y - size.cap / 2, w: size.width, h: size.cap, z0: M.cover.top + 0.1, z1: M.cover.top + 0.1, tone: 'ink', words: MARK_KEY, type })
  }
  return out
}
