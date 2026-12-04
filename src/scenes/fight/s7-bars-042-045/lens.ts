// FIGHT SCENE, HUSH, the lens layer (camera's cell). `lens` is the camera of the frame; `fades` is the list of pillars and panes the room fades before it.
import { fadesOf, lensOf, type LensRow } from '../kit/lens'

export const WIDEST: LensRow['a'] = { on: 'mid', az: -125, el: 0, lift: 200, tall: 1000, fov: 30, open: 0 }
const ROWS: readonly LensRow[] = [
  { id: 'HU-01', from: '42.1', until: '43.1', he: [[275, 517, 0], [620, 640, 0]], a: { on: 'arena', at: [791, 621], az: -94, el: 3, lift: 40, tall: 541, fov: 62, open: 0 } },
  { id: 'HU-02', from: '43.1', until: '44.1', he: [[620, 640, 0], [620, 640, 0]], a: { on: 'boss', rel: true, free: true, az: 180, el: -22, lift: 235, tall: 200, fov: 26, open: 0 } },
  { id: 'HU-03', from: '44.1', until: '44.3', he: [[620, 640, 0], [620, 640, 0]], a: { on: 'arrow', az: -90, el: 70, tall: 110, fov: 40, open: 0 } },
  { id: 'HU-04', from: '44.3', until: '45.1', he: [[620, 640, 0], [620, 640, 0]], side: -0.2, a: { on: 'arrow', az: -125, el: 0, lift: 65, tall: 150, fov: 40, open: 0 } },
  { id: 'HU-05', from: '45.1', until: '46.1', he: [[620, 640, 0], [620, 640, 0]], a: WIDEST }
]

export const rows = ROWS
export const lens = lensOf(ROWS)
export const fades = fadesOf(ROWS)
