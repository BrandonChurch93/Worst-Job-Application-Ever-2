// FIGHT SCENE, FINISH, the lens layer (camera's cell). `lens` is the camera of the frame; `fades` is the list of pillars and panes the room fades before it.
import { fadesOf, lensOf, type LensRow } from '../kit/lens'
import { FIXED_LENS } from '../fixed'

const SIDE: LensRow['a'] = { on: 'arrow', az: -90, el: 0, lift: 60, tall: 190, fov: 40, open: 0 }
const ROWS: readonly LensRow[] = [
  { id: 'FI-01', from: '46.1', until: '46.1+', he: [[620, 640, 0], [620, 640, 0]], side: -0.1, a: { on: 'arrow', az: -62, el: 8, lift: 30, tall: 170, fov: 45, open: 0 } },
  { id: 'FI-01', from: '46.1+', until: '46.3+', he: [[620, 640, 0], [620, 640, 0]], side: -0.1, a: { on: 'arrow', az: -62, el: 8, lift: 30, tall: 170, fov: 45, open: 0, over: [0, 0.12], ease: [0, 1] }, b: { on: 'arrow', az: -75, el: 12, lift: 45, tall: 250, fov: 45, open: 0 } },
  { id: 'FI-01', from: '46.3+', until: '46.4', he: [[620, 640, 0], [620, 640, 0]], a: { on: 'arena', at: [800, 632], az: -90, el: 4, lift: 95, tall: 300, fov: 40, open: 0 } },
  { id: 'FI-01', from: '46.4', until: '46.4+', he: [[620, 640, 0], [620, 640, 0]], a: { on: 'arena', at: [800, 632], az: -90, el: 4, lift: 95, tall: 300, fov: 40, open: 0, over: [0, 0.25], ease: [0, 1] }, b: { on: 'arena', at: [760, 636], az: -90, el: 2, lift: 100, tall: 275, fov: 40, open: 0 } },
  { id: 'FI-01', from: '46.4+', until: '47.1', he: [[620, 640, 0], [620, 640, 0]], a: { on: 'arena', at: [760, 636], az: -90, el: 2, lift: 100, tall: 275, fov: 40, open: 0, over: [0, 0.25], ease: [0, 1] }, b: { on: 'arena', at: [709, 640], az: -90, el: 0, lift: 105, tall: 250, fov: 40, open: 0 } },
  { id: 'FI-02', from: '47.1', until: '48.1', follow: true, he: [[620, 640, 0], [600, 644, 0]], side: -0.2, a: { ...SIDE, lift: 55, tall: 250 } },
  { id: 'FI-03', from: '48.1', until: '49.1', follow: true, he: [[600, 644, 0], [600, 644, 0]], side: -0.25, a: { on: 'arrow', az: -78, el: 25, lift: 45, tall: 310, fov: 50, open: 0, over: [0.72, 0.95], ease: [0, 1] }, b: { on: 'arrow', az: -78, el: 20, lift: 55, tall: 230, fov: 50, open: 0 } },
  { id: 'FI-04', from: '49.1', until: '50.1', he: [[600, 644, 0], [600, 644, 0]], side: 0.25, a: { on: 'boss', az: -74, el: 14, lift: 200, tall: 360, fov: 45, open: 0 } },
  { id: 'FI-05', out: ['pillar.3'], from: '50.1', until: '51.1', he: [[600, 644, 0], [600, 644, 0]], a: { on: 'arena', at: [840, 612], az: -86, el: 30, lift: 100, tall: 620, fov: 36, open: 0 } },
  { id: 'FI-06', out: ['pillar.3'], from: '51.1', until: '52.1', he: [[550, 650, 0], [515, 650, 150], [515, 650, 150], [515, 650, 150]], a: { on: 'arena', at: [562, 660], az: -105, el: 18, lift: 120, tall: 245, fov: 36, open: 0 } },
  { id: 'FI-07', keep: ['pane.1', 'pillar.4', 'pillar.5', 'pillar.6', 'pillar.7'], from: '52.1', until: '53.1', follow: true, he: [[515, 650, 150], [515, 650, 150]], a: { on: 'boss', az: -115, el: 38, lift: 110, tall: 420, fov: 45, open: 0, over: [0.75, 0.8], ease: [0, 1] }, b: { on: 'boss', az: -128, el: 50, lift: 110, tall: 320, fov: 45, open: 0 } },
  { id: 'FI-08', keep: ['pane.1', 'pillar.4', 'pillar.5', 'pillar.6', 'pillar.7'], from: '53.1', until: '53.2', follow: true, he: [[515, 650, 150], [515, 650, 150]], a: { on: 'boss', az: -90, el: 82, lift: 100, tall: 340, fov: 45, open: 0 } },
  { id: 'FI-08', keep: ['pane.1', 'pillar.4', 'pillar.5', 'pillar.6', 'pillar.7'], from: '53.2', until: '53.3', follow: true, he: [[515, 650, 150], [515, 650, 150]], a: { on: 'boss', az: -45, el: 32, lift: 100, tall: 420, fov: 45, open: 0 } },
  { id: 'FI-08', from: '53.3', until: '54.1', hold: '52.1', he: [[515, 650, 150], [515, 650, 150]], side: 0.05, a: { on: 'arrow', az: -128, el: 10, lift: 0, tall: 340, fov: 50, open: 0 } },
  { id: 'FI-09', keep: ['pane.1', 'pillar.4', 'pillar.5', 'pillar.6', 'pillar.7'], from: '54.1', until: '54.4+', he: [[515, 650, 150], [534, 679, 178]], a: { on: 'arena', at: [1780, 485], az: -140, el: 48, lift: 100, tall: 440, fov: 45, open: 0, over: [0.05, 0.6], ease: [0, 1] }, b: { on: 'arena', at: [700, 690], az: -130, el: 38, lift: 118, tall: 420, fov: 50, open: 0 } },
  { id: 'FI-09', keep: ['pane.1', 'pillar.4', 'pillar.5', 'pillar.6', 'pillar.7'], from: '54.4+', until: '55.3', he: [[534, 679, 178], [541, 704, 174]], a: { on: 'arena', at: [700, 690], az: -130, el: 38, lift: 118, tall: 420, fov: 50, open: 0 } },
  { id: 'FI-10', from: '55.3', until: '56.1', he: [[556, 683, 0], [556, 683, 0]], a: { on: 'arena', at: [924.49, 590.8], az: -90, el: 90, tall: 532.42, fov: 20 }, pose: FIXED_LENS }
]

export const rows = ROWS
export const lens = lensOf(ROWS)
export const fades = fadesOf(ROWS)
