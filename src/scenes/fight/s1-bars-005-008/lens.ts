// FIGHT SCENE, ENTRANCE, the lens layer (camera's cell). `lens` is the camera of the frame; `fades` is the list of pillars and panes the room fades before it.
import { fadesOf, lensOf, type LensRow } from '../kit/lens'

const ROWS: readonly LensRow[] = [
  { id: 'EN-01', from: '5.1', until: '6.1', he: [[600, 690, 0], [600, 690, 0]], a: { on: 'boss', az: -90, el: 90, tall: 300, fov: 40, over: [0, 0.75], ease: [0, 1] }, b: { on: 'boss', az: -90, el: 90, tall: 1300, fov: 40 } },
  { id: 'EN-02', from: '6.1', until: '7.1', he: [[600, 690, 0], [600, 690, 0]], a: { on: 'mid', rel: true, free: true, az: 45, el: 3, lift: 40, tall: 0, span: 0.9, fov: 62, open: 0 } },
  { id: 'EN-03', from: '7.1', until: '8.1', he: [[600, 690, 0], [600, 690, 0]], a: { on: 'boss', az: -75, el: 2, lift: 60, tall: 250, fov: 50, open: 0, over: [0, 0.75], ease: [0, 1] }, b: { on: 'boss', az: -75, el: 60, lift: 130, tall: 220, fov: 40, open: 0 } },
  { id: 'EN-04', from: '8.1', until: '9.1', he: [[600, 690, 0], [640, 690, 20]], a: { on: 'mid', az: -90, el: 0, lift: 170, tall: 330, span: 0.4, fov: 34, open: 0 } }
]

export const rows = ROWS
export const lens = lensOf(ROWS)
export const fades = fadesOf(ROWS)
