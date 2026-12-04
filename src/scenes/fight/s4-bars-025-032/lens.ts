// FIGHT SCENE, ROUND TWO, the lens layer (camera's cell). `lens` is the camera of the frame; `fades` is the list of pillars and panes the room fades before it.
import { fadesOf, lensOf, type LensRow } from '../kit/lens'

const ROWS: readonly LensRow[] = [
  { id: 'R2-01', keep: ['pane.0'], from: '25.1', until: '27.1', he: [[545, 535, 150], [380, 535, 0]], side: 0.2, a: { on: 'boss', az: -90, el: 2, lift: 170, tall: 420, fov: 36, open: 0 } },
  { id: 'R2-02', keep: ['pane.0'], from: '27.1', until: '27.3', follow: true, he: [[640, 540, 200], [300, 517, 0]], side: -0.2, a: { on: 'arrow', az: -100, el: 10, lift: 20, tall: 400, fov: 45, open: 0 } },
  { id: 'R2-02', keep: ['pane.0'], from: '27.3', until: '28.2+', he: [[640, 540, 200], [300, 517, 0]], a: { on: 'arena', at: [370, 520], az: -130, el: 14, lift: 110, tall: 420, fov: 45, open: 0 } },
  { id: 'R2-03', keep: ['pane.0'], from: '28.2+', until: '29.1', he: [[300, 520, 0], [520, 600, 40]], follow: true, a: { on: 'arrow', az: -50, el: 3, lift: 50, tall: 460, fov: 46, open: 0 } },
  { id: 'R2-04', from: '29.1', until: '30.1', he: [[505, 763, 138], [721, 767, 180], [742, 540, 533], [760, 540, 560], [718, 540, 300]], a: { on: 'arena', at: [625, 735], az: -85, el: 8, lift: 95, tall: 240, fov: 45, open: 0, over: [0.17, 0.42], ease: [0, 1] }, b: { on: 'arena', at: [735, 565], az: -100, el: 45, lift: 504, tall: 400, fov: 55, open: 0 } },
  { id: 'R2-05', from: '30.1', until: '31.1', jolt: ['30.3', '30.3+', '30.4'], he: [[800, 540, 220], [560, 560, 0]], a: { on: 'arena', at: [560, 560], az: -125, el: 40, lift: 110, tall: 480, fov: 40, open: 0 } },
  { id: 'R2-06', from: '31.1', until: '31.4', he: [[600, 560, 0], [600, 560, 0]], side: -0.2, a: { on: 'arrow', az: -90, el: 2, lift: 90, tall: 300, fov: 40, open: 0 } },
  { id: 'R2-07', from: '31.4', until: '33.1', he: [[1040, 550, 220], [1040, 550, 220]], a: { on: 'boss', az: -95, el: 40, lift: 170, tall: 340, fov: 40, open: 0 } }
]

export const rows = ROWS
export const lens = lensOf(ROWS)
export const fades = fadesOf(ROWS)
