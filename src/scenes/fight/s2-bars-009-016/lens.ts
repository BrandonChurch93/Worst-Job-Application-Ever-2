// FIGHT SCENE, ROUND ONE, the lens layer (camera's cell). `lens` is the camera of the frame; `fades` is the list of pillars and panes the room fades before it.
import { fadesOf, lensOf, type LensRow } from '../kit/lens'

const ROWS: readonly LensRow[] = [
  { id: 'R1-01', from: '9.1', until: '10.1', he: [[420, 620, 20], [1000, 570, 20]], follow: true, a: { on: 'mid', rel: true, free: true, az: 45, el: 4, lift: 60, tall: 200, span: 0.55, fov: 58, open: 0 } },
  { id: 'R1-02', from: '10.1', until: '11.1', he: [[1150, 560, 200], [1050, 560, 300]], side: 0.14, a: { on: 'boss', az: -100, el: 55, lift: 130, tall: 380, fov: 40, open: 0 } },
  { id: 'R1-03', from: '11.1', until: '12.1', he: [[700, 700, 0], [760, 680, 0]], a: { on: 'arrow', az: -90, el: 40, lift: 10, tall: 330, fov: 40, open: 0 } },
  { id: 'R1-04', from: '12.1', until: '13.1', he: [[600, 560, 60], [960, 560, 200]], side: 0.22, a: { on: 'boss', az: -90, el: 2, lift: 120, tall: 380, fov: 36, open: 0 } },
  { id: 'R1-05', keep: ['pane.0', 'pane.1', 'pillar.1', 'pillar.2'], from: '13.1', until: '15.1', he: [[960, 560, 200], [560, 260, 30], [470, 520, 30], [500, 780, 30], [760, 900, 30], [1100, 900, 30], [1380, 820, 30], [1480, 560, 30], [1480, 560, 30]], follow: true, a: { on: 'mid', az: -90, el: 72, tall: 340, span: 0.5, fov: 40 } },
  { id: 'R1-06', keep: ['pane.0', 'pane.1', 'pillar.2'], from: '15.1', until: '15.3', he: [[1480, 560, 30], [1300, 560, 400]], side: 0.1, a: { on: 'mid', az: -110, el: 6, lift: 170, tall: 260, span: 0.9, fov: 50, open: 0 } },
  { id: 'R1-07', keep: ['pane.0', 'pillar.2'], from: '15.3', until: '16.3', he: [[600, 580, 420], [390, 520, 0]], follow: true, a: { on: 'arena', at: [640, 650], az: -90, el: 2, lift: 300, tall: 700, fov: 36, open: 0, over: [0.25, 0.5], ease: [0, 1] }, b: { on: 'arrow', az: -90, el: 4, lift: 20, tall: 300, fov: 40, open: 0 } },
  { id: 'R1-08', keep: ['pane.0', 'pillar.2'], from: '16.3', until: '17.1', he: [[390, 520, 0], [390, 520, 0]], a: { on: 'arrow', az: -50, el: 16, lift: 14, tall: 170, fov: 45, open: 0 } }
]

export const rows = ROWS
export const lens = lensOf(ROWS)
export const fades = fadesOf(ROWS)
