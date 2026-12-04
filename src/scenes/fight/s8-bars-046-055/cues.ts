// FIGHT SCENE, FINISH, the cues layer. The first pass: one kept sound a row. The sound itself is a wav outside git, laid through wiring's hook.
// A name starts with fight: so that the film's own mix lays nothing of its own on it. Places are written as bar.beat of the cut; no frame is typed by hand.
import type { Cue } from '../contract'

const rows: readonly (Cue & { gainDb: number; headSeconds?: number; what: string })[] = [
  { at: '46.1', name: 'fight:finish-fire', gainDb: -2, what: 'both fire' },
  { at: '48.1', name: 'fight:slab-drop.1', gainDb: -3, what: 'the stamp' },
  { at: '49.3', name: 'fight:session-expired', gainDb: -3, what: 'the foreleg planted in the beam' },
  { at: '50.1', name: 'fight:slab-drop.2', gainDb: -5, what: 'step' },
  { at: '50.3', name: 'fight:pin-kick', gainDb: -5, what: 'step' },
  { at: '50.4', name: 'fight:slab-drop.2', gainDb: -5, what: 'step' },
  { at: '50.4+', name: 'fight:pin-kick', gainDb: -5, what: 'step' },
  { at: '51.3', name: 'fight:turret-cannon', gainDb: -2, what: 'into the white core' },
  { at: '52.1', name: 'fight:finish-break-1', gainDb: -2, what: 'first break' },
  { at: '52.4', name: 'fight:finish-break-2', gainDb: -2, what: 'second break' },
  { at: '53.1', name: 'fight:finish-break-3', gainDb: -2, what: 'third break' },
  { at: '53.2', name: 'fight:finish-break-4', gainDb: -2, what: 'fourth break' },
  { at: '53.3', name: 'fight:boss-fall', gainDb: -2, what: 'its legs go' },
  { at: '54.1', name: 'fight:finish-break-5', gainDb: -1, what: 'fifth break' },
  { at: '54.3', name: 'fight:finish-break-1', gainDb: -12, what: 'a far one' },
  { at: '54.4', name: 'fight:cannon-fire', gainDb: -12, what: 'a far one' },
  { at: '55.1', name: 'fight:button-press', gainDb: -3, what: 'the button strikes' },
  { at: '55.2', name: 'fight:button-press', gainDb: -7, what: 'the button skips' },
  { at: '55.3', name: 'fight:button-press', gainDb: -11, what: 'the button drops flat' },
  { at: '55.4', name: 'fight:finish-kneel', gainDb: -8, what: 'a small one for him' },
]

export const cues: readonly Cue[] = rows
