// FIGHT SCENE, WALK UP AND WAKING, the lens layer (camera's cell). `lens` is the camera of the frame; `fades` is the list of pillars and panes the room fades before it.
import { fadesOf, lensOf, type LensRow } from '../kit/lens'

const ROWS: readonly LensRow[] = [
  { id: 'WU-01', keep: ['pane.0', 'pillar.2'], from: '17.1', until: '19.1', he: [[390, 520, 0], [330, 518, 0]], a: { on: 'arena', at: [470, 530], az: -110, el: 38, lift: 40, tall: 400, fov: 45, open: 0 }, b: { on: 'arena', at: [360, 525], az: -110, el: 38, lift: 40, tall: 320, fov: 45, open: 0 } },
  { id: 'WU-02', keep: ['pane.0', 'pillar.2'], from: '19.1', until: '20.1', he: [[275, 517, 0], [275, 517, 0]], a: { on: 'arena', at: [410, 523], az: -135, el: 40, lift: 70, tall: 430, fov: 40, open: 0 }, b: { on: 'arena', at: [410, 523], az: -135, el: 40, lift: 70, tall: 370, fov: 40, open: 0 } },
  { id: 'WU-03', keep: ['pane.0', 'pillar.2'], from: '20.1', until: '21.1', he: [[275, 517, 0], [275, 517, 0]], a: { on: 'arena', at: [295, 517], az: -90, el: 72, lift: 20, tall: 280, fov: 40, open: 0 }, b: { on: 'arena', at: [295, 517], az: -90, el: 72, lift: 20, tall: 240, fov: 40, open: 0 } },
  { id: 'WU-04', keep: ['pane.0'], from: '21.1', until: '22.1', he: [[275, 517, 0], [275, 517, 0]], a: { on: 'arena', at: [330, 520], az: -115, el: 35, lift: 90, tall: 340, fov: 40, open: 0 }, b: { on: 'arena', at: [330, 520], az: -115, el: 35, lift: 90, tall: 290, fov: 40, open: 0 } },
  { id: 'WU-05', keep: ['pane.0'], from: '22.1', until: '23.1', he: [[275, 517, 0], [275, 517, 0]], a: { on: 'arrow', az: -100, el: 35, lift: 50, tall: 230, fov: 40, open: 0 }, b: { on: 'arrow', az: -100, el: 35, lift: 50, tall: 190, fov: 40, open: 0 } },
  { id: 'WU-06', from: '23.1', until: '23.3+', he: [[275, 517, 0], [275, 517, 0]], out: ['pillar.2'], a: { on: 'arena', at: [290, 517], az: -104, el: 14, lift: 70, tall: 300, fov: 40, open: 0, ease: [0, 1] }, b: { on: 'arena', at: [290, 517], az: -104, el: 14, lift: 100, tall: 320, fov: 40, open: 0 } },
  { id: 'WU-07', from: '23.3+', until: '24.3', he: [[275, 517, 0], [275, 517, 0]], out: ['pillar.2'], a: { on: 'arena', at: [400, 520], az: -115, el: 24, lift: 130, tall: 420, fov: 40, open: 0 } },
  { id: 'WU-08', from: '24.3', until: '25.1', he: [[275, 517, 0], [275, 517, 0]], out: ['pillar.2'], side: -0.2, a: { on: 'arrow', az: -102, el: 28, lift: 30, tall: 230, fov: 45, open: 0 } }
]

export const rows = ROWS
export const lens = lensOf(ROWS)
export const fades = fadesOf(ROWS)
