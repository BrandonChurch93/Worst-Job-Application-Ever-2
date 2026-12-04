// FIGHT SCENE, FALSE WIN, the cues layer. The first pass: one kept sound a row. The sound itself is a wav outside git, laid through wiring's hook.
// A name starts with fight: so that the film's own mix lays nothing of its own on it. Places are written as bar.beat of the cut; no frame is typed by hand.
import type { Cue } from '../contract'

const rows: readonly (Cue & { gainDb: number; headSeconds?: number; what: string })[] = [
  { at: '34.4', name: 'fight:dart-hit.2', gainDb: 0, what: 'small' },
]

export const cues: readonly Cue[] = rows
