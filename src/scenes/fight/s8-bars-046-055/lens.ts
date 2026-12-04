// FIGHT SCENE, FINISH, the lens layer (camera's cell). `lens` is the camera of the frame; `fades` is the list of pillars and panes the room fades before it.
import { fadesOf, lensOf, type LensRow } from '../kit/lens'
import { WIDEST } from '../s7-bars-042-045/lens'
import { FIXED_LENS } from '../fixed'

const SIDE: LensRow['a'] = { on: 'arrow', az: -90, el: 0, lift: 60, tall: 190, fov: 40, open: 0 }
const ROWS: readonly LensRow[] = [
  { id: 'FI-01', from: '46.1', until: '47.1', he: [[620, 640, 0], [620, 640, 0]], a: WIDEST },
  { id: 'FI-02', from: '47.1', until: '48.1', he: [[620, 640, 0], [600, 644, 0]], side: -0.15, a: SIDE },
  { id: 'FI-03', from: '48.1', until: '49.1', he: [[600, 644, 0], [600, 644, 0]], side: -0.25, a: { on: 'arrow', az: -140, el: 2, lift: 12, tall: 120, fov: 60, open: 0 } },
  { id: 'FI-04', from: '49.1', until: '50.1', he: [[600, 644, 0], [600, 644, 0]], side: 0.25, a: { on: 'boss', az: -74, el: 14, lift: 200, tall: 360, fov: 45, open: 0 } },
  { id: 'FI-05', from: '50.1', until: '51.1', he: [[600, 644, 0], [600, 644, 0]], a: { on: 'arena', at: [900, 615], az: -108, el: 25, lift: 100, tall: 610, fov: 36, open: 0 } },
  { id: 'FI-06', from: '51.1', until: '52.1', he: [[600, 644, 0], [640, 650, 150]], side: 0.04, a: { on: 'mid', az: -128, el: 10, lift: 105, tall: 300, span: 0.5, fov: 36, open: 0 } },
  { id: 'FI-07', from: '52.1', until: '53.1', he: [[700, 655, 150], [700, 655, 150]], follow: true, side: 0.2, a: { on: 'boss', az: -98, el: 20, lift: 120, tall: 560, fov: 40, open: 0 }, b: { on: 'boss', az: -98, el: 20, lift: 120, tall: 700, fov: 40, open: 0 } },
  { id: 'FI-08', from: '53.1', until: '54.1', he: [[900, 640, 180], [900, 640, 180]], follow: true, side: 0.15, a: { on: 'boss', az: -125, el: 8, lift: 130, tall: 460, fov: 40, open: 0 } },
  { id: 'FI-09', keep: ['pane.1', 'pillar.4', 'pillar.5', 'pillar.6', 'pillar.7'], from: '54.1', until: '55.1', he: [[1000, 620, 200], [1000, 620, 200]], a: { on: 'arena', at: [1250, 560], az: -125, el: 35, tall: 1000, fov: 45, open: 0 } },
  { id: 'FI-10', from: '55.1', until: '56.1', he: [[556, 683, 0], [556, 683, 0]], a: { on: 'arena', at: [924.49, 590.8], az: -90, el: 90, tall: 532.42, fov: 20 }, pose: FIXED_LENS }
]

export const rows = ROWS
export const lens = lensOf(ROWS)
export const fades = fadesOf(ROWS)
