// FIGHT SCENE, FRENZY, the lens layer (camera's cell). `lens` is the camera of the frame; `fades` is the list of pillars and panes the room fades before it.
import { fadesOf, lensOf, type LensRow } from '../kit/lens'

const ROWS: readonly LensRow[] = [
  { id: 'FR-01', from: '35.1', until: '36.1', he: [[1040, 550, 220], [900, 550, 600]], follow: true, side: -0.2, a: { on: 'arrow', az: -70, el: -5, lift: 60, tall: 220, fov: 55, open: 0, ease: [0, 1] }, b: { on: 'arrow', az: -70, el: -40, lift: 60, tall: 520, fov: 55, open: 0 } },
  { id: 'FR-02', from: '36.1', until: '37.1', he: [[880, 565, 150], [1090, 585, 150]], follow: true, a: { on: 'mid', az: -90, el: 0, lift: 150, tall: 330, span: 0.4, fov: 36, open: 0 } },
  { id: 'FR-03', from: '37.1', until: '38.1', he: [[900, 585, 150], [700, 585, 150]], side: 0.3, a: { on: 'boss', rel: true, az: -52, el: 10, lift: 150, tall: 300, span: 0.45, fov: 45, open: 0 } },
  { id: 'FR-04', from: '38.1', until: '39.1', he: [[700, 585, 150], [1215, 585, 250]], follow: true, a: { on: 'arrow', az: -138, el: 12, lift: 60, tall: 300, fov: 50, open: 0, ease: [0, 1] }, b: { on: 'arrow', az: -138, el: 40, lift: 60, tall: 260, fov: 50, open: 0 } },
  { id: 'FR-05', from: '39.1', until: '40.1', he: [[1215, 585, 220], [1180, 585, 150]], follow: true, a: { on: 'boss', az: -90, el: 90, lift: 150, tall: 200, fov: 40, over: [0.15, 0.6], ease: [0, 1] }, b: { on: 'mid', az: -90, el: 80, tall: 420, span: 0.8, fov: 40 } },
  { id: 'FR-06', from: '40.1', until: '41.1', he: [[1180, 585, 150], [1180, 585, 150], [1180, 585, 150], [1100, 600, 100], [1000, 639, 0]], side: -0.12, a: { on: 'mid', az: -90, el: 0, lift: 130, tall: 540, span: 0.4, fov: 36, open: 0 } },
  { id: 'FR-07', from: '41.1', until: '42.1', he: [[1000, 639, 0], [950, 649, 0], [902, 658, 0], [902, 658, 0], [902, 658, 0]], side: -0.22, a: { on: 'arrow', az: -135, el: 3, lift: 70, tall: 260, fov: 50, open: 0 } }
]

export const rows = ROWS
export const lens = lensOf(ROWS)
export const fades = fadesOf(ROWS)
