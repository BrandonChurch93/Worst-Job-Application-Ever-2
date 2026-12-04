// FIGHT SCENE, HUSH, the lens layer (camera's cell). `lens` is the camera of the frame; `fades` is the list of pillars and panes the room fades before it.
import { fadesOf, lensOf, type LensRow } from '../kit/lens'

export const WIDEST: LensRow['a'] = { on: 'mid', az: -125, el: 0, lift: 200, tall: 1000, fov: 30, open: 0 }
const ROWS: readonly LensRow[] = [
  { id: 'HU-01', from: '42.1', until: '43.1', he: [[275, 517, 0], [620, 640, 0]], a: { on: 'arena', at: [300, 500], az: -110, el: 10, lift: 120, tall: 400, fov: 45, open: 0, over: [0.1, 0.4], ease: [0, 1] }, b: { on: 'arena', at: [680, 580], az: -78, el: 16, lift: 40, tall: 260, fov: 45, open: 0 } },
  { id: 'HU-02', from: '43.1', until: '44.1', he: [[620, 640, 0], [620, 640, 0]], a: { on: 'boss', rel: true, free: true, az: 180, el: -8, lift: 160, tall: 340, fov: 26, open: 0 }, b: { on: 'boss', rel: true, free: true, az: 180, el: -8, lift: 165, tall: 270, fov: 26, open: 0 } },
  { id: 'HU-03', from: '44.1', until: '44.3', he: [[620, 640, 0], [620, 640, 0]], a: { on: 'arrow', az: -50, el: 32, lift: 30, tall: 260, fov: 40, open: 0 }, b: { on: 'arrow', az: -50, el: 26, lift: 40, tall: 215, fov: 40, open: 0 } },
  { id: 'HU-04', from: '44.3', until: '45.1', he: [[620, 640, 0], [620, 640, 0]], side: -0.12, a: { on: 'arrow', az: -125, el: 28, lift: 0, tall: 250, fov: 40, open: 0 } },
  { id: 'HU-05', from: '45.1', until: '46.1', hold: '44.3', he: [[620, 640, 0], [620, 640, 0]], side: -0.12, a: { on: 'arrow', az: -125, el: 28, lift: 0, tall: 250, fov: 40, open: 0, over: [0, 0.5], ease: [0, 1] }, b: { on: 'arrow', az: -125, el: 20, lift: 72, tall: 310, fov: 40, open: 0 } }
]

export const rows = ROWS
export const lens = lensOf(ROWS)
export const fades = fadesOf(ROWS)
