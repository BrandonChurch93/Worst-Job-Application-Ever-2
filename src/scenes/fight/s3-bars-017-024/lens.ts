// FIGHT SCENE, WALK UP AND WAKING, the lens layer (camera's cell). `lens` is the camera of the frame; `fades` is the list of pillars and panes the room fades before it.
import { fadesOf, lensOf, type LensRow } from '../kit/lens'

const ROWS: readonly LensRow[] = [
  { id: 'WU-01', keep: ['pane.0', 'pillar.2'], from: '17.1', until: '19.1', he: [[390, 520, 0], [330, 518, 0]], side: -0.22, a: { on: 'arrow', az: -120, el: 2, lift: 25, tall: 200, fov: 60, open: 0 } },
  { id: 'WU-02', keep: ['pane.0', 'pillar.2'], from: '19.1', until: '20.1', he: [[275, 517, 0], [275, 517, 0]], side: -0.2, a: { on: 'arrow', rel: true, az: 115, el: 35, lift: 0, tall: 420, fov: 40, drop: 0.2, open: 0 } },
  { id: 'WU-03', keep: ['pane.0', 'pillar.2'], from: '20.1', until: '21.1', he: [[275, 517, 0], [275, 517, 0]], side: -0.2, a: { on: 'arrow', rel: true, az: 42, el: 3, lift: 30, tall: 220, fov: 55, open: 0 } },
  { id: 'WU-04', keep: ['pane.0'], from: '21.1', until: '22.1', he: [[275, 517, 0], [275, 517, 0]], a: { on: 'mid', az: -90, el: 2, lift: 150, tall: 330, span: 0.4, fov: 34, open: 0 } },
  { id: 'WU-05', keep: ['pane.0'], from: '22.1', until: '23.1', he: [[275, 517, 0], [275, 517, 0]], side: -0.18, a: { on: 'arrow', az: -90, el: 3, lift: 50, tall: 170, fov: 40, drop: 0.1, open: 0 } },
  { id: 'WU-06', keep: ['pane.0'], from: '23.1', until: '23.3+', he: [[275, 517, 0], [275, 517, 0]], side: -0.2, a: { on: 'arrow', rel: true, az: 45, el: -10, lift: 60, tall: 240, fov: 60, open: 0, ease: [0, 1] }, b: { on: 'arrow', rel: true, az: 45, el: -6, lift: 110, tall: 260, fov: 60, open: 0 } },
  { id: 'WU-07', keep: ['pane.0'], from: '23.3+', until: '24.3', he: [[275, 517, 0], [275, 517, 0]], a: { on: 'mid', az: -90, el: 12, lift: 140, tall: 360, span: 0.4, fov: 36, open: 0 } },
  { id: 'WU-08', keep: ['pane.0'], from: '24.3', until: '25.1', he: [[275, 517, 0], [275, 517, 0]], side: -0.2, a: { on: 'arrow', rel: true, az: 118, el: 3, lift: 50, tall: 190, fov: 45, open: 0 } }
]

export const rows = ROWS
export const lens = lensOf(ROWS)
export const fades = fadesOf(ROWS)
