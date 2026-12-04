// FIGHT SCENE, ROUND ONE, the lens layer (camera's cell). `lens` is the camera of the frame; `fades` is the list of pillars and panes the room fades before it.
import { fadesOf, lensOf, type LensRow } from '../kit/lens'

const ROWS: readonly LensRow[] = [
  { id: 'R1-01', from: '9.1', until: '10.1', he: [[420, 620, 20], [1000, 570, 20]], follow: true, a: { on: 'mid', rel: true, free: true, az: 45, el: 4, lift: 60, tall: 200, span: 0.55, fov: 58, open: 0 } },
  { id: 'R1-02', from: '10.1', until: '10.3', he: [[1150, 560, 200], [1050, 560, 300]], side: 0.14, a: { on: 'boss', az: -100, el: 55, lift: 130, tall: 380, fov: 40, open: 0 } },
  { id: 'R1-02', from: '10.3', until: '11.1', follow: true, he: [[1150, 560, 200], [1050, 560, 300]], side: 0.14, a: { on: 'boss', az: -100, el: 55, lift: 130, tall: 380, fov: 40, open: 0, over: [0, 0.3], ease: [0, 1] }, b: { on: 'arrow', az: -100, el: 45, lift: 0, tall: 440, fov: 40, open: 0 } },
  { id: 'R1-03', from: '11.1', until: '11.4', he: [[700, 700, 0], [760, 680, 0]], a: { on: 'arrow', az: -90, el: 40, lift: 10, tall: 330, fov: 40, open: 0 } },
  { id: 'R1-03', from: '11.4', until: '12.1', follow: true, he: [[700, 700, 0], [760, 680, 0]], a: { on: 'arrow', az: -90, el: 40, lift: 10, tall: 330, fov: 40, open: 0 } },
  { id: 'R1-04', from: '12.1', until: '13.1', he: [[600, 560, 60], [960, 560, 200]], a: { on: 'arena', at: [985, 565], az: -100, el: 4, lift: 190, tall: 420, fov: 36, open: 0, over: [0.46, 0.6], ease: [0, 1] }, b: { on: 'arena', at: [985, 565], az: -100, el: 4, lift: 330, tall: 560, fov: 36, open: 0 } },
  { id: 'R1-05', keep: ['pane.0', 'pane.1', 'pillar.1', 'pillar.2'], from: '13.1', until: '13.3', he: [[960, 560, 200], [575, 260, 20], [450, 420, 20]], a: { on: 'arena', at: [720, 446], az: -90, el: 38, tall: 758, fov: 46, over: [0.5, 1] }, b: { on: 'arena', at: [800, 675], az: -90, el: 47.7, tall: 653, fov: 47.5 } },
  { id: 'R1-05', keep: ['pane.0', 'pane.1', 'pillar.1', 'pillar.2'], from: '13.3', until: '15.1', follow: true, he: [[450, 420, 20], [480, 740, 20], [935, 960, 20], [1380, 840, 20], [1510, 600, 20], [1555, 540, 20], [1555, 540, 20]], a: { on: 'arena', at: [800, 675], az: -90, el: 47.7, tall: 653, fov: 47.5, over: [0, 0.2], ease: [0, 1] }, b: { on: 'arrow', az: -90, el: 64, lift: 0, tall: 340, fov: 47.5 } },
  { id: 'R1-06', keep: ['pane.0', 'pane.1', 'pillar.2'], from: '15.1', until: '15.3', he: [[1555, 540, 20], [1555, 440, 20], [1555, 400, 60], [1450, 480, 300], [1250, 540, 520]], a: { on: 'arena', at: [1440, 540], az: -90, el: 6, lift: 60, tall: 302, fov: 60, open: 0 } },
  { id: 'R1-07', keep: ['pane.0', 'pillar.2'], from: '15.3', until: '16.3', he: [[600, 580, 420], [390, 520, 0]], follow: true, a: { on: 'arena', at: [1000, 600], az: -90, el: 45, lift: 496, tall: 440, fov: 36, open: 0, over: [0.25, 0.5], ease: [0, 1] }, b: { on: 'arrow', az: -90, el: 4, lift: 20, tall: 300, fov: 40, open: 0 } },
  { id: 'R1-08', keep: ['pane.0', 'pillar.2'], from: '16.3', until: '17.1', he: [[390, 520, 0], [390, 520, 0]], a: { on: 'arrow', az: -50, el: 16, lift: 14, tall: 170, fov: 45, open: 0 } }
]

export const rows = ROWS
export const lens = lensOf(ROWS)
export const fades = fadesOf(ROWS)
