// FIGHT SCENE, FINISH, the lens layer (camera's cell). `lens` is the camera of the frame; `fades` is the list of pillars and panes the room fades before it.
import { at as frameOf } from '../clock'
import { fadesOf, lensOf, type LensRow } from '../kit/lens'
import type { At, Lens } from '../contract'
import { FIXED_LENS } from '../fixed'
import { trial3 } from '../switches'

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

// The death trial, a switch that is OFF: with it on, a row below stands in for the row above of the same beats, until 54.1; from 54.1 on the plain rows stand.
export const DEATH_TRIAL: { on: boolean } = { on: trial3('lens') }
const TRIAL: readonly LensRow[] = [
  { id: 'FI-07', keep: ['pane.1', 'pillar.4', 'pillar.5', 'pillar.6', 'pillar.7'], out: ['pillar.3'], from: '52.1', until: '52.4', he: [[515, 650, 150], [515, 650, 150]], a: { on: 'arena', at: [1250, 560], az: -150, el: 10, lift: 262, tall: 640, fov: 10, open: 0 } },
  { id: 'FI-07', keep: ['pane.1', 'pillar.4', 'pillar.5', 'pillar.6', 'pillar.7'], out: ['pillar.3'], from: '52.4', until: '53.1', he: [[515, 650, 150], [515, 650, 150]], a: { on: 'arena', at: [1250, 560], az: -150, el: 10, lift: 262, tall: 640, fov: 10, open: 0 } },
  { id: 'FI-08', keep: ['pane.1', 'pillar.4', 'pillar.5', 'pillar.6', 'pillar.7'], out: ['pillar.3'], from: '53.1', until: '53.2', he: [[515, 650, 150], [515, 650, 150]], a: { on: 'arena', at: [1250, 560], az: -150, el: 10, lift: 262, tall: 640, fov: 10, open: 0 } },
  { id: 'FI-08', keep: ['pane.1', 'pillar.4', 'pillar.5', 'pillar.6', 'pillar.7'], out: ['pillar.3'], from: '53.2', until: '53.3', he: [[515, 650, 150], [515, 650, 150]], a: { on: 'arena', at: [1250, 560], az: -150, el: 10, lift: 262, tall: 640, fov: 10, open: 0 } },
  { id: 'FI-08', keep: ['pane.1', 'pillar.4', 'pillar.5', 'pillar.6', 'pillar.7'], out: ['pillar.3'], from: '53.3', until: '54.2', jolt: ['53.4'], joltBy: 1.85, he: [[515, 650, 150], [515, 650, 150]], a: { on: 'arena', at: [1790, 483], az: -132, el: 35, lift: 170, tall: 620, fov: 8, open: 0 } }
]
const TRIAL_ROWS: readonly LensRow[] = ROWS.map((r) => TRIAL.find((t) => t.from === r.from && t.until === r.until) ?? r)
const plain = lensOf(ROWS), tried = lensOf(TRIAL_ROWS), plainFades = fadesOf(ROWS), triedFades = fadesOf(TRIAL_ROWS)

export const rows = ROWS
export const trialRows = TRIAL_ROWS
const TRIAL_END = frameOf('54.1')
const trying = (at: At): boolean => DEATH_TRIAL.on && at.n < TRIAL_END
export const lens: Lens = (at) => (trying(at) ? tried : plain)(at)
export const fades = (at: At): readonly string[] => (trying(at) ? triedFades : plainFades)(at)
