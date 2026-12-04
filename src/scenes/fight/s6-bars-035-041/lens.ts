// FIGHT SCENE, FRENZY, the lens layer (camera's cell). `lens` is the camera of the frame; `fades` is the list of pillars and panes the room fades before it.
import { fadesOf, lensOf, type LensRow } from '../kit/lens'

const ROWS: readonly LensRow[] = [
  { id: 'FR-01', from: '35.1', until: '36.1', he: [[1040, 550, 220], [900, 550, 600]], follow: true, side: -0.2, a: { on: 'arrow', az: -70, el: -5, lift: 60, tall: 220, fov: 55, open: 0, ease: [0, 1] }, b: { on: 'arrow', az: -112, el: -12, lift: 40, tall: 400, fov: 55, open: 0 } },
  { id: 'FR-02', from: '36.1', until: '37.1', he: [[880, 565, 150], [1090, 585, 150]], follow: true, keep: ['pillar.6'], a: { on: 'mid', az: -90, el: 0, lift: 150, tall: 330, span: 0.4, fov: 36, open: 0 } },
  { id: 'FR-03', from: '37.1', until: '38.1', he: [[900, 585, 150], [700, 585, 150]], a: { on: 'arena', at: [860, 584], az: -56.5, el: 4.4, lift: 180, tall: 525, fov: 28, open: 0 } },
  { id: 'FR-04', from: '38.1', until: '39.1', he: [[700, 585, 150], [1215, 585, 250]], follow: true, a: { on: 'arrow', az: -138, el: 22, lift: 60, tall: 300, fov: 50, open: 0 } },
  { id: 'FR-05', from: '39.1', until: '40.1', he: [[1215, 585, 220], [1180, 585, 150]], a: { on: 'arena', at: [1060, 580], az: -90, el: 75, lift: 60, tall: 520, fov: 40, open: 0 } },
  { id: 'FR-06', from: '40.1', until: '41.1', he: [[1180, 585, 150], [1180, 585, 150], [1180, 585, 150], [1100, 600, 100], [1000, 639, 0]], a: { on: 'arena', at: [965, 585], az: -118, el: 8, lift: 140, tall: 390, fov: 40, open: 0, over: [0.58, 0.8], ease: [0, 1] }, b: { on: 'arena', at: [1130, 585], az: -118, el: 8, lift: 130, tall: 560, fov: 40, open: 0 } },
  { id: 'FR-07', from: '41.1', until: '41.4', he: [[1000, 639, 0], [950, 649, 0], [902, 658, 0], [902, 658, 0], [902, 658, 0]], side: -0.22, a: { on: 'arrow', az: -135, el: 3, lift: 70, tall: 260, fov: 50, open: 0 } },
  { id: 'FR-07', from: '41.4', until: '42.1', follow: true, he: [[1000, 639, 0], [950, 649, 0], [902, 658, 0], [902, 658, 0], [902, 658, 0]], side: -0.1, a: { on: 'arrow', az: -100, el: 12, lift: 30, tall: 460, fov: 45, open: 0 } }
]

export const rows = ROWS
export const lens = lensOf(ROWS)
export const fades = fadesOf(ROWS)
