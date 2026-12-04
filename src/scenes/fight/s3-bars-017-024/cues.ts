// FIGHT SCENE, WALK UP AND WAKING, the cues layer. The first pass: one kept sound a row. The sound itself is a wav outside git, laid through wiring's hook.
// A name starts with fight: so that the film's own mix lays nothing of its own on it. Places are written as bar.beat of the cut; no frame is typed by hand.
import type { Cue } from '../contract'

const rows: readonly (Cue & { gainDb: number; headSeconds?: number; what: string })[] = [
  { at: '17.1', name: 'fight:slab-drop.1', gainDb: -3, what: 'its foot comes down; the pillar cracks' },
  { at: '17.1+', name: 'fight:slab-drop.2', gainDb: -6, what: "the pillar's top lands" },
  { at: '18.3', name: 'fight:slab-drop.2', gainDb: -5, what: 'a step' },
  { at: '18.4', name: 'fight:slab-drop.1', gainDb: -4, what: 'a second step' },
  { at: '21.1', name: 'fight:slab-drop.1', gainDb: -8, what: 'the stab, soft' },
  { at: '22.3', name: 'fight:arms-out', gainDb: 0, what: 'the first arm' },
  { at: '22.4', name: 'fight:arms-out', gainDb: 0, what: 'the second arm' },
  { at: '23.3+', name: 'fight:slab-slam', gainDb: -2, what: 'the ring' },
]

export const cues: readonly Cue[] = rows
