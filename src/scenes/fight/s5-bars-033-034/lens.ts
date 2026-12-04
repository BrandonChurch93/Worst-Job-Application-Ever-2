// FIGHT SCENE, FALSE WIN, the lens layer (camera's cell). `lens` is the camera of the frame; `fades` is the list of pillars and panes the room fades before it.
import { fadesOf, lensOf, type LensRow } from '../kit/lens'

const ROWS: readonly LensRow[] = [
  { id: 'FW-01', from: '33.1', until: '34.1', he: [[1040, 550, 220], [1040, 550, 220]], a: { on: 'arena', at: [920, 560], az: -130, el: 14, lift: 150, tall: 620, fov: 40, open: 0 }, b: { on: 'boss', az: -125, el: 22, lift: 140, tall: 320, fov: 40, open: 0 } },
  { id: 'FW-02', from: '34.1', until: '35.1', he: [[1040, 550, 220], [1040, 550, 220]], side: -0.12, a: { on: 'boss', az: -90, el: 90, lift: 150, tall: 260, fov: 40, ease: [0, 1] }, b: { on: 'boss', az: -90, el: 90, lift: 150, tall: 200, fov: 40 } }
]

export const rows = ROWS
export const lens = lensOf(ROWS)
export const fades = fadesOf(ROWS)
