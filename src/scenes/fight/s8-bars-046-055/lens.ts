// FIGHT SCENE, FINISH, the lens layer (camera's cell). `lens` is the camera of the frame; `fades` is the list of pillars and panes the room fades before it.
import { fadesOf, lensOf, type LensRow } from '../kit/lens'
import type { At, Lens } from '../contract'
import { FIXED_LENS } from '../fixed'

const SIDE: LensRow['a'] = { on: 'arrow', az: -90, el: 0, lift: 60, tall: 190, fov: 40, open: 0 }
const ROWS: readonly LensRow[] = [
  { id: 'FI-01', from: '46.1', until: '46.1+', he: [[620, 640, 0], [620, 640, 0]], side: -0.1, a: { on: 'arrow', az: -62, el: 8, lift: -18, tall: 225, fov: 45, open: 0 } },
  { id: 'FI-01', from: '46.1+', until: '46.3+', he: [[620, 640, 0], [620, 640, 0]], side: -0.1, a: { on: 'arrow', az: -62, el: 8, lift: -18, tall: 225, fov: 45, open: 0, over: [0, 0.12], ease: [0, 1] }, b: { on: 'arrow', az: -75, el: 12, lift: -14, tall: 260, fov: 45, open: 0 } },
  { id: 'FI-01', from: '46.3+', until: '46.4', he: [[620, 640, 0], [620, 640, 0]], a: { on: 'arena', at: [800, 632], az: -90, el: 4, lift: 38, tall: 300, fov: 40, open: 0 } },
  { id: 'FI-01', from: '46.4', until: '46.4+', he: [[620, 640, 0], [620, 640, 0]], a: { on: 'arena', at: [800, 632], az: -90, el: 4, lift: 38, tall: 300, fov: 40, open: 0, over: [0, 0.25], ease: [0, 1] }, b: { on: 'arena', at: [760, 636], az: -90, el: 2, lift: 36, tall: 275, fov: 40, open: 0 } },
  { id: 'FI-01', from: '46.4+', until: '47.1', he: [[620, 640, 0], [620, 640, 0]], a: { on: 'arena', at: [760, 636], az: -90, el: 2, lift: 36, tall: 275, fov: 40, open: 0, over: [0, 0.25], ease: [0, 1] }, b: { on: 'arena', at: [709, 640], az: -90, el: 0, lift: 37, tall: 250, fov: 40, open: 0 } },
  { id: 'FI-02', from: '47.1', until: '48.1', follow: true, he: [[620, 640, 0], [600, 644, 0]], side: -0.2, a: { ...SIDE, lift: -8, tall: 250 } },
  { id: 'FI-03', from: '48.1', until: '49.1', follow: true, he: [[600, 644, 0], [600, 644, 0]], side: -0.25, a: { on: 'arrow', az: -78, el: 25, lift: 0, tall: 310, fov: 50, open: 0, over: [0.72, 0.95], ease: [0, 1] }, b: { on: 'arrow', az: -78, el: 20, lift: -16, tall: 230, fov: 50, open: 0 } },
  { id: 'FI-04', from: '49.1', until: '50.1', he: [[600, 644, 0], [600, 644, 0]], a: { on: 'arena', at: [817, 640], az: -80, el: 52, lift: 137, tall: 495, fov: 14, open: 0 } },
  { id: 'FI-05', out: ['pillar.3'], from: '50.1', until: '51.1', he: [[600, 644, 0], [600, 644, 0]], a: { on: 'arena', at: [840, 612], az: -86, el: 30, lift: 100, tall: 620, fov: 36, open: 0 } },
  { id: 'FI-06', out: ['pillar.3'], from: '51.1', until: '51.3', he: [[550, 650, 0], [515, 650, 150], [515, 650, 150], [515, 650, 150]], a: { on: 'arena', at: [562, 660], az: -105, el: 18, lift: 120, tall: 245, fov: 36, open: 0, over: [0.4, 0.95], ease: [0, 1] }, b: { on: 'arena', at: [730, 655], az: -105, el: 18, lift: 120, tall: 430, fov: 36, open: 0 } },
  { id: 'FI-06', out: ['pillar.3'], from: '51.3', until: '52.1', he: [[550, 650, 0], [515, 650, 150], [515, 650, 150], [515, 650, 150]], a: { on: 'arena', at: [730, 655], az: -105, el: 18, lift: 120, tall: 430, fov: 36, open: 0 } },
  { id: 'FI-07', keep: ['pane.1', 'pillar.4', 'pillar.5', 'pillar.6', 'pillar.7'], out: ['pillar.3'], from: '52.1', until: '52.4', he: [[515, 650, 150], [515, 650, 150]], a: { on: 'arena', at: [1200, 560], az: -152, el: 19, lift: 86, tall: 590, fov: 6, open: 0 } },
  { id: 'FI-07', keep: ['pane.1', 'pillar.4', 'pillar.5', 'pillar.6', 'pillar.7'], out: ['pillar.3'], from: '52.4', until: '53.1', he: [[515, 650, 150], [515, 650, 150]], a: { on: 'arena', at: [1200, 560], az: -152, el: 19, lift: 86, tall: 590, fov: 6, open: 0 } },
  { id: 'FI-08', keep: ['pane.1', 'pillar.4', 'pillar.5', 'pillar.6', 'pillar.7'], out: ['pillar.3'], from: '53.1', until: '53.2', he: [[515, 650, 150], [515, 650, 150]], a: { on: 'arena', at: [1200, 560], az: -152, el: 19, lift: 86, tall: 590, fov: 6, open: 0 } },
  { id: 'FI-08', keep: ['pane.1', 'pillar.4', 'pillar.5', 'pillar.6', 'pillar.7'], out: ['pillar.3'], from: '53.2', until: '53.3', he: [[515, 650, 150], [515, 650, 150]], a: { on: 'arena', at: [1200, 560], az: -152, el: 19, lift: 86, tall: 590, fov: 6, open: 0 } },
  { id: 'FI-08', keep: ['pane.1', 'pillar.4', 'pillar.5', 'pillar.6', 'pillar.7'], out: ['pillar.3'], from: '53.3', until: '54.2', he: [[515, 650, 150], [515, 650, 150]], a: { on: 'arena', at: [1770, 490], az: -152, el: 8, lift: 128, tall: 400, fov: 6, open: 0 } },
  { id: 'FI-09', keep: ['pane.1', 'pillar.4', 'pillar.5', 'pillar.6', 'pillar.7'], from: '54.2', until: '55.4+', he: [[515, 650, 150], [534, 679, 178]], a: { on: 'arena', at: [733, 610], az: -138, el: 16, lift: 70, tall: 560, fov: 50, open: 0 } },
  { id: 'FI-10', from: '55.4+', until: '55.4a', he: [[556, 683, 0], [556, 683, 0]], a: { on: 'arena', at: [733, 610], az: -138, el: 16, lift: 70, tall: 560, fov: 50, open: 0, ease: [0, 1] }, b: { on: 'arena', at: [924.49, 590.8], az: -90, el: 90, tall: 532.42, fov: 20 } },
  { id: 'FI-10', from: '55.4a', until: '56.1', he: [[556, 683, 0], [556, 683, 0]], a: { on: 'arena', at: [924.49, 590.8], az: -90, el: 90, tall: 532.42, fov: 20 }, pose: FIXED_LENS }
]

