// FIGHT SCENE, FINISH, the lens layer (camera's cell). `lens` is the camera of the frame; `fades` is the list of pillars and panes the room fades before it.
import { fadesOf, lensOf, type LensRow } from '../kit/lens'
import { WIDEST } from '../s7-bars-042-045/lens'
import { FIXED_LENS } from '../fixed'

const SIDE: LensRow['a'] = { on: 'arrow', az: -90, el: 0, lift: 60, tall: 190, fov: 40, open: 0 }
const ROWS: readonly LensRow[] = [
  { id: 'FI-01', from: '46.1', until: '47.1', he: [[620, 640, 0], [620, 640, 0]], a: WIDEST },
  { id: 'FI-02', from: '47.1', until: '48.1', he: [[620, 640, 0], [600, 644, 0]], side: -0.15, a: SIDE },
  { id: 'FI-03', from: '48.1', until: '49.1', he: [[600, 644, 0], [600, 644, 0]], side: -0.25, a: { on: 'arrow', az: -140, el: 2, lift: 12, tall: 120, fov: 60, open: 0, over: [0.05, 0.7], ease: [0, 1] }, b: { on: 'arena', at: [600, 595], az: -90, el: 8, lift: 60, tall: 320, fov: 45, open: 0 } },
  { id: 'FI-04', from: '49.1', until: '50.1', he: [[600, 644, 0], [600, 644, 0]], side: 0.25, a: { on: 'boss', az: -74, el: 14, lift: 200, tall: 360, fov: 45, open: 0 } },
  { id: 'FI-05', out: ['pillar.3'], from: '50.1', until: '51.1', he: [[600, 644, 0], [600, 644, 0]], a: { on: 'arena', at: [840, 612], az: -86, el: 30, lift: 100, tall: 620, fov: 36, open: 0 } },
  { id: 'FI-06', out: ['pillar.3'], from: '51.1', until: '52.1', he: [[550, 650, 0], [515, 650, 150], [515, 650, 150], [515, 650, 150]], a: { on: 'arena', at: [562, 660], az: -105, el: 18, lift: 120, tall: 245, fov: 36, open: 0 } },
  { id: 'FI-07', from: '52.1', until: '53.1', he: [[515, 650, 150], [515, 650, 150]], side: -0.15, a: { on: 'arrow', az: -128, el: 10, lift: 0, tall: 260, fov: 50, open: 0 } },
  { id: 'FI-08', from: '53.1', until: '54.1', hold: '52.1', he: [[515, 650, 150], [515, 650, 150]], side: -0.15, a: { on: 'arrow', az: -128, el: 10, lift: 0, tall: 260, fov: 50, open: 0 } },
  { id: 'FI-09', keep: ['pane.1', 'pillar.4', 'pillar.5', 'pillar.6', 'pillar.7'], from: '54.1', until: '55.1', he: [[1000, 620, 200], [1000, 620, 200]], a: { on: 'arena', at: [1780, 485], az: -125, el: 28, lift: 100, tall: 520, fov: 45, open: 0, over: [0.05, 0.45], ease: [0, 1] }, b: { on: 'arena', at: [1100, 560], az: -125, el: 35, tall: 1050, fov: 45, open: 0 } },
  { id: 'FI-09', keep: ['pane.1', 'pillar.4', 'pillar.5', 'pillar.6', 'pillar.7'], from: '55.1', until: '55.2', he: [[497, 712, 82], [497, 712, 82]], a: { on: 'arena', at: [1110, 618], az: -95, el: 75, lift: 10, tall: 200, fov: 45, open: 0 } },
  { id: 'FI-09', keep: ['pane.1', 'pillar.4', 'pillar.5', 'pillar.6', 'pillar.7'], from: '55.2', until: '55.3', he: [[497, 712, 82], [497, 712, 82]], a: { on: 'arena', at: [770, 685], az: -100, el: 14, lift: 150, tall: 420, fov: 50, open: 0 } },
  { id: 'FI-10', from: '55.3', until: '56.1', he: [[556, 683, 0], [556, 683, 0]], a: { on: 'arena', at: [924.49, 590.8], az: -90, el: 90, tall: 532.42, fov: 20 }, pose: FIXED_LENS }
]

export const rows = ROWS
export const lens = lensOf(ROWS)
export const fades = fadesOf(ROWS)
