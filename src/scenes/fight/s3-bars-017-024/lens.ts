// FIGHT SCENE, WALK UP AND WAKING, the lens layer (camera's cell). `lens` is the camera of the frame; `fades` is the list of pillars and panes the room fades before it.
import { fadesOf, lensOf, type LensRow } from '../kit/lens'

const ROWS: readonly LensRow[] = [
  { id: 'WU-01', keep: ['pane.0', 'pillar.2'], from: '17.1', until: '19.1', he: [[390, 520, 0], [330, 518, 0]], a: { on: 'arena', at: [470, 530], az: -110, el: 38, lift: 40, tall: 400, fov: 45, open: 0, over: [0, 0.8] }, b: { on: 'arena', at: [475, 525], az: -105, el: 71, lift: 70, tall: 430, fov: 40, open: 0 } },
  { id: 'WU-02', keep: ['pane.0', 'pillar.2'], from: '19.1', until: '20.1', he: [[275, 517, 0], [275, 517, 0]], a: { on: 'arena', at: [475, 525], az: -105, el: 71, lift: 70, tall: 430, fov: 40, open: 0 }, b: { on: 'arena', at: [430, 525], az: -105, el: 71, lift: 70, tall: 370, fov: 40, open: 0 } },
  { id: 'WU-03', keep: ['pane.0'], out: ['pillar.2'], from: '20.1', until: '21.1', he: [[275, 517, 0], [275, 517, 0]], side: -0.15, a: { on: 'arrow', az: -138, el: 30, lift: 65, tall: 250, fov: 50, open: 0 }, b: { on: 'arrow', az: -138, el: 30, lift: 88, tall: 250, fov: 50, open: 0 } },
  { id: 'WU-04', keep: ['pane.0'], from: '21.1', until: '22.1', he: [[275, 517, 0], [275, 517, 0]], a: { on: 'arena', at: [330, 520], az: -115, el: 35, lift: 90, tall: 340, fov: 40, open: 0 }, b: { on: 'arena', at: [330, 520], az: -115, el: 35, lift: 90, tall: 290, fov: 40, open: 0 } },
  { id: 'WU-05', keep: ['pane.0'], from: '22.1', until: '23.1', he: [[275, 517, 0], [275, 517, 0]], a: { on: 'arrow', az: -100, el: 35, lift: 50, tall: 230, fov: 40, open: 0 }, b: { on: 'arrow', az: -100, el: 35, lift: 50, tall: 190, fov: 40, open: 0 } },
  { id: 'WU-06', from: '23.1', until: '23.3+', he: [[275, 517, 0], [275, 517, 0]], out: ['pillar.2'], side: -0.2, a: { on: 'arrow', az: -128, el: 0, lift: 72, tall: 200, fov: 50, open: 0 } },
  { id: 'WU-07', from: '23.3+', until: '24.3', he: [[275, 517, 0], [275, 517, 0]], out: ['pillar.2'], side: -0.2, a: { on: 'arrow', az: -108, el: 22, lift: 40, tall: 320, fov: 45, open: 0 } },
  { id: 'WU-08', from: '24.3', until: '25.1', he: [[275, 517, 0], [275, 517, 0]], out: ['pillar.2'], side: -0.2, a: { on: 'arrow', az: -102, el: 28, lift: 30, tall: 230, fov: 45, open: 0 } }
]

export const rows = ROWS
export const lens = lensOf(ROWS)
export const fades = fadesOf(ROWS)
