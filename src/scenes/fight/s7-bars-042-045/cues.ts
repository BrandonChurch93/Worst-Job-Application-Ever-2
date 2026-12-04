// FIGHT SCENE, HUSH, the cues layer. The first pass: one kept sound a row. The sound itself is a wav outside git, laid through wiring's hook.
// A name starts with fight: so that the film's own mix lays nothing of its own on it. Places are written as bar.beat of the cut; no frame is typed by hand.
import type { Cue } from '../contract'

const rows: readonly (Cue & { gainDb: number; headSeconds?: number; what: string })[] = [
  { at: '42.1', name: 'fight:cannon-fire', gainDb: -4, what: 'one blast sound' },
  { at: '42.3', name: 'fight:slab-drop.2', gainDb: -12, what: 'a soft footfall' },
  { at: '42.4', name: 'fight:slab-drop.2', gainDb: -12, what: 'a soft footfall' },
  { at: '43.1', name: 'fight:slab-drop.3', gainDb: -3, what: 'its forefeet plant' },
]

export const cues: readonly Cue[] = rows
