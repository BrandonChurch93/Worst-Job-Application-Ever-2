// FIGHT SCENE, ROUND ONE, the cues layer. The first pass: one kept sound a row. The sound itself is a wav outside git, laid through wiring's hook.
// A name starts with fight: so that the film's own mix lays nothing of its own on it. Places are written as bar.beat of the cut; no frame is typed by hand.
import type { Cue } from '../contract'

const rows: readonly (Cue & { gainDb: number; headSeconds?: number; what: string })[] = [
  { at: '9.1', name: 'fight:turret-cannon', gainDb: -4, what: 'a gun burst' },
  { at: '10.2+', name: 'fight:button-press', gainDb: -6, what: 'the click' },
  { at: '10.3', name: 'fight:doors-slam', gainDb: -3, what: 'the glass snaps shut' },
  { at: '10.4', name: 'fight:slab-fire.2', gainDb: -3, what: 'the swipe' },
  { at: '11.4', name: 'fight:turret-cannon', gainDb: -4, what: 'rockets' },
  { at: '11.4+', name: 'fight:cannon-fire', gainDb: -4, what: 'rockets' },
  { at: '12.3', name: 'fight:finish-break-1', gainDb: -4, what: 'rocket on its helm' },
  { at: '12.3+', name: 'fight:cannon-fire', gainDb: -4, what: 'rocket two' },
  { at: '12.4', name: 'fight:finish-break-1', gainDb: -4, what: 'rocket three' },
  { at: '12.4+', name: 'fight:turret-cannon', gainDb: -3, what: 'rocket four' },
  { at: '13.3', name: 'fight:arena-split', gainDb: -4, what: 'the beam cuts the pillar' },
  { at: '14.2+', name: 'fight:bolt-hit.2', gainDb: -5, what: 'the catch' },
  { at: '14.3', name: 'fight:slab-drop.2', gainDb: -5, what: 'he skips' },
  { at: '15.1', name: 'fight:slab-slam', gainDb: -2, what: 'the slam' },
  { at: '16.1', name: 'fight:slab-fire.3', gainDb: -3, what: 'the bat' },
  { at: '16.2+', name: 'fight:arena-split', gainDb: -3, what: 'he goes through the left pane: it bursts' },
]

export const cues: readonly Cue[] = rows
