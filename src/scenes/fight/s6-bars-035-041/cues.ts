// FIGHT SCENE, FRENZY, the cues layer. The first pass: one kept sound a row. The sound itself is a wav outside git, laid through wiring's hook.
// A name starts with fight: so that the film's own mix lays nothing of its own on it. Places are written as bar.beat of the cut; no frame is typed by hand.
import type { Cue } from '../contract'

const rows: readonly (Cue & { gainDb: number; headSeconds?: number; what: string })[] = [
  { at: '35.1', name: 'fight:button-burst', gainDb: -1, what: 'the burst of the second form' },
  { at: '35.2', name: 'fight:bolt-hit.1', gainDb: -4, what: 'bolt 1' },
  { at: '35.3', name: 'fight:bolt-hit.2', gainDb: -4, what: 'bolt 2' },
  { at: '35.4', name: 'fight:bolt-hit.3', gainDb: -4, what: 'bolt 3' },
  { at: '36.1', name: 'fight:slab-fire.1', gainDb: -3, what: 'straight right' },
  { at: '36.2', name: 'fight:healthbar-drop', gainDb: -4, what: 'it blocks' },
  { at: '36.3', name: 'fight:session-expired', gainDb: -4, what: 'he blocks' },
  { at: '36.4', name: 'fight:slab-fire.2', gainDb: -3, what: 'straight left' },
  { at: '37.1', name: 'fight:big-fire', gainDb: -4, headSeconds: 0.45, what: 'beam 1' },
  { at: '37.2', name: 'fight:big-fire', gainDb: -4, headSeconds: 0.45, what: 'beam 2' },
  { at: '37.3', name: 'fight:big-fire', gainDb: -3, headSeconds: 0.45, what: 'beam 3' },
  { at: '37.4', name: 'fight:sizzle', gainDb: -2, headSeconds: 0.45, what: 'the beam thrown off' },
  { at: '38.1', name: 'fight:bolt-hit.2', gainDb: -4, what: 'hand blast' },
  { at: '38.2', name: 'fight:bolt-hit.3', gainDb: -4, what: 'second hand blast' },
  { at: '38.3', name: 'fight:slab-drop.1', gainDb: -3, what: 'he lands on the deck (my row)' },
  { at: '38.4', name: 'fight:pin-kick', gainDb: -4, what: 'the lunge' },
  { at: '39.1', name: 'fight:slab-fire.3', gainDb: -3, what: 'a foreleg stabs down' },
  { at: '39.2', name: 'fight:slab-fire.1', gainDb: -4, what: 'swipe' },
  { at: '39.3', name: 'fight:slab-drop.1', gainDb: -3, what: 'stab into the floor (my row)' },
  { at: '39.4', name: 'fight:slab-fire.2', gainDb: -3, what: 'low stab' },
  { at: '40.1', name: 'fight:slab-drop.2', gainDb: -5, what: 'his landing' },
  { at: '40.2', name: 'fight:session-expired', gainDb: -4, what: 'its stamp' },
  { at: '40.3', name: 'fight:slab-slam', gainDb: -2, what: 'the two blows as one' },
  { at: '40.4', name: 'fight:arena-split', gainDb: -3, what: 'the slide, gouging the floor (my row)' },
  { at: '41.1', name: 'fight:slab-drop.2', gainDb: -5, what: 'his landing' },
  { at: '41.3', name: 'fight:healthbar-drop', gainDb: -4, what: 'the block' },
  { at: '41.4', name: 'fight:slab-fire.3', gainDb: -3, what: 'the backhand' },
]

export const cues: readonly Cue[] = rows