// The end's turn eased, a switch that is OFF: with it on the turn to the top view begins a sixteenth sooner, on 55.4e, and rests on 55.4a in the roll of the held picture that follows; the fade list and the lens's opening stay on the frames they have with it off.
export const END_EASE: { on: boolean } = { on: false }
const SOONER = '55.4e'
const REST_AZ = (Math.atan2(FIXED_LENS.eye[1] - FIXED_LENS.target[1], FIXED_LENS.eye[0] - FIXED_LENS.target[0]) * 180) / Math.PI
const EASED_ROWS: readonly LensRow[] = ROWS.map((r) => (r.id === 'FI-09' && r.until === '55.4+' ? { ...r, until: SOONER } : r.id === 'FI-10' && r.from === '55.4+' && r.b ? { ...r, from: SOONER, b: { ...r.b, az: REST_AZ } } : r))
const plain = lensOf(ROWS), eased = lensOf(EASED_ROWS), plainFades = fadesOf(ROWS)
const turned: Lens = (at) => {
  const e = eased(at), p = plain(at)
  return e && p && e.aperture && !p.aperture ? { ...e, aperture: 0 } : e
}

export const rows = ROWS
export const easedRows = EASED_ROWS
export const lens: Lens = (at) => (END_EASE.on ? turned : plain)(at)
export const fades = (at: At): readonly string[] => plainFades(at)
