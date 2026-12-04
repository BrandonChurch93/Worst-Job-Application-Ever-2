import { block } from '../../../shell/metrics'
import { words } from '../../../shell/words'
import type { Shape } from '../../../stage/types'
import { FILM_SLOT } from '../resume/layout'

// The film's machine, in page pixels about the line where its two rollers meet: x east, y north, z up.
// It lies on the page as a sheet is fed to it: the feed apron on the north, the two cutter rollers open to the eye, the cover over the way out, and south of it the tray the strips lie in.
export type Look = 'a' | 'b' | 'c'
export const LOOK = 'b' as Look
// The cutters are two combs: `combs` disc places across the mouth, `strips` of them under the sheet, so one strip is as wide as one place.
const PLACE = 64 / 12
export const M = {
  half: PLACE * 8,
  top: 40,
  roller: { r: 14, core: 10.6, z: 20, apart: 13, place: PLACE, combs: 16, disc: PLACE - 0.9, teeth: 6, gullet: 0.4, deep: 3.6, lead: 0.37, notch: 0.16 },
  throat: { half: 0.7, top: 27 },
  strips: { count: 12, wide: PLACE - 0.9, askew: 0.045 },
  cheek: { west: 24, east: 44, north: 40, south: -44, r: 7, bevel: 3.2, grain: 2.4 },
  rail: { wide: 2.4, high: 7 },
  cover: { north: -21, south: -44, top: 36 },
  guard: { y: -19.5, z: 33.6, r: 3.4 },
  apron: [[24.5, 26.6], [28, 26.6], [36, 23.4], [62, 4.6], [67, 1.8], [70, 0.8]] as [number, number][],
  base: { west: -84 + 52 - PLACE * 8, east: 104 - 52 + PLACE * 8, north: 77, south: -160, r: 15, thick: 2 },
  dish: { half: PLACE * 8 + 1, north: -30, south: -150, wall: 3.2, high: 11, floor: 2, r: 9, lip: 1.2 },
  knob: { x: PLACE * 8 + 22, y: -25, r: 7.4, high: 4.4 },
  vent: { x: 10, step: 5.6, wide: 2.4, south: 4, north: 28, count: 5 },
  mark: { font: 'inter-600', px: 8, y: -32.5 }
}
const MARK_KEY = 'copy:step1.resume.shredderLabel'

// How the machine comes out of the page and goes back into it, by the share of the way `open` (0 away, 1 standing), from above, where height shows only as shade and size.
// A seam opens in the page along the line of its mouth (`seam`) and gapes to the outline of the plate (`gape`), a little wider than it (`wide`) until the plate is in it. The plate folds out of the seam (`fold`) with the machine lying flat on it (`flat` of its height), dark as a thing down a shaft is (`dark`), and comes into the light (`veil`). Then the machine stands up off the plate (`rise`), its shadow growing with it, from `small` of its size to `over` more than its size, and settles.
export const STAND = { seam: [0, 0.16], gape: [0.06, 0.34], fold: [0.12, 0.4], veil: [0.36, 0.6], rise: [0.48, 0.86], flat: 0.03, small: 0.955, over: 0.035, dark: 0.8, wide: 0.03 }
const share = (open: number, [from, to]: number[]): number => {
  const u = Math.min(1, Math.max(0, (open - from!) / (to! - from!)))
  return u * u * (3 - 2 * u)
}
export interface Stand { seam: number; gape: number; fold: number; dark: number; rise: number; size: number }
export function standOf(open: number): Stand {
  const u = Math.min(1, Math.max(0, (open - STAND.rise[0]!) / (STAND.rise[1]! - STAND.rise[0]!)))
  const up = 1 - (1 - u) ** 2.4
  const rest = share(open, [STAND.rise[1]!, 1])
  const fold = share(open, STAND.fold)
  return { seam: share(open, STAND.seam), gape: share(open, STAND.gape) * (1 + STAND.wide * (1 - fold)), fold, dark: STAND.dark * (1 - share(open, STAND.veil)), rise: STAND.flat + (1 - STAND.flat) * up, size: u < 1 ? STAND.small + (1 + STAND.over - STAND.small) * up : 1 + STAND.over * (1 - rest) }
}

// The crest of the north roller: where a sheet that is fed leaves the air and wraps the steel.
export const machineCrest = (rise: number): { x: number; y: number; z: number } => ({ x: FILM_SLOT.cx, y: FILM_SLOT.cy - M.roller.apart, z: (M.roller.z + M.roller.r + 0.7) * rise })

// The machine as the page draws it: one shape, with how far it is up, the rollers' turn and the rate the sheet is fed at.
export function machineShapes(v: [number, number, number]): Shape[] {
  const b = M.base
  const south = b.south
  const out: Shape[] = [{ id: 'shredder-machine', part: 'shredder', kind: 'box', x: FILM_SLOT.cx + b.west, y: FILM_SLOT.cy - b.north, w: b.east - b.west, h: b.north - south, z0: 0, z1: M.top, r: b.r, tone: 'metal', mechanism: true, v }]
  const stand = standOf(v[0])
  // The word is on the cover, so it is there as long as the cover is, and as large.
  if (LOOK === 'b' && stand.fold >= 1) {
    const type = { font: M.mark.font, px: M.mark.px * stand.size, align: 'centre' as const }
    const size = block(type.font, words(MARK_KEY), type.px)
    const high = M.base.thick * (1 - stand.rise) + M.cover.top * stand.rise + 0.1
    out.push({ id: 'shredder-mark', part: 'type', kind: 'text', x: FILM_SLOT.cx - size.width / 2, y: FILM_SLOT.cy - M.mark.y * stand.size - size.cap / 2, w: size.width, h: size.cap, z0: high, z1: high, tone: 'ink', words: MARK_KEY, type })
  }
  return out
}
