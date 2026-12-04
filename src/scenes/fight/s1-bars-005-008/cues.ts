// FIGHT SCENE, ENTRANCE, the cues layer. The first pass: one kept sound a row. The sound itself is a wav outside git, laid through wiring's hook.
// A name starts with fight: so that the film's own mix lays nothing of its own on it. Places are written as bar.beat of the cut; no frame is typed by hand.
import type { Cue } from '../contract'

const rows: readonly (Cue & { gainDb: number; headSeconds?: number; what: string })[] = [
  { at: '5.1', name: 'fight:button-burst', gainDb: -2, what: 'the tear' },
  { at: '6.4', name: 'fight:slab-fire.1', gainDb: -3, what: 'stone rising' },
  { at: '6.4+', name: 'fight:popup.3', gainDb: -8, what: 'the guns come up, smaller' },
  { at: '7.1', name: 'fight:slab-drop.3', gainDb: -2, what: 'the legs' },
  { at: '7.2+', name: 'fight:healthbar-drop', gainDb: -5, what: 'the lock' },
  { at: '8.1', name: 'fight:vacuum-roar', gainDb: -5, headSeconds: 1.4, what: 'the roar: a machine, not a voice' },
]

export const cues: readonly Cue[] = rows
